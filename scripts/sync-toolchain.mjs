#!/usr/bin/env node
/**
 * Copies the Emception WebAssembly toolchain payload (clang / lld / wasm-opt /
 * emcc + the compressed sysroot bundles) out of node_modules and into
 * `public/cdn`, so Vite serves it from our own origin.
 *
 * The payload is ~110 MB, which is why it is NOT committed to git. Running
 * `npm install` (or `npm run postinstall`) regenerates it.
 *
 * Set SKIP_TOOLCHAIN_SYNC=1 to skip the copy. Typechecking, the unit tests and
 * `vite build` never read `public/cdn` -- only a browser actually compiling C++
 * does -- so CI jobs that do not boot the compiler can save the copy entirely.
 */
import { cp, mkdir, rm, stat, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(projectRoot, 'public', 'cdn');

function resolveToolchainCdn() {
  const candidates = [
    '@gameguild/emception-toolchain/package.json',
    'emception/package.json',
  ];
  for (const candidate of candidates) {
    try {
      const pkgPath = require.resolve(candidate);
      const cdn = join(dirname(pkgPath), 'cdn');
      if (existsSync(join(cdn, 'manifest.json'))) return cdn;
    } catch {
      /* try the next candidate */
    }
  }
  return null;
}

async function dirSize(dir) {
  let total = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) total += await dirSize(full);
    else total += (await stat(full)).size;
  }
  return total;
}

if (process.env.SKIP_TOOLCHAIN_SYNC === '1') {
  console.log('[sync-toolchain] SKIP_TOOLCHAIN_SYNC=1 -- not copying the toolchain payload.');
  process.exit(0);
}

const source = resolveToolchainCdn();
if (!source) {
  console.error(
    '[sync-toolchain] Could not find the Emception toolchain payload.\n' +
      '                 Run `npm install` so @gameguild/emception-toolchain is present.',
  );
  process.exit(1);
}

if (existsSync(join(target, 'manifest.json')) && !process.argv.includes('--force')) {
  console.log('[sync-toolchain] public/cdn already populated — skipping (pass --force to re-copy).');
  process.exit(0);
}

await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
await cp(source, target, { recursive: true });

const bytes = await dirSize(target);
console.log(
  `[sync-toolchain] Copied C++ toolchain -> public/cdn (${(bytes / 1024 / 1024).toFixed(1)} MB)`,
);

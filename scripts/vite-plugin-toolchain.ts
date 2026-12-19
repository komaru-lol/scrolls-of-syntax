import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import type { Connect, Plugin, ViteDevServer, PreviewServer } from 'vite';

/**
 * Serves the Emception toolchain payload (`public/cdn/**`) ourselves.
 *
 * Vite's static handler (sirv) infers `Content-Encoding: br` from the
 * `.tar.br` extension, so the browser transparently inflates the bundle and
 * Emception's own Brotli decoder then receives already-decompressed bytes —
 * which fails the manifest hash check. These are *opaque payloads*, not
 * pre-compressed representations of some other resource, so they must be
 * delivered verbatim with no `Content-Encoding` at all.
 */
const CONTENT_TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
};

function middleware(root: string): Connect.NextHandleFunction {
  const cdnRoot = resolve(root, 'public', 'cdn');

  return (req, res, next) => {
    const url = (req.url ?? '').split('?')[0];
    if (!url.startsWith('/cdn/')) return next();

    const relative = normalize(decodeURIComponent(url.slice('/cdn/'.length)));
    if (relative.startsWith('..') || relative.includes(`..${sep}`)) {
      res.statusCode = 403;
      return res.end('Forbidden');
    }

    const filePath = join(cdnRoot, relative);
    let size: number;
    try {
      const stats = statSync(filePath);
      if (!stats.isFile()) return next();
      size = stats.size;
    } catch {
      return next();
    }

    const ext = extname(filePath);
    res.setHeader('Content-Type', CONTENT_TYPES[ext] ?? 'application/octet-stream');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.removeHeader('Content-Encoding');

    const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range ?? ''));
    let start = 0;
    let end = size - 1;
    if (range) {
      if (range[1]) start = Number(range[1]);
      if (range[2]) end = Number(range[2]);
      if (!range[1] && range[2]) start = Math.max(0, size - Number(range[2]));
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || end >= size) {
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${size}`);
        return res.end();
      }
      res.statusCode = 206;
      res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
    }

    res.setHeader('Content-Length', String(end - start + 1));
    if (req.method === 'HEAD') return res.end();
    createReadStream(filePath, { start, end }).pipe(res);
  };
}

export function toolchainPayloadPlugin(): Plugin {
  return {
    name: 'scrolls-of-syntax:toolchain-payload',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(middleware(server.config.root));
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use(middleware(server.config.root));
    },
  };
}

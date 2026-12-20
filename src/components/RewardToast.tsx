import { useEffect } from 'react';
import { CURRICULUM } from '@/curriculum';
import { META_BADGES } from '@/state/gameStore';
import { RANK_TITLES, type BossAward } from '@/state/progression';

export interface Reward {
  xpAwarded: number;
  leveledUpTo: number | null;
  zoneCompleted: string | null;
  badgesEarned: string[];
  crystalsEarned: number;
  /** The streak after this completion, when the caller tracked one. */
  streak?: number;
  comboMultiplier?: number;
  /** Present only for a boss clear. */
  award?: BossAward | null;
}

export interface RewardToastProps {
  reward: Reward;
  onDismiss(): void;
}

function badgeName(id: string): { glyph: string; name: string } | null {
  const meta = META_BADGES.find((b) => b.id === id);
  if (meta) return { glyph: meta.glyph, name: meta.name };
  const zone = CURRICULUM.find((z) => z.badge.id === id);
  if (zone) return { glyph: zone.badge.glyph, name: zone.badge.name };
  return null;
}

export function RewardToast({ reward, onDismiss }: RewardToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 6500);
    return () => window.clearTimeout(timer);
  }, [onDismiss, reward]);

  const zone = reward.zoneCompleted ? CURRICULUM.find((z) => z.id === reward.zoneCompleted) : undefined;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-end px-4"
      role="status"
      aria-live="polite"
    >
      <div className="panel-raised animate-rise pointer-events-auto w-full max-w-md px-4 py-3">
        <div className="flex items-start gap-3">
          <span className="text-glow text-xl text-ember-300" aria-hidden>
            ✦
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-display text-sm uppercase tracking-[0.16em] text-vital-200">
              {reward.award ? 'Boss down' : 'Mission complete'} · +{reward.xpAwarded} XP
            </p>

            {(reward.award?.flawless || reward.award?.underPar) && (
              <ul className="mt-1.5 flex flex-wrap gap-2">
                {reward.award.flawless && (
                  <li className="rounded-full border border-vital-500/40 bg-vital-500/10 px-2.5 py-0.5 font-mono text-[11px] text-vital-200">
                    ⛨ Hull intact
                  </li>
                )}
                {reward.award.underPar && (
                  <li className="rounded-full border border-plasma-500/40 bg-plasma-500/10 px-2.5 py-0.5 font-mono text-[11px] text-plasma-200">
                    ⧗ Inside par
                  </li>
                )}
              </ul>
            )}

            {reward.comboMultiplier !== undefined && reward.comboMultiplier > 1 && (
              <p className="mt-1 text-sm text-ember-200">
                ×{reward.comboMultiplier} combo — {reward.streak} clean in a row
              </p>
            )}

            {reward.leveledUpTo !== null && (
              <p className="mt-1 text-sm text-plasma-200">
                Promoted to{' '}
                <strong className="text-plasma-100">
                  {RANK_TITLES[Math.min(reward.leveledUpTo - 1, RANK_TITLES.length - 1)]}
                </strong>
              </p>
            )}

            {zone && (
              <p className="mt-1 text-sm text-rune-200">
                {zone.codename} restored — ◆ {reward.crystalsEarned} Code Crystals
              </p>
            )}

            {reward.badgesEarned.length > 0 && (
              <ul className="mt-1.5 flex flex-wrap gap-2">
                {reward.badgesEarned.map((id) => {
                  const badge = badgeName(id);
                  if (!badge) return null;
                  return (
                    <li
                      key={id}
                      className="flex items-center gap-1.5 rounded-full border border-ember-500/40 bg-ember-500/10 px-2.5 py-0.5 font-mono text-[11px] text-ember-200"
                    >
                      <span aria-hidden>{badge.glyph}</span>
                      {badge.name}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="shrink-0 font-mono text-[11px] text-void-500 transition hover:text-void-200"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}

// Shared student-side pieces for the TANGLAW levels (explorer, compare).
import icChip from '@/assets/icon-chip.png';
import icHeadset from '@/assets/icon-headset.png';
import icLaptop from '@/assets/icon-laptop.png';
import icTools from '@/assets/icon-tools.png';
import icClipboard from '@/assets/icon-clipboard.png';
import icMagnifier from '@/assets/icon-magnifier.png';
import icAnalytics from '@/assets/icons/occupations/analytics-ai.png';
import icDigitalArt from '@/assets/icons/occupations/digital-art-animation.png';
import icGame from '@/assets/icons/occupations/game-development.png';
import icGic from '@/assets/icons/occupations/global-in-house-centers.png';
import icHealthInfo from '@/assets/icons/occupations/health-information-management.png';
import type { Career, MatchLevel, SectorId, Tier } from '@/lib/careers';
import type { QuizLang } from '@/lib/riasec';

export const TIER_STYLE: Record<Tier, string> = {
  ready: 'bg-tg-blue text-tg-white border-tg-blue',
  bridge: 'bg-tg-card text-tg-blue border-tg-blue',
  post: 'bg-tg-ink text-tg-white border-tg-ink',
};
export const TIER_NUM: Record<Tier, number> = { ready: 1, bridge: 2, post: 3 };
export const MATCH_BARS: Record<MatchLevel, number> = { strong: 3, good: 2, some: 1, low: 0 };

export const SECTOR_ICON: Record<SectorId, string> = {
  analytics: icAnalytics, software: icLaptop, sei: icChip, 'health-info': icHealthInfo,
  game: icGame, 'digital-art': icDigitalArt, gic: icGic, bpm: icHeadset,
};

export function careerIcon(c: Career): string {
  if (c.id === 'data-encoder') return icClipboard;
  if (c.id === 'it-support-specialist') return icTools;
  if (c.id.includes('research')) return icMagnifier;
  if (c.id === 'supply-chain-production-manager') return icClipboard;
  if (c.sector) return SECTOR_ICON[c.sector];
  return icLaptop;
}

export function Img({ src, alt = '', className = '', eager = false }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  return <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} draggable={false} width={256} height={256} />;
}

export function LangSwitch({ lang, onChange }: { lang: QuizLang; onChange: (l: QuizLang) => void }) {
  return (
    <div className="flex shrink-0 overflow-hidden rounded-xl border-2 border-b-4 border-tg-line text-xs font-black" role="group" aria-label="Language">
      {(['fil', 'en'] as QuizLang[]).map((l) => (
        <button key={l} type="button" onClick={() => onChange(l)} aria-pressed={lang === l}
          className={`min-h-11 min-w-11 px-3 uppercase focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tg-blue ${lang === l ? 'bg-tg-blue text-tg-white' : 'text-tg-muted hover:text-tg-blue'}`}>{l}</button>
      ))}
    </div>
  );
}

export function TierBadge({ tier, label }: { tier: Tier; label: string }) {
  return (
    <span className={`inline-flex max-w-full items-baseline gap-1 rounded-lg border-2 px-2 py-0.5 text-xs font-black ${TIER_STYLE[tier]}`}>
      <span aria-hidden className="shrink-0 whitespace-nowrap">{TIER_NUM[tier]} ·</span>
      {label}
    </span>
  );
}

export function MatchMeter({ level, label }: { level: MatchLevel; label: string }) {
  const n = MATCH_BARS[level];
  return (
    <span className="inline-flex items-center gap-2 text-sm font-black text-tg-ink">
      <span className="flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((b) => <span key={b} className={`w-1.5 rounded-sm ${b <= n ? 'bg-tg-blue' : 'bg-tg-line'}`} style={{ height: `${5 + b * 4}px` }} />)}
      </span>
      {label}
    </span>
  );
}


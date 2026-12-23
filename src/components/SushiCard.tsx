import { CARD_METADATA, getNigiriBasePoints, type Card, type PlayedSlot } from '../engine';
import { SushiIllustration } from './SushiIllustration';

interface SushiCardProps {
  card: Card;
  size?: 'sm' | 'md' | 'lg';
  selectedOrder?: 1 | 2 | null;
  disabled?: boolean;
  onClick?: () => void;
}

export function SushiCard({
  card,
  size = 'lg',
  selectedOrder = null,
  disabled = false,
  onClick,
}: SushiCardProps) {
  const meta = CARD_METADATA[card.type];
  const isSelected = selectedOrder !== null;

  if (size === 'sm') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2 py-1 shadow-xs ${meta.bgClass} ${meta.borderClass}`}
      >
        <SushiIllustration type={card.type} className="w-6 h-6 shrink-0" />
        <span className="text-xs font-extrabold text-slate-800 whitespace-nowrap">
          {meta.shortLabel}
        </span>
      </div>
    );
  }

  if (size === 'md') {
    return (
      <div
        className={`relative flex flex-col items-center justify-between rounded-2xl border-2 p-1.5 w-[74px] h-[94px] shadow-xs shrink-0 ${meta.bgClass} ${meta.borderClass}`}
      >
        <span
          className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full leading-none ${meta.badgeBgClass}`}
        >
          {meta.pointBadge}
        </span>
        <SushiIllustration type={card.type} className="w-11 h-11" />
        <span className="text-[11px] font-extrabold text-slate-900 leading-tight text-center">
          {meta.shortLabel}
        </span>
      </div>
    );
  }

  // Interactive hand card ('lg')
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`${meta.label}, ${meta.ruleHint}${isSelected ? ', selected' : ''}`}
      className={`relative flex flex-col items-center justify-between rounded-2xl border-[3px] p-2.5 w-[108px] h-[152px] shrink-0 transition-transform duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${
        meta.bgClass
      } ${meta.borderClass} ${
        isSelected
          ? '-translate-y-3 scale-[1.04] ring-4 ring-orange-500 shadow-xl z-10'
          : 'shadow-md active:scale-95 hover:-translate-y-1'
      } ${disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}`}
    >
      {isSelected && (
        <span className="absolute -top-3 -right-2 inline-flex items-center justify-center rounded-full bg-orange-600 text-white text-xs font-black min-w-7 h-7 px-1.5 shadow-md border-2 border-white">
          {selectedOrder === 1 ? '1st' : '2nd'}
        </span>
      )}

      <span
        className={`text-[11px] font-black px-2 py-0.5 rounded-full leading-tight ${meta.badgeBgClass}`}
      >
        {meta.pointBadge}
      </span>

      <SushiIllustration type={card.type} className="w-16 h-16 my-0.5 drop-shadow-xs" />

      <div className="flex flex-col items-center">
        <span className="text-xs font-black text-slate-900 leading-tight text-center">
          {meta.shortLabel}
        </span>
        <span className="text-[10px] font-semibold text-slate-600 leading-tight text-center mt-0.5">
          {meta.ruleHint}
        </span>
      </div>
    </button>
  );
}

interface PlayedSlotCardProps {
  slot: PlayedSlot;
  compact?: boolean;
}

/**
 * Renders a PlayedSlot, visually nesting a paired Nigiri directly on top of its Wasabi card.
 */
export function PlayedSlotCard({ slot, compact = false }: PlayedSlotCardProps) {
  if (slot.kind === 'card') {
    return <SushiCard card={slot.card} size={compact ? 'sm' : 'md'} />;
  }

  // Wasabi slot (paired or unpaired)
  const wasabiMeta = CARD_METADATA.wasabi;

  if (!slot.pairedNigiri) {
    if (compact) {
      return (
        <div
          className={`inline-flex items-center gap-1 rounded-xl border-2 border-dashed px-2 py-1 ${wasabiMeta.bgClass} ${wasabiMeta.borderClass}`}
        >
          <SushiIllustration type="wasabi" className="w-6 h-6" />
          <span className="text-xs font-extrabold text-lime-900">Wasabi (x3)</span>
        </div>
      );
    }

    return (
      <div
        className={`relative flex flex-col items-center justify-between rounded-2xl border-2 border-dashed p-1.5 w-[74px] h-[94px] shrink-0 ${wasabiMeta.bgClass} ${wasabiMeta.borderClass}`}
      >
        <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-lime-600 text-white leading-none">
          Ready x3
        </span>
        <SushiIllustration type="wasabi" className="w-11 h-11" />
        <span className="text-[11px] font-extrabold text-lime-950 leading-tight">Wasabi</span>
      </div>
    );
  }

  const nigiriMeta = CARD_METADATA[slot.pairedNigiri.type];
  const tripledPoints = getNigiriBasePoints(slot.pairedNigiri.type) * 3;

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1 rounded-xl border-2 border-lime-600 bg-gradient-to-r from-lime-200 to-orange-100 px-2 py-1 shadow-xs">
        <SushiIllustration type="wasabi" className="w-5 h-5 -mr-1.5" />
        <SushiIllustration type={slot.pairedNigiri.type} className="w-6 h-6" />
        <span className="text-xs font-black text-lime-950">
          {nigiriMeta.shortLabel} ({tripledPoints}pt)
        </span>
      </div>
    );
  }

  // Visually nested Nigiri stacked on top of Wasabi!
  return (
    <div className="relative w-[82px] h-[102px] shrink-0">
      {/* Base Wasabi card peeking at top/bottom */}
      <div className="absolute inset-x-0 top-0 h-[86px] rounded-2xl border-2 border-lime-600 bg-lime-200 px-1.5 pt-1 flex items-start justify-between shadow-xs">
        <span className="text-[9px] font-black text-lime-950 uppercase tracking-tight">Wasabi</span>
        <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-lime-700 text-white leading-none">
          ×3 = {tripledPoints}
        </span>
      </div>
      {/* Nested Nigiri card sitting on top of Wasabi */}
      <div
        className={`absolute inset-x-0.5 bottom-0 h-[74px] rounded-xl border-2 p-1 flex flex-col items-center justify-center shadow-md ${nigiriMeta.bgClass} ${nigiriMeta.borderClass}`}
      >
        <SushiIllustration type={slot.pairedNigiri.type} className="w-10 h-10" />
        <span className="text-[11px] font-black text-slate-900 leading-none mt-0.5">
          {nigiriMeta.shortLabel}
        </span>
      </div>
    </div>
  );
}

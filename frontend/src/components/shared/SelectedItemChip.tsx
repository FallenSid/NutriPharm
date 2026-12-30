import { X } from "lucide-react";

interface Props {
  label: string;
  sublabel?: string;
  emoji?: string;
  /** When omitted the chip is read-only. */
  onRemove?: () => void;
}

export function SelectedItemChip({ label, sublabel, emoji, onRemove }: Props) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-leaf bg-leaf/35 py-1 pl-3 pr-1.5 text-sm text-forest">
      {emoji && <span className="shrink-0" aria-hidden="true">{emoji}</span>}
      <span className="min-w-0 truncate font-medium">{label}</span>
      {sublabel && <span className="hidden truncate text-xs text-forest/60 sm:inline">{sublabel}</span>}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className="ml-0.5 shrink-0 rounded-full p-1 text-forest/70 transition-colors hover:bg-forest hover:text-white"
        >
          <X className="h-3 w-3" />
        </button>
      ) : (
        <span className="w-1.5 shrink-0" />
      )}
    </span>
  );
}

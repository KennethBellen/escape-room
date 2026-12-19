interface HotspotProps {
  label: string;
  done: boolean;
  targeting: boolean;
  onClick: () => void;
}

export default function Hotspot({ label, done, targeting, onClick }: HotspotProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-28 flex-col items-center justify-center gap-1 rounded-xl border p-3 text-center transition hover:border-neutral-500 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
        targeting ? 'border-amber-400/70 border-dashed' : 'border-neutral-800'
      } ${done ? 'text-neutral-500' : ''}`}
    >
      <span>{label}</span>
      {done && <span className="text-xs text-emerald-500">Done</span>}
    </button>
  );
}
import type { CSSProperties } from 'react';

interface HotspotProps {
  label: string;
  done: boolean;
  style: CSSProperties;
  onClick: () => void;
  onHighlight: (highlighted: boolean) => void;
}

export default function Hotspot({ label, done, style, onClick, onHighlight }: HotspotProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={() => onHighlight(true)}
      onPointerLeave={() => onHighlight(false)}
      onFocus={() => onHighlight(true)}
      onBlur={() => onHighlight(false)}
      style={style}
      aria-label={done ? `${label} (done)` : label}
      className="absolute focus-visible:outline-none"
    />
  );
}

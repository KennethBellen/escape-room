'use client';

import { useSoundStore } from '@/sound/soundStore';

export default function SoundToggle() {
  const muted = useSoundStore((store) => store.muted);
  const toggleMuted = useSoundStore((store) => store.toggleMuted);

  return (
    <button
      type="button"
      onClick={toggleMuted}
      aria-pressed={!muted}
      aria-label={muted ? 'Sound off, turn sound on' : 'Sound on, turn sound off'}
      title={muted ? 'Sound off' : 'Sound on'}
      className="flex size-11 items-center justify-center rounded-full border border-neutral-700 text-neutral-300 transition hover:border-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        {muted ? (
          <path d="m16 9 5 6m0-6-5 6" />
        ) : (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 5.5a9 9 0 0 1 0 13" />
          </>
        )}
      </svg>
    </button>
  );
}

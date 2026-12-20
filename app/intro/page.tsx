import Link from 'next/link';
import type { ReactNode } from 'react';
import SceneBackdrop from '@/components/SceneBackdrop';
import StartButton from '@/components/StartButton';

const LOG_LINES = [
  { time: '23:47:02', text: 'Main power lost. Brownout detected.' },
  { time: '23:47:05', text: 'Backup system engaged. All doors sealed.' },
  { time: '23:47:06', text: 'Full lockdown in 15:00.', alert: true },
];

const DELAYS = ['[animation-delay:150ms]', '[animation-delay:650ms]', '[animation-delay:1150ms]'];

function Icon({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-400/10 text-amber-300">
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
        {children}
      </svg>
    </span>
  );
}

const STEPS = [
  {
    icon: (
      <Icon>
        <path d="M9 11V5a2 2 0 0 1 4 0v6" />
        <path d="M13 9a2 2 0 0 1 4 0v4a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.5-2.8L4 13a1.8 1.8 0 0 1 3-2l2 2" />
      </Icon>
    ),
    title: 'Explore',
    text: 'Hover or tap around the dark room. Things you can use will glow.',
  },
  {
    icon: (
      <Icon>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </Icon>
    ),
    title: 'Use items',
    text: 'Tap an item in your inventory to hold it, then tap where to use it.',
  },
  {
    icon: (
      <Icon>
        <path d="M9 18h6" />
        <path d="M10 21h4" />
        <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
      </Icon>
    ),
    title: 'Hints',
    text: 'Stuck? The light bulb gives up to 3 hints, and you can reread them.',
  },
  {
    icon: (
      <Icon>
        <circle cx="12" cy="12" r="9" />
        <path d="M10 9v6M14 9v6" />
      </Icon>
    ),
    title: 'Auto-save',
    text: 'Progress saves on its own, and the timer pauses when you leave.',
  },
];

export default function IntroPage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-neutral-950 px-4 py-10 text-neutral-100">
      <SceneBackdrop />

      <div className="relative w-full max-w-lg space-y-6">
        <section
          aria-labelledby="alert-title"
          className="overflow-hidden rounded-xl border border-red-500/40 bg-neutral-950/85 shadow-[0_0_40px_rgba(220,38,38,0.25)] backdrop-blur"
        >
          <div className="flex items-center gap-2 border-b border-red-500/30 bg-red-950/70 px-4 py-2">
            <span className="size-2 rounded-full bg-red-500 motion-safe:animate-pulse" />
            <h1 id="alert-title" className="font-mono text-xs font-bold tracking-[0.3em] text-red-300 uppercase">
              Facility alert
            </h1>
          </div>
          <div className="space-y-2 px-4 py-4 font-mono text-sm">
            {LOG_LINES.map((line, index) => (
              <p
                key={line.time}
                className={`motion-safe:animate-fade-up ${DELAYS[index]} ${line.alert ? 'font-bold text-amber-300' : 'text-neutral-300'}`}
              >
                <span className="text-neutral-500">[{line.time}]</span> {line.text}
              </p>
            ))}
          </div>
          <p className="border-t border-neutral-800 px-4 py-4 text-neutral-300 motion-safe:animate-fade-up [animation-delay:1650ms]">
            You were working late when the lights died. Somewhere in this room is a way to restore the
            power. Find it before the facility locks down for good.
          </p>
        </section>

        <section
          aria-labelledby="how-to-play"
          className="rounded-xl border border-neutral-800 bg-neutral-950/85 p-4 backdrop-blur motion-safe:animate-fade-up [animation-delay:2000ms]"
        >
          <h2 id="how-to-play" className="mb-3 text-sm font-semibold tracking-widest text-neutral-400 uppercase">
            How to play
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {STEPS.map((step) => (
              <li key={step.title} className="flex gap-3">
                {step.icon}
                <div>
                  <p className="text-sm font-semibold">{step.title}</p>
                  <p className="text-sm text-neutral-400">{step.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col items-center gap-3 motion-safe:animate-fade-up [animation-delay:2300ms]">
          <StartButton />
          <Link href="/" className="text-sm text-neutral-400 hover:text-neutral-200">
            Back to menu
          </Link>
        </div>
      </div>
    </main>
  );
}

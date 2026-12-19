import TitleMenu from '@/components/TitleMenu';

export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center gap-10 overflow-hidden bg-neutral-950 px-6 text-center text-neutral-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.25),transparent_65%)] motion-safe:animate-pulse"
      />

      <div className="relative space-y-4">
        <p className="text-sm tracking-[0.3em] text-amber-400 uppercase">An escape room</p>
        <h1 className="text-6xl font-bold text-amber-50 [text-shadow:0_0_24px_rgba(251,191,36,0.55)] motion-safe:animate-flicker sm:text-8xl">
          Brownout
        </h1>
        <p className="mx-auto max-w-md text-neutral-400">
          The power is out and the facility locks down in 15 minutes. Find the clues, restore
          power and get out.
        </p>
      </div>

      <div className="relative w-full max-w-xs">
        <TitleMenu />
      </div>
    </main>
  );
}

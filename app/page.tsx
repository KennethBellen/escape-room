import SceneBackdrop from '@/components/SceneBackdrop';
import TitleMenu from '@/components/TitleMenu';

export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center gap-10 overflow-hidden bg-neutral-950 px-6 py-10 text-center text-neutral-100">
      <SceneBackdrop />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.28),transparent_65%)] motion-safe:animate-pulse"
      />

      <div className="relative space-y-5">
        <p className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-950/60 px-3 py-1 font-mono text-xs tracking-widest text-red-300 uppercase">
          <span className="size-2 rounded-full bg-red-500 motion-safe:animate-pulse" />
          Facility power: offline
        </p>
        <h1 className="text-6xl font-black tracking-tight text-amber-50 uppercase [text-shadow:0_0_28px_rgba(251,191,36,0.6)] motion-safe:animate-flicker sm:text-8xl">
          Brownout
        </h1>
        <p className="text-sm tracking-[0.35em] text-amber-400 uppercase">An escape room</p>
        <p className="mx-auto max-w-md text-neutral-300">
          The lights died, the doors sealed, and the lockdown starts in 15 minutes. Restore the power
          and get out.
        </p>
      </div>

      <div className="relative w-full max-w-xs">
        <TitleMenu />
      </div>

      <p className="relative text-xs text-neutral-500">Progress saves automatically · Works on phone and desktop</p>
    </main>
  );
}

import StartButton from '@/components/StartButton';

export default function IntroPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-neutral-950 px-6 py-10 text-neutral-100">
      <div className="max-w-md space-y-4 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-amber-400">11:47 PM</p>
        <p className="text-lg leading-relaxed">
          You were working late in the lab when the power cut out. The backup system sealed every
          door. In 15 minutes the facility locks down completely.
        </p>
        <p className="text-neutral-400">Find a way to restore power and get out.</p>
      </div>

      <section aria-labelledby="how-to-play" className="w-full max-w-md rounded-xl border border-neutral-800 p-5">
        <h2 id="how-to-play" className="mb-3 font-semibold">How to play</h2>
        <ul className="space-y-2 text-sm text-neutral-300">
          <li>Tap things in the room to search them or open puzzles.</li>
          <li>Items you find go to your inventory. Tap one to select it, then tap where to use it.</li>
          <li>Stuck? You have 3 hints.</li>
          <li>Your progress saves automatically.</li>
        </ul>
      </section>

      <StartButton />
    </main>
  );
}
import TitleMenu from '@/components/TitleMenu';

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 bg-neutral-950 px-6 text-center text-neutral-100">
      <div className="space-y-4">
        <p className="text-sm uppercase tracking-[0.3em] text-amber-400">An escape room</p>
        <h1 className="text-6xl font-bold sm:text-8xl">Brownout</h1>
        <p className="mx-auto max-w-md text-neutral-400">
          The power is out and the facility locks down in 15 minutes. Find the clues, restore
          power and get out.
        </p>
      </div>
      <TitleMenu />
    </main>
  );
}
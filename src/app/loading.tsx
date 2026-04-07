export default function Loading() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl items-start px-4 py-6 md:px-6 lg:px-8">
      <div className="w-full space-y-4">
        <div className="h-5 w-32 animate-pulse rounded-full bg-bg-secondary/80" />
        <div className="h-12 w-full max-w-2xl animate-pulse rounded-[1.6rem] bg-white/80" />
        <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="mission-card h-[320px] animate-pulse bg-white/70" />
          <div className="mission-card h-[320px] animate-pulse bg-white/70" />
        </div>
      </div>
    </div>
  );
}

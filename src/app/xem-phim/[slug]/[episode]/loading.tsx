export default function WatchMovieLoading() {
  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-6 pb-20 flex flex-col gap-6 animate-pulse">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <div className="h-4 w-20 rounded bg-surface-container" />
        <div className="h-4 w-4 rounded bg-surface-container" />
        <div className="h-4 w-48 rounded bg-surface-container-high" />
      </div>

      {/* Video Player Skeleton (16:9) */}
      <div className="w-full aspect-video max-h-[76vh] rounded-2xl bg-surface-container-low border border-surface-variant/30 flex items-center justify-center relative overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-primary-container/25 border border-primary/30 flex items-center justify-center">
          <div className="w-0 h-0 border-y-[10px] border-y-transparent border-l-[16px] border-l-primary/70 ml-1" />
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-container border border-surface-variant/30">
        <div className="flex gap-2">
          <div className="h-9 w-28 rounded-lg bg-surface-container-high" />
          <div className="h-9 w-28 rounded-lg bg-surface-container-high" />
          <div className="h-9 w-24 rounded-lg bg-surface-container-high" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-36 rounded-lg bg-surface-container-high" />
          <div className="h-9 w-24 rounded-lg bg-surface-container-high" />
        </div>
      </div>

      {/* Episodes + Movie Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-panel p-5 rounded-2xl space-y-3">
            <div className="h-7 w-2/3 rounded-lg bg-surface-container-high" />
            <div className="h-4 w-1/3 rounded bg-surface-container" />
            <div className="h-4 w-full rounded bg-surface-container" />
            <div className="h-4 w-4/5 rounded bg-surface-container" />
          </div>

          <div className="glass-panel p-5 rounded-2xl space-y-4">
            <div className="h-6 w-44 rounded bg-surface-container-high" />
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
              {Array.from({ length: 16 }).map((_, i) => (
                <div key={i} className="h-10 rounded-lg bg-surface-container-high" />
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 glass-panel p-5 rounded-2xl space-y-3 h-fit">
          <div className="h-6 w-40 rounded bg-surface-container-high" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-3 p-2 rounded-xl bg-surface-container">
              <div className="w-14 aspect-[2/3] rounded-lg bg-surface-container-high shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 w-4/5 rounded bg-surface-container-high" />
                <div className="h-3 w-1/2 rounded bg-surface-container-highest" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

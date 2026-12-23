export default function MovieDetailLoading() {
  return (
    <div className="w-full flex flex-col pb-6 sm:pb-8 animate-pulse">
      {/* Cinematic Ambient Backdrop (matches h-[380px] sm:h-[580px] lg:h-[760px]) */}
      <div className="relative w-full h-[380px] sm:h-[580px] lg:h-[760px] overflow-hidden bg-surface-container-low">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,transparent_30%,rgba(16,20,21,0.55)_65%,rgba(16,20,21,0.95)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(16,20,21,1)_0%,rgba(16,20,21,0.4)_15%,transparent_35%)]" />
      </div>

      {/* Main Content Container (matches -mt-32 sm:-mt-44 lg:-mt-60) */}
      <div className="w-full px-4 sm:px-8 lg:px-10 -mt-32 sm:-mt-44 lg:-mt-60 relative z-10">
        {/* 2-Column Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column: Poster + Metadata + Integrated Actions + Episodes + Comments */}
          <div className="lg:col-span-8 flex flex-col gap-6 lg:gap-8">
            {/* Poster + Metadata + Action Bar Card */}
            <div className="flex flex-col gap-5 sm:gap-6 glass-panel p-4 sm:p-6 lg:p-7 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
              <div className="flex flex-col sm:flex-row gap-5 sm:gap-6">
                <div className="w-36 sm:w-52 lg:w-56 shrink-0 mx-auto sm:mx-0">
                  <div className="w-full aspect-[2/3] rounded-xl bg-surface-container-highest border border-surface-variant/40" />
                </div>

                <div className="flex flex-col gap-3 flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="h-8 sm:h-9 w-3/4 rounded-xl bg-surface-container-high" />
                      <div className="h-4 sm:h-5 w-1/2 rounded-lg bg-surface-container" />
                    </div>
                    <div className="h-7 sm:h-9 w-32 sm:w-36 rounded-lg sm:rounded-xl bg-surface-container-lowest/90 border border-surface-variant/30 shrink-0 self-start sm:self-auto" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <div className="h-7 w-16 rounded-lg bg-surface-container" />
                    <div className="h-7 w-24 rounded-lg bg-surface-container" />
                    <div className="h-7 w-20 rounded-lg bg-surface-container" />
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-7 w-20 rounded-md bg-surface-container border border-surface-variant/30"
                      />
                    ))}
                  </div>

                  <div className="h-4 w-48 rounded bg-surface-container mt-1" />

                  <div className="pt-2.5 flex flex-col gap-2 border-t border-surface-variant/30 mt-1">
                    <div className="h-4 w-28 rounded bg-surface-container-high" />
                    <div className="h-4 w-full rounded bg-surface-container" />
                    <div className="h-4 w-11/12 rounded bg-surface-container" />
                    <div className="h-4 w-4/5 rounded bg-surface-container" />
                  </div>
                </div>
              </div>

              {/* Integrated Action Bar Skeleton */}
              <div className="pt-5 border-t border-surface-variant/30 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-4 sm:gap-2.5">
                <div className="h-10 w-full sm:w-32 rounded-xl bg-primary-container/35" />
                <div className="grid grid-flow-col auto-cols-fr gap-1.5 sm:flex sm:items-center sm:gap-2">
                  <div className="h-12 sm:h-10 sm:w-24 rounded-xl bg-surface-container-high" />
                  <div className="h-12 sm:h-10 sm:w-24 rounded-xl bg-surface-container-high" />
                  <div className="h-12 sm:h-10 sm:w-24 rounded-xl bg-surface-container-high" />
                  <div className="h-12 sm:h-10 sm:w-24 rounded-xl bg-surface-container-high" />
                  <div className="h-12 sm:h-10 sm:w-24 rounded-xl bg-surface-container-high" />
                </div>
              </div>
            </div>

            {/* Episode List Selector */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 rounded-full bg-secondary/60" />
                <div className="h-6 w-44 rounded-lg bg-surface-container-high" />
              </div>
              <div className="h-4 w-28 rounded bg-secondary/25" />
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-9 rounded-xl bg-surface-container border border-surface-variant/30"
                  />
                ))}
              </div>
            </div>

            {/* Discussion & Comments Skeleton */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-36 rounded-xl bg-primary-container/25" />
                <div className="h-9 w-28 rounded-xl bg-surface-container" />
              </div>
              <div className="h-24 w-full rounded-xl bg-surface-container border border-surface-variant/30" />
              <div className="space-y-3 pt-2">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-xl bg-surface-container/60">
                    <div className="w-9 h-9 rounded-full bg-surface-container-high shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-32 rounded bg-surface-container-high" />
                      <div className="h-3.5 w-4/5 rounded bg-surface-container-highest" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Cast & Quick Info */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="h-5 w-32 rounded-lg bg-surface-container-high" />
                <div className="h-4 w-16 rounded bg-surface-container" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-container/60 border border-surface-variant/30"
                  >
                    <div className="w-10 h-10 rounded-xl bg-surface-container-highest shrink-0" />
                    <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                      <div className="h-3.5 w-4/5 rounded bg-surface-container-high" />
                      <div className="h-2.5 w-1/2 rounded bg-surface-container-highest" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Related Movies Slider Skeleton */}
        <div className="mt-12 space-y-4">
          <div className="space-y-1.5">
            <div className="h-7 w-52 rounded-lg bg-surface-container-high" />
            <div className="h-3.5 w-72 rounded bg-surface-container" />
          </div>
          <div className="flex gap-3.5 sm:gap-4 overflow-hidden">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="w-[150px] sm:w-[180px] md:w-[200px] shrink-0 space-y-2">
                <div className="aspect-[2/3] w-full rounded-xl bg-surface-container-high" />
                <div className="h-4 w-4/5 rounded bg-surface-container" />
                <div className="h-3 w-1/2 rounded bg-surface-container" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

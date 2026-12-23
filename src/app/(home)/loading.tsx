export default function HomeLoading() {
  return (
    <div className="w-full flex flex-col pb-20 animate-pulse">
      {/* Hero Slider Skeleton */}
      <section className="relative w-full min-h-[460px] sm:min-h-[580px] lg:h-[680px] bg-surface-container-low overflow-hidden flex items-center">
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0f10] via-surface-container/60 to-surface-container-high/30" />
        <div className="relative w-full px-4 sm:px-8 lg:px-10 pt-28 pb-16 sm:pb-12 flex flex-col justify-end lg:justify-center h-full z-10">
          <div className="max-w-2xl flex flex-col gap-4">
            <div className="flex gap-2">
              <div className="h-6 w-32 rounded-full bg-primary-container/25" />
              <div className="h-6 w-14 rounded-full bg-surface-container-high" />
              <div className="h-6 w-24 rounded-full bg-surface-container-high" />
            </div>
            <div className="h-10 sm:h-12 w-3/4 rounded-xl bg-surface-container-high" />
            <div className="h-5 w-1/2 rounded-lg bg-surface-container" />
            <div className="space-y-2 max-w-lg pt-1">
              <div className="h-4 w-full rounded bg-surface-container" />
              <div className="h-4 w-11/12 rounded bg-surface-container" />
              <div className="h-4 w-2/3 rounded bg-surface-container" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-32 rounded-xl bg-primary-container/35" />
              <div className="h-11 w-28 rounded-xl bg-surface-container-high" />
            </div>
          </div>

          {/* Thumbnail Strip Skeleton */}
          <div className="mt-6 lg:mt-0 lg:absolute lg:bottom-7 lg:right-10 flex items-center gap-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className={`hidden md:block w-16 lg:w-20 aspect-video rounded-lg ${
                  idx === 0
                    ? 'bg-primary-container/35 border-2 border-primary/40'
                    : 'bg-surface-container-high/80 border border-white/10'
                }`}
              />
            ))}
            <div className="flex md:hidden items-center gap-1.5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full ${
                    idx === 0 ? 'w-6 bg-primary/50' : 'w-2 bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills Skeleton */}
      <div className="w-full px-4 sm:px-8 lg:px-10 py-5 flex items-center gap-2.5 overflow-hidden">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div
            key={idx}
            className="h-8 w-24 shrink-0 rounded-full bg-surface-container-high"
          />
        ))}
      </div>

      {/* Top 2-Column Section + Sidebar */}
      <div className="w-full px-4 sm:px-8 lg:px-10 pt-4 pb-10 grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-9 flex flex-col gap-10">
          {/* Widescreen Row */}
          <div className="space-y-4">
            <div className="h-7 w-64 rounded-lg bg-surface-container-high" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="aspect-video w-full rounded-xl bg-surface-container-high" />
                  <div className="h-4 w-3/4 rounded bg-surface-container" />
                </div>
              ))}
            </div>
          </div>

          {/* 5-Col Vertical Grid */}
          <div className="space-y-4">
            <div className="h-7 w-64 rounded-lg bg-surface-container-high" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="aspect-[2/3] w-full rounded-xl bg-surface-container-high" />
                  <div className="h-4 w-4/5 rounded bg-surface-container" />
                  <div className="h-3 w-1/2 rounded bg-surface-container" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Widgets Skeleton */}
        <div className="xl:col-span-3 space-y-6">
          <div className="p-5 rounded-2xl bg-surface-container-low border border-surface-variant/20 space-y-3">
            <div className="h-6 w-40 rounded bg-surface-container-high" />
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-surface-container-high shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-3/4 rounded bg-surface-container-high" />
                  <div className="h-3 w-1/2 rounded bg-surface-container" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Width Top 10 Trending Skeleton */}
      <div className="w-full px-4 sm:px-8 lg:px-10 space-y-10">
        <div className="p-4 sm:p-6 rounded-2xl bg-surface-container-lowest/80 border border-surface-variant/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-8 w-72 rounded-xl bg-surface-container-high" />
            <div className="h-9 w-40 rounded-xl bg-surface-container-high" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-container border border-surface-variant/20"
              >
                <div className="w-12 sm:w-14 h-9 rounded bg-surface-container-high shrink-0" />
                <div className="w-14 sm:w-16 aspect-[2/3] rounded-lg bg-surface-container-high shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-4/5 rounded bg-surface-container-high" />
                  <div className="h-3 w-3/5 rounded bg-surface-container-highest" />
                  <div className="h-3 w-1/2 rounded bg-surface-container-highest" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

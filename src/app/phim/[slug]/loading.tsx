export default function MovieDetailLoading() {
  return (
    <div className="w-full pb-20 animate-pulse">
      {/* Backdrop Banner */}
      <div className="w-full h-[300px] sm:h-[380px] bg-surface-container-high/70 relative" />

      <div className="w-full px-4 sm:px-8 lg:px-10 -mt-28 sm:-mt-32 relative z-10 flex flex-col gap-8">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-36 rounded-xl bg-primary-container/30" />
            <div className="h-11 w-28 rounded-xl bg-surface-container-high" />
            <div className="h-11 w-28 rounded-xl bg-surface-container-high" />
          </div>
          <div className="h-9 w-40 rounded-xl bg-surface-container-high" />
        </div>

        {/* 2-Column Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 flex flex-col gap-8">
            {/* Poster + Metadata Card */}
            <div className="flex flex-col sm:flex-row gap-6 glass-panel p-6 rounded-2xl">
              <div className="w-48 sm:w-56 shrink-0 mx-auto sm:mx-0 aspect-[2/3] rounded-xl bg-surface-container-high" />
              <div className="flex-1 flex flex-col gap-3">
                <div className="h-8 w-3/4 rounded-lg bg-surface-container-high" />
                <div className="h-5 w-1/2 rounded bg-surface-container" />
                <div className="flex gap-2 pt-1">
                  <div className="h-7 w-16 rounded-lg bg-surface-container" />
                  <div className="h-7 w-24 rounded-lg bg-surface-container" />
                  <div className="h-7 w-20 rounded-lg bg-surface-container" />
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-7 w-20 rounded-md bg-surface-container" />
                  ))}
                </div>
                <div className="space-y-2 pt-4 border-t border-surface-variant/30 mt-2">
                  <div className="h-4 w-full rounded bg-surface-container" />
                  <div className="h-4 w-11/12 rounded bg-surface-container" />
                  <div className="h-4 w-4/5 rounded bg-surface-container" />
                </div>
              </div>
            </div>

            {/* Episodes Card */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <div className="h-6 w-44 rounded-lg bg-surface-container-high" />
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="h-10 rounded-lg bg-surface-container-high" />
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Cast */}
          <div className="lg:col-span-4 space-y-4 glass-panel p-6 rounded-2xl h-fit">
            <div className="h-6 w-36 rounded-lg bg-surface-container-high" />
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-container">
                  <div className="w-11 h-11 rounded-full bg-surface-container-high shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-4/5 rounded bg-surface-container-high" />
                    <div className="h-3 w-1/2 rounded bg-surface-container-highest" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

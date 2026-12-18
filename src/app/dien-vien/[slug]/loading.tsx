export default function ActorDetailLoading() {
  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-8 pb-20 flex flex-col gap-8 animate-pulse">
      {/* Actor Profile Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row gap-6 items-center sm:items-start">
        <div className="w-40 sm:w-48 aspect-[3/4] shrink-0 rounded-2xl bg-surface-container-high" />
        <div className="flex-1 w-full space-y-3">
          <div className="h-8 w-64 rounded-xl bg-surface-container-high" />
          <div className="flex flex-wrap gap-2">
            <div className="h-7 w-28 rounded-lg bg-surface-container" />
            <div className="h-7 w-24 rounded-lg bg-surface-container" />
            <div className="h-7 w-28 rounded-lg bg-surface-container" />
          </div>
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full rounded bg-surface-container" />
            <div className="h-4 w-11/12 rounded bg-surface-container" />
            <div className="h-4 w-3/4 rounded bg-surface-container" />
          </div>
          <div className="flex gap-3 pt-2">
            <div className="h-10 w-32 rounded-xl bg-primary-container/25" />
            <div className="h-10 w-28 rounded-xl bg-surface-container-high" />
          </div>
        </div>
      </div>

      {/* Filmography Grid */}
      <div className="space-y-4">
        <div className="h-7 w-52 rounded-xl bg-surface-container-high" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="space-y-2.5">
              <div className="aspect-[2/3] w-full rounded-xl bg-surface-container-high" />
              <div className="h-4 w-4/5 rounded bg-surface-container" />
              <div className="h-3 w-1/2 rounded bg-surface-container" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

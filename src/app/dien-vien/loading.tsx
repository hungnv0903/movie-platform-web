export default function ActorsListLoading() {
  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-8 flex flex-col gap-6 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-surface-variant/30 pb-4">
        <div className="space-y-2">
          <div className="h-9 w-56 rounded-xl bg-surface-container-high" />
          <div className="h-4 w-72 rounded bg-surface-container" />
        </div>
        <div className="h-10 w-64 rounded-xl bg-surface-container-high" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
        {Array.from({ length: 18 }).map((_, idx) => (
          <div key={idx} className="p-3 rounded-2xl bg-surface-container border border-surface-variant/20 space-y-3">
            <div className="aspect-square w-full rounded-xl bg-surface-container-high" />
            <div className="h-4 w-4/5 mx-auto rounded bg-surface-container-high" />
            <div className="h-3 w-1/2 mx-auto rounded bg-surface-container-highest" />
          </div>
        ))}
      </div>
    </div>
  );
}

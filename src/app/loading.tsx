export default function Loading() {
  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-10 space-y-8 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-surface-container-high" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Array.from({ length: 12 }).map((_, idx) => (
          <div key={idx} className="space-y-2.5">
            <div className="aspect-[2/3] w-full rounded-xl bg-surface-container-high" />
            <div className="h-4 w-4/5 rounded bg-surface-container" />
            <div className="h-3 w-3/5 rounded bg-surface-container" />
          </div>
        ))}
      </div>
    </div>
  );
}

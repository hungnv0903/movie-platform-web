interface CatalogLoadingSkeletonProps {
  showSearch?: boolean;
  cardCount?: number;
}

export default function CatalogLoadingSkeleton({
  showSearch = false,
  cardCount = 16,
}: CatalogLoadingSkeletonProps) {
  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-8 flex flex-col gap-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex flex-col gap-2 border-b border-surface-variant/30 pb-4">
        <div className="h-9 w-72 max-w-full rounded-xl bg-surface-container-high" />
        <div className="h-4 w-48 rounded bg-surface-container" />
      </div>

      {/* FilterBar Skeleton */}
      <div className="p-4 rounded-2xl bg-surface-container-low/80 border border-surface-variant/30 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {showSearch && (
          <div className="col-span-2 h-10 rounded-xl bg-surface-container-high" />
        )}
        <div className="h-10 rounded-xl bg-surface-container-high" />
        <div className="h-10 rounded-xl bg-surface-container-high" />
        <div className="h-10 rounded-xl bg-surface-container-high" />
        <div className="h-10 rounded-xl bg-surface-container-high" />
        {!showSearch && (
          <>
            <div className="h-10 rounded-xl bg-surface-container" />
            <div className="h-10 rounded-xl bg-primary-container/25" />
          </>
        )}
      </div>

      {/* Poster Grid Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-4 sm:gap-5">
        {Array.from({ length: cardCount }).map((_, idx) => (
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

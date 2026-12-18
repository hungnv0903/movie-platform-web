export default function AccountLoading() {
  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-8 pb-20 flex flex-col gap-6 animate-pulse">
      <div className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-surface-container-high shrink-0" />
        <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
          <div className="h-7 w-48 rounded-lg bg-surface-container-high mx-auto sm:mx-0" />
          <div className="h-4 w-64 rounded bg-surface-container mx-auto sm:mx-0" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 glass-panel p-4 rounded-2xl space-y-2 h-fit">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-10 w-full rounded-xl bg-surface-container-high" />
          ))}
        </div>
        <div className="lg:col-span-9 glass-panel p-6 rounded-2xl space-y-4">
          <div className="h-7 w-44 rounded-lg bg-surface-container-high" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <div className="aspect-[2/3] w-full rounded-xl bg-surface-container-high" />
                <div className="h-4 w-4/5 rounded bg-surface-container" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

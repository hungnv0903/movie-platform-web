export default function RootLoading() {
  return (
    <div className="w-full min-h-[65vh] flex flex-col items-center justify-center gap-3 px-4">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-primary-container/25" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin" />
      </div>
      <span className="text-xs font-medium tracking-wide text-outline">
        Đang tải nội dung...
      </span>
    </div>
  );
}

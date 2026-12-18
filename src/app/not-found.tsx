import Link from 'next/link';
import { Film, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] w-full flex flex-col items-center justify-center px-4 py-20 text-center gap-5">
      <div className="w-16 h-16 rounded-2xl bg-primary-container/20 border border-primary/30 flex items-center justify-center text-primary">
        <Film className="w-8 h-8" />
      </div>
      <div className="space-y-2">
        <h1 className="text-5xl font-black text-on-surface tracking-tight">404</h1>
        <h2 className="text-xl font-bold text-white">Không tìm thấy trang bạn yêu cầu</h2>
        <p className="text-sm text-outline max-w-md mx-auto">
          Trang này có thể đã bị di chuyển, xóa hoặc đường dẫn không chính xác.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-container text-[#0b0f10] text-sm font-bold hover:brightness-110 transition-all"
        >
          <Home className="w-4 h-4" />
          <span>Về trang chủ</span>
        </Link>
        <Link
          href="/tim-kiem"
          className="px-5 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-semibold border border-surface-variant/40 transition-colors"
        >
          Tìm kiếm phim
        </Link>
      </div>
    </div>
  );
}

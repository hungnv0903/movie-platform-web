import type { Metadata } from 'next';
import Link from 'next/link';
import { Crown, CheckCircle2, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Thành Viên BuPhim | BuPhim',
  description: 'Thông tin về tính năng thành viên và gói VIP trên BuPhim.',
};

const FEATURES = [
  'Đồng bộ danh sách phim yêu thích trên mọi thiết bị',
  'Tạo và quản lý nhiều danh sách phát (Playlist) cá nhân',
  'Lưu tự động lịch sử xem và tiến độ từng tập phim',
  'Tham gia bình luận, trả lời và đánh giá phim cùng cộng đồng',
];

export default function VipPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6 sm:space-y-8">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
          <Crown className="w-4 h-4 fill-current" />
          <span>BuPhim VIP PRO</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-on-surface">
          Trải Nghiệm Thành Viên BuPhim
        </h1>
        <p className="text-sm text-outline max-w-xl mx-auto">
          Tính năng nâng cấp gói VIP đang trong quá trình hoàn thiện. Hiện tại bạn có thể đăng ký tài khoản miễn phí để sử dụng đầy đủ các tiện ích cá nhân hóa dưới đây.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5 border border-amber-400/20">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          Tính năng miễn phí cho mọi thành viên
        </h2>
        <ul className="space-y-3">
          {FEATURES.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm text-on-surface-variant">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="pt-4 flex flex-wrap items-center gap-3">
          <Link
            href="/tai-khoan"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-sm font-bold hover:brightness-110 transition-all"
          >
            Quản lý tài khoản
          </Link>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-semibold border border-surface-variant/40 transition-colors"
          >
            Khám phá phim ngay
          </Link>
        </div>
      </div>
    </div>
  );
}

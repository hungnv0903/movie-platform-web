import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Điều Khoản Sử Dụng | BuPhim',
  description: 'Các điều khoản và quy định sử dụng dịch vụ tại BuPhim.',
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2 border-b border-surface-variant/30 pb-5">
        <div className="inline-flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider">
          <FileText className="w-4 h-4" />
          <span>Quy định &amp; Pháp lý</span>
        </div>
        <h1 className="text-3xl font-black text-on-surface">Điều Khoản Sử Dụng</h1>
        <p className="text-sm text-outline">
          Vui lòng đọc kỹ các điều khoản trước khi sử dụng nền tảng BuPhim.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-on-surface-variant leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">1. Chấp nhận điều khoản</h2>
          <p>
            Khi truy cập và sử dụng BuPhim, bạn đồng ý tuân thủ các điều khoản sử dụng này cùng các chính sách liên quan của hệ thống.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">2. Tài khoản người dùng</h2>
          <p>
            Người dùng có trách nhiệm bảo mật thông tin đăng nhập, mật khẩu và toàn bộ hoạt động phát sinh từ tài khoản của mình.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">3. Nội dung bình luận &amp; cộng đồng</h2>
          <p>
            Nghiêm cấm đăng tải nội dung spam, ngôn từ xúc phạm, vi phạm pháp luật hoặc tiết lộ nội dung phim mà không gắn cảnh báo Spoiler.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">4. Thay đổi điều khoản</h2>
          <p>
            BuPhim có thể cập nhật điều khoản này định kỳ để phù hợp với hoạt động vận hành và quy định hiện hành.
          </p>
        </section>
      </div>

      <Link href="/" className="inline-block text-sm font-semibold text-primary hover:underline">
        ← Quay lại trang chủ
      </Link>
    </div>
  );
}

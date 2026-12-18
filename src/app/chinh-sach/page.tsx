import type { Metadata } from 'next';
import Link from 'next/link';
import { Shield } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Chính Sách Bảo Mật | RoPhim',
  description: 'Thông tin về cách RoPhim thu thập, sử dụng và bảo vệ dữ liệu người dùng.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2 border-b border-surface-variant/30 pb-5">
        <div className="inline-flex items-center gap-2 text-secondary text-xs font-bold uppercase tracking-wider">
          <Shield className="w-4 h-4" />
          <span>Bảo mật dữ liệu</span>
        </div>
        <h1 className="text-3xl font-black text-on-surface">Chính Sách Bảo Mật</h1>
        <p className="text-sm text-outline">
          Cam kết tôn trọng và bảo vệ thông tin cá nhân của người dùng RoPhim.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-on-surface-variant leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">1. Thông tin chúng tôi lưu trữ</h2>
          <p>
            Khi bạn đăng ký tài khoản, hệ thống lưu trữ tên hiển thị, email, mật khẩu đã mã hóa, danh sách phim yêu thích, danh sách phát và lịch sử xem nhằm đồng bộ trải nghiệm giữa các thiết bị.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">2. Cookie và phiên đăng nhập</h2>
          <p>
            RoPhim sử dụng cookie bảo mật (`httpOnly`) và bộ nhớ trình duyệt để duy trì trạng thái đăng nhập, lưu vị trí phát video và tùy chọn tự chuyển tập.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">3. Không chia sẻ trái phép</h2>
          <p>
            Chúng tôi không bán hoặc chia sẻ thông tin cá nhân của người dùng cho bên thứ ba vì mục đích thương mại.
          </p>
        </section>
      </div>

      <Link href="/" className="inline-block text-sm font-semibold text-primary hover:underline">
        ← Quay lại trang chủ
      </Link>
    </div>
  );
}

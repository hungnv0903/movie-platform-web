import type { Metadata } from 'next';
import Link from 'next/link';
import { Scale, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Khiếu Nại Bản Quyền (DMCA) | BuPhim',
  description: 'Quy trình gửi yêu cầu xử lý bản quyền (DMCA) trên nền tảng BuPhim.',
};

export default function DmcaPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2 border-b border-surface-variant/30 pb-5">
        <div className="inline-flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
          <Scale className="w-4 h-4" />
          <span>Bản quyền &amp; DMCA</span>
        </div>
        <h1 className="text-3xl font-black text-on-surface">Khiếu Nại Bản Quyền (DMCA)</h1>
        <p className="text-sm text-outline">
          BuPhim tôn trọng quyền sở hữu trí tuệ và sẵn sàng phối hợp xử lý các yêu cầu hợp lệ.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-on-surface-variant leading-relaxed">
        <p>
          Nếu bạn là chủ sở hữu bản quyền hoặc đại diện hợp pháp và nhận thấy nội dung trên BuPhim vi phạm quyền sở hữu trí tuệ của mình, vui lòng gửi thông báo kèm theo:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Đường dẫn (URL) cụ thể của trang hoặc nội dung cần xem xét.</li>
          <li>Bằng chứng xác nhận quyền sở hữu hoặc giấy ủy quyền hợp pháp.</li>
          <li>Thông tin liên hệ (họ tên, tổ chức, email) để chúng tôi phản hồi.</li>
        </ul>

        <div className="p-4 rounded-xl bg-surface-container border border-surface-variant/30 flex items-center gap-3">
          <Mail className="w-5 h-5 text-secondary shrink-0" />
          <div>
            <p className="text-xs text-outline">Email tiếp nhận yêu cầu bản quyền:</p>
            <a href="mailto:support@buphim.vercel.app" className="text-sm font-bold text-primary hover:underline">
              support@buphim.vercel.app
            </a>
          </div>
        </div>
      </div>

      <Link href="/" className="inline-block text-sm font-semibold text-primary hover:underline">
        ← Quay lại trang chủ
      </Link>
    </div>
  );
}

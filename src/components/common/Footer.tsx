import React from 'react';
import Link from 'next/link';
import { Play, Shield, Mail, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-surface-container-lowest border-t border-surface-variant/40 mt-12 sm:mt-20 pt-10 sm:pt-14 pb-6 sm:pb-8">
      <div className="w-full px-4 sm:px-8 lg:px-10">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8 pb-8 sm:pb-12 border-b border-surface-variant/20">
          {/* Brand Column */}
          <div className="col-span-2 flex flex-col gap-3 sm:gap-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-container to-secondary flex items-center justify-center shadow-[0_0_20px_rgba(160,120,255,0.4)]">
                <Play className="w-5 h-5 text-[#0b0f10] fill-current" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold tracking-tight text-on-surface flex items-center gap-0.5">
                  Bu<span className="text-primary">Phim</span>
                </span>
                <span className="text-[10px] text-outline tracking-wider uppercase font-semibold">
                  Bú phim cả ngày
                </span>
              </div>
            </Link>
            <p className="text-sm text-outline leading-relaxed max-w-sm">
              Trải nghiệm xem phim trực tuyến chuẩn rạp 4K UHD với kho phim khổng lồ, cập nhật từng giờ với tốc độ cao, hoàn toàn miễn phí.
            </p>
            <div className="flex items-center gap-2 text-xs text-secondary font-medium">
              <Shield className="w-4 h-4" />
              <span>Đường truyền bảo mật • Không quảng cáo độc hại</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-bold text-on-surface uppercase tracking-wider">Phim Mới</h4>
            <div className="flex flex-col gap-2 text-sm text-outline">
              <Link href="/danh-sach/phim-le" className="hover:text-primary transition-colors">Phim Lẻ Mới</Link>
              <Link href="/danh-sach/phim-bo" className="hover:text-primary transition-colors">Phim Bộ Hot</Link>
              <Link href="/danh-sach/chieu-rap" className="hover:text-primary transition-colors">Phim Chiếu Rạp</Link>
              <Link href="/danh-sach/hoat-hinh" className="hover:text-primary transition-colors">Anime Vietsub</Link>
            </div>
          </div>

          {/* Categories */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-bold text-on-surface uppercase tracking-wider">Thể Loại</h4>
            <div className="flex flex-col gap-2 text-sm text-outline">
              <Link href="/the-loai/hanh-dong" className="hover:text-primary transition-colors">Hành Động</Link>
              <Link href="/the-loai/co-trang" className="hover:text-primary transition-colors">Cổ Trang</Link>
              <Link href="/the-loai/tinh-cam" className="hover:text-primary transition-colors">Tình Cảm</Link>
              <Link href="/the-loai/kinh-di" className="hover:text-primary transition-colors">Kinh Dị</Link>
              <Link href="/the-loai/khoa-hoc-vien-tuong" className="hover:text-primary transition-colors">Khoa Học Viễn Tưởng</Link>
            </div>
          </div>

          {/* Legal / Contact */}
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-bold text-on-surface uppercase tracking-wider">Quy Định</h4>
            <div className="flex flex-col gap-2 text-sm text-outline">
              <Link href="/dieu-khoan" className="hover:text-primary transition-colors">Điều Khoản Sử Dụng</Link>
              <Link href="/chinh-sach" className="hover:text-primary transition-colors">Chính Sách Bảo Mật</Link>
              <Link href="/khieu-nai-ban-quyen" className="hover:text-primary transition-colors">Bản Quyền (DMCA)</Link>
              <a href="mailto:support@buphim.vercel.app" className="hover:text-secondary transition-colors flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                <span>Liên Hệ Hỗ Trợ</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimer */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-outline/70">
          <p>© 2026 BuPhim. All rights reserved. Made with <Heart className="inline w-3 h-3 text-tertiary" /> for movie lovers.</p>
          <p className="text-center sm:text-right max-w-md">
            Trang web phục vụ mục đích giải trí, dữ liệu được tổng hợp tự động từ internet.
          </p>
        </div>
      </div>
    </footer>
  );
}

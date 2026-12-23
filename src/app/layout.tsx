import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Suspense } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import AuthModal from '@/components/auth/AuthModal';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BuPhim - Xem Phim Hay Chuẩn HD, 4K Vietsub | Bú Phim Cả Ngày',
  description: 'Trang web xem phim trực tuyến miễn phí tốc độ cao, cập nhật phim mới, phim chiếu rạp, phim bộ, anime vietsub chất lượng 4K chuẩn rạp.',
  keywords: ['xem phim', 'phim moi', 'phim hay', 'phim le', 'phim bo', 'anime', 'buphim'],
  authors: [{ name: 'BuPhim Team' }],
  openGraph: {
    title: 'BuPhim - Xem Phim Hay Chuẩn HD, 4K Vietsub',
    description: 'Kho phim khổng lồ cập nhật liên tục mỗi ngày, phát video mượt mà không quảng cáo gián đoạn.',
    type: 'website',
    locale: 'vi_VN',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${plusJakarta.variable} dark antialiased`}>
      <body className="bg-background text-on-surface min-h-screen flex flex-col font-sans selection:bg-primary-container selection:text-on-primary-container">
        <AuthProvider>
          <Suspense fallback={<div className="h-16 sm:h-20 w-full bg-surface-container-lowest" />}>
            <Header />
          </Suspense>
          <main className="flex-1 w-full">{children}</main>
          <Footer />
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  );
}

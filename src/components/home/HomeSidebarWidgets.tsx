import React from 'react';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { Sparkles, Flame, Eye, Compass, ChevronRight } from 'lucide-react';
import { Actor, Movie } from '@/lib/types';
import { getImageUrl } from '@/lib/api';

interface HomeSidebarWidgetsProps {
  actors?: Actor[];
  popularMovies?: Movie[];
}

export default function HomeSidebarWidgets({
  actors = [],
  popularMovies = [],
}: HomeSidebarWidgetsProps) {
  const displayActors = actors.slice(0, 5);
  const displayMovies = popularMovies.slice(0, 5);

  const quickLinks = [
    { label: 'Phim Chiếu Rạp', href: '/danh-sach/chieu-rap' },
    { label: 'Phim Lẻ Mới', href: '/danh-sach/phim-le' },
    { label: 'Phim Bộ Hot', href: '/danh-sach/phim-bo' },
    { label: 'Hoạt Hình / Anime', href: '/danh-sach/hoat-hinh' },
    { label: 'Phim Hàn Quốc', href: '/quoc-gia/han-quoc' },
    { label: 'Phim Âu Mỹ', href: '/quoc-gia/au-my' },
  ];

  return (
    <aside className="flex flex-col gap-6">
      {/* Widget 1: Diễn Viên Nổi Bật (Real backend data) */}
      <div className="flex flex-col gap-4 p-4 rounded-2xl bg-surface-container-low border border-surface-variant/20 shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-on-surface flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-primary" />
            Diễn Viên Nổi Bật
          </span>
          <Link
            href="/dien-vien"
            className="text-[11px] font-semibold text-primary hover:underline bg-surface-container px-2 py-0.5 rounded-full border border-surface-variant/30 transition-colors"
          >
            Xem tất cả
          </Link>
        </div>

        {displayActors.length > 0 ? (
          <div className="flex flex-col gap-2">
            {displayActors.map((actor) => {
              const initials = actor.name
                .split(' ')
                .map((p) => p[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
              return (
                <Link
                  key={actor._id}
                  href={`/dien-vien/${actor.slug || actor._id}`}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-surface-container transition-colors group gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-container-highest ring-2 ring-primary/30 shrink-0 group-hover:ring-primary transition-all flex items-center justify-center text-xs font-bold text-primary">
                      {actor.avatar ? (
                        <SmartImage
                          src={getImageUrl(actor.avatar)}
                          alt={actor.name}
                          width={40}
                          height={40}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        initials
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors truncate">
                        {actor.name}
                      </span>
                      <span className="text-[11px] text-outline truncate">
                        {actor.nationality || 'Diễn viên'}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-outline group-hover:text-primary shrink-0" />
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-outline py-2">
            Khám phá danh sách nghệ sĩ điện ảnh trong kho lưu trữ.
          </p>
        )}
      </div>

      {/* Widget 2: Xem Nhiều Nhất (Real backend data) */}
      {displayMovies.length > 0 && (
        <div className="flex flex-col gap-3.5 p-4 rounded-2xl bg-surface-container-low border border-surface-variant/20 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-secondary" />
              Xem Nhiều Nhất
            </span>
            <Link
              href="/danh-sach/phim-moi?sort=-view"
              className="text-[11px] font-semibold text-secondary hover:underline"
            >
              Xem thêm
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            {displayMovies.map((movie, idx) => (
              <Link
                key={movie._id || movie.slug}
                href={`/phim/${movie.slug}`}
                className="flex items-center gap-3 p-2 rounded-xl bg-surface-container/60 hover:bg-surface-container border border-surface-variant/20 hover:border-primary/30 transition-colors group"
              >
                <span className="w-6 text-center text-sm font-black text-primary/80 shrink-0">
                  {idx + 1}
                </span>
                <div className="w-10 h-14 rounded-lg overflow-hidden bg-surface-container-highest shrink-0">
                  <SmartImage
                    src={getImageUrl(movie.poster_url || movie.thumb_url)}
                    alt={movie.name}
                    width={40}
                    height={56}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-bold text-on-surface group-hover:text-primary truncate">
                    {movie.name}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-outline mt-0.5">
                    {movie.year && <span>{movie.year}</span>}
                    {typeof movie.view === 'number' && movie.view > 0 && (
                      <span className="flex items-center gap-0.5 text-secondary">
                        <Eye className="w-3 h-3" />
                        {movie.view.toLocaleString('vi-VN')}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Widget 3: Khám Phá Nhanh */}
      <div className="flex flex-col gap-3.5 p-4 rounded-2xl bg-gradient-to-br from-surface-container via-surface-container-low to-surface-container-lowest border border-surface-variant/20 shadow-md">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-tertiary" />
          <span className="text-sm font-bold text-on-surface">Khám Phá Nhanh</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {quickLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-surface-variant/30 hover:border-primary/40 text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors text-center truncate"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}

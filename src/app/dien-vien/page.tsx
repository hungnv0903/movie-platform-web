import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { Users, Search, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { getActors } from '@/lib/api';
import { Actor } from '@/lib/types';

interface ActorsPageProps {
  searchParams: Promise<{ page?: string; keyword?: string; country?: string }>;
}

export const metadata: Metadata = {
  title: 'Danh Sách Diễn Viên & Thần Tượng Điện Ảnh | BuPhim',
  description: 'Khám phá thông tin, tiểu sử và toàn bộ danh sách các bộ phim của các diễn viên, ngôi sao hàng đầu Hàn Quốc, Trung Quốc, Âu Mỹ, Thái Lan tại BuPhim.',
};

const POPULAR_NATIONALITIES = [
  { label: 'Tất cả', value: '' },
  { label: 'Hàn Quốc', value: 'Hàn Quốc' },
  { label: 'Trung Quốc', value: 'Trung Quốc' },
  { label: 'Âu Mỹ', value: 'Mỹ' },
  { label: 'Thái Lan', value: 'Thái Lan' },
  { label: 'Nhật Bản', value: 'Nhật Bản' },
];

export default async function ActorsPage({ searchParams }: ActorsPageProps) {
  const { page: pageStr, keyword, country } = await searchParams;
  const page = Number(pageStr) || 1;
  const searchKeyword = keyword || country || undefined;

  const res = await getActors({
    page,
    limit: 24,
    keyword: searchKeyword,
    is_public: true,
  }).catch(() => ({ items: [], total: 0, totalPages: 1 }));

  const actors: Actor[] = res.items || [];
  const total = res.total || 0;
  const totalPages = res.totalPages || Math.ceil(total / 24) || 1;

  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-5 sm:py-8 flex flex-col gap-5 sm:gap-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-4 sm:pb-6 border-b border-surface-variant/30">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs text-primary font-bold tracking-wider uppercase">
            <Sparkles className="w-4 h-4 text-primary shrink-0" />
            <span>Ngôi sao điện ảnh</span>
            <span>•</span>
            <span className="text-outline">Hơn {total > 0 ? total.toLocaleString() : '1,000+'} nghệ sĩ</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-4xl font-black text-on-surface tracking-tight">
              Diễn viên
            </h1>
            <span className="text-xs px-2.5 py-1 rounded-md bg-primary-container/20 text-primary font-bold border border-primary-container/30">
              Kho lưu trữ
            </span>
          </div>
        </div>

        {/* Search & Quick Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Nationality Fast Select */}
          <div className="flex items-center bg-surface-container p-1 rounded-xl border border-surface-variant/40 text-xs text-on-surface-variant font-medium overflow-x-auto no-scrollbar">
            {POPULAR_NATIONALITIES.map((nat) => {
              const isActive = (country || '') === nat.value;
              return (
                <Link
                  key={nat.label}
                  href={nat.value ? `/dien-vien?country=${encodeURIComponent(nat.value)}` : '/dien-vien'}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-primary-container text-[#0b0f10] font-bold shadow-sm'
                      : 'hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {nat.label}
                </Link>
              );
            })}
          </div>

          {/* Search Bar */}
          <form
            action="/dien-vien"
            method="GET"
            className="flex items-center h-10 px-3.5 rounded-xl bg-surface-container border border-surface-variant/40 focus-within:border-primary-container transition-colors"
          >
            <Search className="w-4 h-4 text-outline mr-2 shrink-0" />
            <input
              type="text"
              name="keyword"
              defaultValue={keyword || ''}
              placeholder="Tìm tên diễn viên..."
              className="bg-transparent border-none outline-none text-xs sm:text-sm text-on-surface placeholder:text-outline w-full sm:w-44"
            />
          </form>
        </div>
      </div>

      {/* Actors Grid */}
      {actors.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-5">
          {actors.map((actor) => {
            const actorHref = `/dien-vien/${actor.slug || actor._id}`;
            const initials = actor.name
              ? actor.name
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()
              : 'DV';

            return (
              <Link
                key={actor._id}
                href={actorHref}
                className="group relative block rounded-2xl overflow-hidden bg-surface-container border border-surface-variant/30 hover:border-primary/50 transition-all duration-300 shadow-md hover:shadow-xl hover:shadow-primary/10"
              >
                {/* Avatar frame (aspect 3:4) */}
                <div className="aspect-[3/4] w-full overflow-hidden bg-surface-container-highest relative">
                  {actor.avatar ? (
                    <SmartImage
                      src={actor.avatar}
                      alt={actor.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-surface-container to-surface-container-highest text-2xl font-black text-primary/60">
                      {initials}
                    </div>
                  )}

                  {/* Gradient vignette */}
                  <div className="absolute inset-x-0 bottom-0 p-3 pt-12 bg-gradient-to-t from-[#0b0f10] via-[#0b0f10]/80 to-transparent flex flex-col items-center text-center">
                    <h3 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                      {actor.name}
                    </h3>
                    <span className="text-[11px] text-outline font-medium line-clamp-1 mt-0.5">
                      {actor.nationality || 'Diễn viên'}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 text-outline flex flex-col items-center justify-center gap-3">
          <Users className="w-12 h-12 opacity-40 text-outline" />
          <p>Không tìm thấy diễn viên phù hợp.</p>
          {(keyword || country) && (
            <Link
              href="/dien-vien"
              className="px-4 py-2 rounded-xl bg-primary-container text-[#0b0f10] text-xs font-bold"
            >
              Xem tất cả diễn viên
            </Link>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          {page > 1 && (
            <Link
              href={`/dien-vien?page=${page - 1}${keyword ? `&keyword=${encodeURIComponent(keyword)}` : ''}${country ? `&country=${encodeURIComponent(country)}` : ''}`}
              className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-bold text-on-surface flex items-center gap-1 border border-surface-variant/40"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Trang trước</span>
            </Link>
          )}

          <span className="px-4 py-2 rounded-xl bg-primary-container/20 text-primary text-xs font-bold border border-primary-container/30">
            Trang {page} / {totalPages}
          </span>

          {page < totalPages && (
            <Link
              href={`/dien-vien?page=${page + 1}${keyword ? `&keyword=${encodeURIComponent(keyword)}` : ''}${country ? `&country=${encodeURIComponent(country)}` : ''}`}
              className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-bold text-on-surface flex items-center gap-1 border border-surface-variant/40"
            >
              <span>Trang sau</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

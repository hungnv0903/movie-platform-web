import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getMovies, getCategories, getCountries } from '@/lib/api';
import MovieCard from '@/components/common/MovieCard';
import FilterBar from '@/components/common/FilterBar';

interface ListPageProps {
  params: Promise<{ type: string }>;
  searchParams: Promise<{
    page?: string;
    year?: string;
    sort?: string;
    category?: string;
    country?: string;
  }>;
}

const TYPE_TITLES: Record<
  string,
  { title: string; subtitle: string; apiType?: string; chieurap?: boolean }
> = {
  'phim-le': {
    title: 'Phim Lẻ',
    subtitle: 'Tổng hợp phim lẻ điện ảnh đặc sắc',
    apiType: 'phim-le',
  },
  'phim-bo': {
    title: 'Phim Bộ',
    subtitle: 'Kho phim bộ dài tập chọn lọc',
    apiType: 'phim-bo',
  },
  'chieu-rap': {
    title: 'Phim Chiếu Rạp',
    subtitle: 'Phim rạp bom tấn mới nhất',
    chieurap: true,
  },
  'hoat-hinh': {
    title: 'Phim Hoạt Hình & Anime',
    subtitle: 'Phim hoạt hình và anime lồng tiếng, vietsub',
    apiType: 'hoat-hinh',
  },
  'phim-moi': {
    title: 'Phim Mới Cập Nhật',
    subtitle: 'Các bộ phim và tập phim vừa được tải lên hệ thống',
  },
};

function buildPageHref(
  basePath: string,
  page: number,
  params: { year?: string; sort?: string; category?: string; country?: string }
): string {
  const qs = new URLSearchParams();
  qs.set('page', String(page));
  if (params.category) qs.set('category', params.category);
  if (params.country) qs.set('country', params.country);
  if (params.year) qs.set('year', params.year);
  if (params.sort) qs.set('sort', params.sort);
  return `${basePath}?${qs.toString()}`;
}

export async function generateMetadata({ params }: ListPageProps): Promise<Metadata> {
  const { type } = await params;
  const info = TYPE_TITLES[type] || {
    title: 'Danh Sách Phim',
    subtitle: 'Khám phá kho phim đa dạng tại BuPhim',
  };
  return {
    title: `${info.title} - Xem Phim Online HD | BuPhim`,
    description: info.subtitle,
  };
}

export default async function ListPage({ params, searchParams }: ListPageProps) {
  const { type } = await params;
  const { page: pageStr, year: yearStr, sort, category, country } = await searchParams;

  const page = Number(pageStr) || 1;
  const year = yearStr ? Number(yearStr) : undefined;
  const activeSort = sort || '-year';
  const typeConfig = TYPE_TITLES[type];

  const [res, categories, countries] = await Promise.all([
    getMovies({
      page,
      limit: 24,
      type: typeConfig?.apiType,
      chieurap: typeConfig?.chieurap,
      category: category || undefined,
      country: country || undefined,
      year,
      sort: activeSort,
    }).catch(() => ({ items: [], total: 0, totalPages: 1 })),
    getCategories().catch(() => []),
    getCountries().catch(() => []),
  ]);

  const movies = res.items || [];
  const totalPages = res.totalPages || Math.ceil((res.total || 0) / 24) || 1;
  const currentTitle = typeConfig?.title || 'Danh Sách Phim';
  const currentSubtitle = typeConfig?.subtitle || 'Khám phá kho phim đa dạng tại BuPhim';
  const basePath = `/danh-sach/${type}`;
  const filterState = { year: yearStr, sort: activeSort, category, country };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-5 sm:py-8 flex flex-col gap-4 sm:gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-1 border-b border-surface-variant/30 pb-3 sm:pb-4">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-5 sm:h-6 rounded-full bg-primary-container shrink-0" />
          <h1 className="text-xl sm:text-3xl font-black text-on-surface">{currentTitle}</h1>
        </div>
        <p className="text-xs sm:text-sm text-outline ml-3.5">{currentSubtitle}</p>
      </div>

      {/* Filter Bar */}
      <FilterBar
        actionPath={basePath}
        categories={categories}
        countries={countries}
        selectedCategory={category}
        selectedCountry={country}
        selectedYear={yearStr}
        selectedSort={activeSort}
      />

      {/* Movies Grid */}
      {movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-3 sm:gap-5">
          {movies.map((movie) => (
            <MovieCard key={movie._id || movie.slug} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-outline">
          Chưa tìm thấy phim nào trong danh mục này.
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          {page > 1 && (
            <Link
              href={buildPageHref(basePath, page - 1, filterState)}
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
              href={buildPageHref(basePath, page + 1, filterState)}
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

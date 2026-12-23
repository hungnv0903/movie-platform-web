import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { getMovies, searchMovies, getCategories, getCountries } from '@/lib/api';
import MovieCard from '@/components/common/MovieCard';
import FilterBar from '@/components/common/FilterBar';

interface SearchPageProps {
  searchParams: Promise<{
    keyword?: string;
    q?: string;
    page?: string;
    category?: string;
    country?: string;
    year?: string;
    sort?: string;
  }>;
}

function buildPageHref(
  page: number,
  params: { keyword?: string; category?: string; country?: string; year?: string; sort?: string }
): string {
  const qs = new URLSearchParams();
  if (params.keyword) qs.set('keyword', params.keyword);
  if (params.category) qs.set('category', params.category);
  if (params.country) qs.set('country', params.country);
  if (params.year) qs.set('year', params.year);
  if (params.sort) qs.set('sort', params.sort);
  qs.set('page', String(page));
  return `/tim-kiem?${qs.toString()}`;
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { keyword, q } = await searchParams;
  const term = (keyword || q || '').trim();
  return {
    title: term ? `Kết quả tìm kiếm cho "${term}" | BuPhim` : 'Tìm kiếm phim - BuPhim',
    description: 'Tìm kiếm phim nhanh chóng theo tên phim, diễn viên tại BuPhim.',
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { keyword: rawKeyword, q, page: pageStr, category, country, year: yearStr, sort } = await searchParams;
  const keyword = (rawKeyword || q || '').trim();
  const page = Number(pageStr) || 1;
  const year = yearStr ? Number(yearStr) : undefined;
  const activeSort = sort || '-year';
  const hasFilters = Boolean(category || country || year || sort);

  const [res, categories, countries] = await Promise.all([
    keyword.trim() && !hasFilters
      ? searchMovies(keyword.trim(), page, 24).catch(() => ({ items: [], total: 0, totalPages: 1 }))
      : keyword.trim() || hasFilters
      ? getMovies({
          page,
          limit: 24,
          keyword: keyword.trim() || undefined,
          category: category || undefined,
          country: country || undefined,
          year,
          sort: activeSort,
        }).catch(() => ({ items: [], total: 0, totalPages: 1 }))
      : Promise.resolve({ items: [], total: 0, totalPages: 1 }),
    getCategories().catch(() => []),
    getCountries().catch(() => []),
  ]);

  const movies = res.items || [];
  const total = res.total || 0;
  const totalPages = res.totalPages || Math.ceil(total / 24) || 1;
  const filterState = { keyword, category, country, year: yearStr, sort: activeSort };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-5 sm:py-8 flex flex-col gap-4 sm:gap-6">
      {/* Search Header */}
      <div className="flex flex-col gap-1 border-b border-surface-variant/30 pb-3 sm:pb-4">
        <div className="flex items-start sm:items-center gap-2">
          <Search className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0 mt-1 sm:mt-0" />
          <h1 className="text-xl sm:text-3xl font-black text-on-surface leading-snug">
            Tìm kiếm:{' '}
            <span className="text-primary">{keyword ? `"${keyword}"` : 'Khám phá phim'}</span>
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-outline sm:ml-8">
          Tìm thấy <span className="text-secondary font-bold">{total}</span> kết quả phù hợp
        </p>
      </div>

      {/* Filter & Search Bar */}
      <FilterBar
        actionPath="/tim-kiem"
        categories={categories}
        countries={countries}
        selectedCategory={category}
        selectedCountry={country}
        selectedYear={yearStr}
        selectedSort={activeSort}
        keyword={keyword}
        showSearch
      />

      {/* Movies Grid */}
      {movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8 gap-3 sm:gap-5">
          {movies.map((movie) => (
            <MovieCard key={movie._id || movie.slug} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 flex flex-col items-center gap-3">
          <Search className="w-12 h-12 text-outline/40" />
          <p className="text-base font-semibold text-on-surface">
            {keyword || hasFilters
              ? 'Không tìm thấy bộ phim nào khớp với điều kiện tìm kiếm'
              : 'Vui lòng nhập từ khóa hoặc chọn bộ lọc để tìm kiếm'}
          </p>
          <p className="text-xs text-outline max-w-md">
            Gợi ý: Thử tìm bằng tên tiếng Anh, tên viết liền không dấu hoặc từ khóa ngắn gọn hơn.
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          {page > 1 && (
            <Link
              href={buildPageHref(page - 1, filterState)}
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
              href={buildPageHref(page + 1, filterState)}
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

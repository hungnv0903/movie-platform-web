import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Globe2, ChevronLeft, ChevronRight } from 'lucide-react';
import { getMovies, getCountries, getCategories } from '@/lib/api';
import MovieCard from '@/components/common/MovieCard';
import FilterBar from '@/components/common/FilterBar';

interface CountryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; category?: string; sort?: string; year?: string }>;
}

function buildPageHref(
  basePath: string,
  page: number,
  params: { category?: string; year?: string; sort?: string }
): string {
  const qs = new URLSearchParams();
  qs.set('page', String(page));
  if (params.category) qs.set('category', params.category);
  if (params.year) qs.set('year', params.year);
  if (params.sort) qs.set('sort', params.sort);
  return `${basePath}?${qs.toString()}`;
}

export async function generateMetadata({ params }: CountryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const countries = await getCountries().catch(() => []);
  const current = countries.find((c) => c.slug === slug);
  const countryName = current?.name || slug.replace(/-/g, ' ').toUpperCase();

  return {
    title: `Phim ${countryName} - Xem Phim Hay Tuyển Chọn | BuPhim`,
    description: `Tuyển chọn phim điện ảnh, phim bộ ${countryName} chất lượng cao Full HD, 4K Vietsub cập nhật liên tục tại BuPhim.`,
  };
}

export default async function CountryPage({ params, searchParams }: CountryPageProps) {
  const { slug } = await params;
  const { page: pageStr, category, sort, year: yearStr } = await searchParams;
  const page = Number(pageStr) || 1;
  const year = yearStr ? Number(yearStr) : undefined;
  const activeSort = sort || '-year';

  const [moviesRes, countries, categories] = await Promise.all([
    getMovies({
      page,
      limit: 24,
      country: slug,
      category: category || undefined,
      year,
      sort: activeSort,
    }).catch(() => ({ items: [], total: 0, totalPages: 1 })),
    getCountries().catch(() => []),
    getCategories().catch(() => []),
  ]);

  const currentCountry = countries.find((c) => c.slug === slug);
  const countryTitle = currentCountry?.name || slug.replace(/-/g, ' ').toUpperCase();
  const movies = moviesRes.items || [];
  const totalPages = moviesRes.totalPages || Math.ceil((moviesRes.total || 0) / 24) || 1;
  const basePath = `/quoc-gia/${slug}`;
  const filterState = { category, year: yearStr, sort: activeSort };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-5 sm:py-8 flex flex-col gap-4 sm:gap-6">
      {/* Country Header */}
      <div className="flex flex-col gap-1 border-b border-surface-variant/30 pb-3 sm:pb-4">
        <div className="flex items-center gap-2">
          <Globe2 className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
          <h1 className="text-xl sm:text-3xl font-black text-on-surface">Phim {countryTitle}</h1>
        </div>
        <p className="text-xs sm:text-sm text-outline sm:ml-8">
          Tuyển chọn các bộ phim {countryTitle} đặc sắc và mới nhất
        </p>
      </div>

      {/* Filter Bar */}
      <FilterBar
        actionPath={basePath}
        categories={categories}
        selectedCategory={category}
        selectedYear={yearStr}
        selectedSort={activeSort}
        hideCountry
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
          Chưa tìm thấy phim nào thuộc quốc gia này.
        </div>
      )}

      {/* Pagination */}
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

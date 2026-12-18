import React from 'react';
import { getMovies, getCategories, getActors } from '@/lib/api';
import HeroBanner from '@/components/home/HeroBanner';
import CategoryPills from '@/components/home/CategoryPills';
import WidescreenMovieRow from '@/components/home/WidescreenMovieRow';
import VerticalMovieGrid from '@/components/home/VerticalMovieGrid';
import Top10Trending from '@/components/home/Top10Trending';
import HomeSidebarWidgets from '@/components/home/HomeSidebarWidgets';

export default async function HomePage() {
  const [
    recentRes,
    popularRes,
    koreaRes,
    seriesRes,
    singleRes,
    animeRes,
    categories,
    actorsRes,
  ] = await Promise.all([
    getMovies({ page: 1, limit: 12, sort: '-year' }).catch(() => ({ items: [] })),
    getMovies({ page: 1, limit: 6, sort: '-view' }).catch(() => ({ items: [] })),
    getMovies({ page: 1, limit: 6, country: 'han-quoc', sort: '-year' }).catch(() => ({ items: [] })),
    getMovies({ page: 1, limit: 12, type: 'series', sort: '-year' }).catch(() => ({ items: [] })),
    getMovies({ page: 1, limit: 12, type: 'single', sort: '-year' }).catch(() => ({ items: [] })),
    getMovies({ page: 1, limit: 12, type: 'hoathinh', sort: '-year' }).catch(() => ({ items: [] })),
    getCategories().catch(() => []),
    getActors({ page: 1, limit: 6, is_public: true }).catch(() => ({ items: [] })),
  ]);

  const heroCandidates = [
    ...(singleRes.items || []).slice(0, 3),
    ...(popularRes.items || []).slice(0, 3),
    ...(recentRes.items || []).slice(0, 4),
  ];
  const heroSeen = new Set<string>();
  const heroMovies = heroCandidates.filter((item) => {
    const key = item._id || item.slug;
    if (!key || heroSeen.has(key)) return false;
    heroSeen.add(key);
    return true;
  }).slice(0, 6);
  const hasHero = heroMovies.length > 0;

  const koreanMovies =
    koreaRes.items && koreaRes.items.length >= 3
      ? koreaRes.items
      : recentRes.items?.slice(0, 3) || [];

  const singleMovies = singleRes.items || [];
  const seriesMovies = seriesRes.items || [];
  const animeMovies = animeRes.items || [];
  const popularMovies =
    popularRes.items && popularRes.items.length > 0
      ? popularRes.items
      : recentRes.items?.slice(0, 5) || [];
  const featuredActors = actorsRes.items || [];

  return (
    <div className="w-full flex flex-col pb-20">
      {/* Hero Slider Section */}
      <HeroBanner movies={heroMovies} />

      {/* Quick Category Filter Pills */}
      <div className={hasHero ? '' : 'pt-24'}>
        <CategoryPills categories={categories} />
      </div>

      {/* Main Grid & Side Widget Section */}
      <div className="w-full px-4 sm:px-8 lg:px-10 pt-8 pb-10 grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-9 flex flex-col gap-10">
          <WidescreenMovieRow
            title="Phim Hàn Quốc Mới Cập Nhật"
            viewAllHref="/quoc-gia/han-quoc"
            movies={koreanMovies}
          />

          <VerticalMovieGrid
            title="Phim Lẻ Chiếu Rạp Mới Nhất"
            viewAllHref="/danh-sach/phim-le"
            viewAllLabel="Tất cả phim lẻ"
            accentColor="secondary"
            movies={singleMovies}
            limit={10}
          />
        </div>

        <div className="xl:col-span-3">
          <HomeSidebarWidgets actors={featuredActors} popularMovies={popularMovies} />
        </div>
      </div>

      {/* Full-Width Sections: Top 10 Trending & Below */}
      <div className="w-full px-4 sm:px-8 lg:px-10 flex flex-col gap-10">
        <Top10Trending seriesMovies={seriesMovies} singleMovies={singleMovies} />

        <VerticalMovieGrid
          title="Kho Tàng Anime Hot Nhất"
          viewAllHref="/danh-sach/hoat-hinh"
          viewAllLabel="Tất cả Anime"
          accentColor="tertiary"
          movies={animeMovies}
          limit={12}
          columnsClassName="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        />

        <VerticalMovieGrid
          title="Phim Bộ Đặc Sắc & Mới Nhất"
          viewAllHref="/danh-sach/phim-bo"
          viewAllLabel="Tất cả phim bộ"
          accentColor="primary"
          movies={seriesMovies}
          limit={12}
          columnsClassName="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        />
      </div>
    </div>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { notFound } from 'next/navigation';
import {
  Star,
  Clock,
  Users,
  Calendar,
  Images,
  Globe2,
} from 'lucide-react';
import { getMovieBySlug, getMovies, getImageUrl, getMovieRatingApi } from '@/lib/api';
import { getMovieBadgeInfo, isSingleMovieType } from '@/lib/movie-utils';
import { sanitizeHtml } from '@/lib/sanitize';
import { Actor, Category, Country, ServerEpisode, EpisodeData } from '@/lib/types';
import MovieSlider from '@/components/common/MovieSlider';
import MovieDetailActions from '@/components/movie/MovieDetailActions';
import DiscussionComments from '@/components/movie/DiscussionComments';

interface MovieDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: MovieDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const movie = await getMovieBySlug(slug);
    if (!movie) return { title: 'Không tìm thấy phim - BuPhim' };

    const title = `${movie.name} (${movie.origin_name || ''}) - Xem Phim HD | BuPhim`;
    const description = movie.content
      ? movie.content.replace(/<[^>]+>/g, '').slice(0, 160)
      : `Xem phim ${movie.name} chất lượng cao Full HD, 4K Vietsub miễn phí tại BuPhim.`;
    const posterUrl = getImageUrl(movie.poster_url || movie.thumb_url);

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: [{ url: posterUrl }],
        type: 'video.movie',
      },
    };
  } catch {
    return { title: 'Chi tiết phim - BuPhim' };
  }
}

export default async function MovieDetailPage({ params }: MovieDetailPageProps) {
  const { slug } = await params;

  let movie;
  try {
    movie = await getMovieBySlug(slug);
  } catch {
    notFound();
  }

  if (!movie) notFound();

  const firstCatSlug =
    Array.isArray(movie.category) && movie.category.length > 0
      ? typeof movie.category[0] === 'object'
        ? (movie.category[0] as Category).slug
        : undefined
      : undefined;

  const [relatedRes, ratingSummary] = await Promise.all([
    getMovies({
      page: 1,
      limit: 10,
      category: firstCatSlug,
    }).catch(() => ({ items: [] })),
    getMovieRatingApi(movie._id || movie.slug),
  ]);

  const relatedMovies = (relatedRes.items || []).filter((m) => m.slug !== movie.slug);

  const backdropUrl = getImageUrl(movie.backdrop_url || movie.thumb_url || movie.poster_url);
  const posterUrl = getImageUrl(movie.poster_url || movie.thumb_url);
  const badgeInfo = getMovieBadgeInfo(movie);

  const servers: ServerEpisode[] = movie.episodes || [];
  const primaryServer = servers[0];
  const firstEpisode: EpisodeData | undefined = primaryServer?.server_data?.[0];

  const maxEpisodes = Math.max(0, ...servers.map((s) => s.server_data?.length || 0));
  const isSingleOrCinema = maxEpisodes <= 1;

  const safeSynopsis = sanitizeHtml(movie.content || movie.description || 'Nội dung đang được cập nhật.');
  const galleries = Array.isArray(movie.galleries) ? movie.galleries.filter(Boolean) : [];
  const hasRealRating = ratingSummary && ratingSummary.totalRatings > 0;

  return (
    <div className="w-full flex flex-col pb-6 sm:pb-8">
      {/* Cinematic Ambient Backdrop */}
      <div className="relative w-full h-[380px] sm:h-[580px] lg:h-[760px] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ backgroundImage: `url('${backdropUrl}')` }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,transparent_30%,rgba(16,20,21,0.55)_65%,rgba(16,20,21,0.95)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(16,20,21,1)_0%,rgba(16,20,21,0.4)_15%,transparent_35%)]" />
      </div>

      {/* Main Content Container */}
      <div className="w-full px-4 sm:px-8 lg:px-10 -mt-32 sm:-mt-44 lg:-mt-60 relative z-10">
        {/* 2-Column Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left Column: Poster + Metadata + Integrated Actions */}
          <div className="lg:col-span-8 flex flex-col gap-6 lg:gap-8">
            <div className="flex flex-col gap-5 sm:gap-6 glass-panel p-4 sm:p-6 lg:p-7 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
              <div className="flex flex-col sm:flex-row gap-5 sm:gap-6">
                {/* Poster */}
                <div className="w-36 sm:w-52 lg:w-56 shrink-0 mx-auto sm:mx-0">
                  <div className="w-full aspect-[2/3] rounded-xl overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.8)] border border-surface-variant/40 bg-surface-container-highest relative">
                    <SmartImage
                      src={posterUrl}
                      alt={movie.name}
                      fill
                      sizes="(max-width: 640px) 192px, 224px"
                      className="object-cover"
                    />
                    <span
                      className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                        badgeInfo.isCam
                          ? 'bg-amber-400 text-black shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                          : 'bg-amber-500 text-[#0b0f10]'
                      }`}
                    >
                      {badgeInfo.quality}
                    </span>
                    <span className="absolute bottom-2 left-2 right-2 px-2 py-1 rounded bg-surface-container-highest/90 text-center text-xs font-bold text-primary-fixed">
                      {isSingleMovieType(movie.type)
                        ? badgeInfo.isCam
                          ? 'Bản CAM'
                          : 'Bản Chuẩn'
                        : badgeInfo.text}
                    </span>
                  </div>
                </div>

                {/* Movie Metadata Details */}
                <div className="flex flex-col gap-3 flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3">
                    <div className="min-w-0 flex-1">
                      <h1 className="text-xl sm:text-3xl font-black text-on-surface leading-tight">{movie.name}</h1>
                      {movie.origin_name && (
                        <h2 className="text-sm sm:text-base text-primary font-medium mt-1">
                          {movie.origin_name} {movie.year ? `(${movie.year})` : ''}
                        </h2>
                      )}
                    </div>

                    {/* Rating Badge */}
                    <div className="shrink-0 self-start sm:self-auto text-xs sm:text-sm">
                      {hasRealRating ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-surface-container-lowest/90 font-bold text-amber-400 border border-amber-400/20 shadow-sm">
                          <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-amber-400" />
                          <span>{ratingSummary.avgRating}</span>
                          <span className="text-outline text-[11px] sm:text-xs font-normal">
                            /10 ({ratingSummary.totalRatings})
                          </span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-surface-container-lowest/90 text-outline text-[11px] sm:text-xs font-semibold border border-surface-variant/30">
                          <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-500" />
                          <span>Chưa có đánh giá</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-outline pt-1">
                    {movie.year && (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container">
                        <Calendar className="w-3.5 h-3.5 text-secondary" />
                        {movie.year}
                      </span>
                    )}
                    {movie.time && /\d/.test(movie.time) && (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container">
                        <Clock className="w-3.5 h-3.5 text-tertiary" />
                        {movie.time}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-lg bg-surface-container text-primary font-semibold">
                      {movie.lang || 'Vietsub'}
                    </span>
                  </div>

                  {/* Categories */}
                  {Array.isArray(movie.category) && movie.category.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {movie.category.map((cat: Category | string) => {
                        const name = typeof cat === 'object' ? cat.name : cat;
                        const cSlug = typeof cat === 'object' ? cat.slug : cat;
                        return (
                          <Link
                            key={cSlug}
                            href={`/the-loai/${cSlug}`}
                            className="px-2.5 py-1 rounded-md bg-surface-container hover:bg-surface-container-high text-xs text-on-surface-variant hover:text-primary transition-colors border border-surface-variant/30"
                          >
                            {name}
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {/* Director & Country */}
                  {((movie.director && movie.director.length > 0) ||
                    (Array.isArray(movie.country) && movie.country.length > 0)) && (
                    <div className="flex flex-col gap-1.5 text-xs text-outline pt-1">
                      {Array.isArray(movie.country) && movie.country.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-on-surface inline-flex items-center gap-1">
                            <Globe2 className="w-3.5 h-3.5 text-secondary" />
                            Quốc gia:
                          </span>
                          {movie.country.map((cnt: Country | string, idx: number) => {
                            const cName = typeof cnt === 'object' ? cnt.name : cnt;
                            const cSlug = typeof cnt === 'object' ? cnt.slug : '';
                            return (
                              <React.Fragment key={cSlug || cName}>
                                {idx > 0 && <span className="text-outline/60">,</span>}
                                {cSlug ? (
                                  <Link
                                    href={`/quoc-gia/${cSlug}`}
                                    className="text-secondary hover:text-primary hover:underline font-medium transition-colors"
                                  >
                                    {cName}
                                  </Link>
                                ) : (
                                  <span>{cName}</span>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      )}
                      {movie.director && movie.director.length > 0 && (
                        <div>
                          <span className="font-bold text-on-surface">Đạo diễn: </span>
                          {movie.director.join(', ')}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sanitized Movie Synopsis */}
                  <div className="pt-2.5 flex flex-col gap-1.5 border-t border-surface-variant/30 mt-1">
                    <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                      <span className="w-1 h-3.5 rounded-full bg-primary inline-block" />
                      Nội dung phim
                    </span>
                    <div
                      className="text-xs sm:text-sm text-on-surface-variant leading-relaxed space-y-2"
                      dangerouslySetInnerHTML={{ __html: safeSynopsis }}
                    />
                  </div>
                </div>
              </div>

              {/* Integrated Action Bar */}
              <div className="pt-5 border-t border-surface-variant/30">
                <MovieDetailActions movie={movie} firstEpisodeSlug={firstEpisode?.slug} />
              </div>
            </div>

            {/* Gallery Section */}
            {galleries.length > 0 && (
              <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
                <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                  <Images className="w-5 h-5 text-primary" />
                  Hình ảnh trong phim
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {galleries.map((img, idx) => (
                    <a
                      key={`${img}-${idx}`}
                      href={getImageUrl(img)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative aspect-video rounded-xl overflow-hidden bg-surface-container-highest border border-surface-variant/30 hover:border-primary/50 transition-all group"
                    >
                      <SmartImage
                        src={getImageUrl(img)}
                        alt={`${movie.name} - Ảnh ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 33vw"
                        loading="lazy"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Episode List Selector (shown whenever there are multiple episodes) */}
            {!isSingleOrCinema && servers.length > 0 && (
              <div className="glass-panel p-4 sm:p-6 rounded-2xl flex flex-col gap-4">
                <h3 className="text-base sm:text-lg font-bold text-on-surface flex items-center gap-2">
                  <span className="w-1 h-5 rounded-full bg-secondary" />
                  Danh sách tập phim
                </h3>

                {servers.map((server, sIdx) => (
                  <div key={server.server_name || sIdx} className="flex flex-col gap-2.5">
                    <div className="text-xs font-bold text-secondary uppercase tracking-wider">
                      {server.server_name || `Server ${sIdx + 1}`}
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                      {server.server_data?.map((ep) => (
                        <Link
                          key={ep.slug}
                          href={`/xem-phim/${movie.slug}/${ep.slug}${sIdx > 0 ? `?server=${sIdx}` : ''}`}
                          className="px-2 py-2 rounded-xl bg-surface-container hover:bg-primary-container hover:text-[#0b0f10] text-center text-xs font-bold text-on-surface transition-all border border-surface-variant/40 hover:scale-105"
                        >
                          {ep.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Discussion & Community Comments */}
            <DiscussionComments movieSlug={movie.slug} movieId={movie._id} movieName={movie.name} />
          </div>

          {/* Right Column: Cast & Quick Info */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {((movie.actor_refs && movie.actor_refs.length > 0) ||
              (movie.actor && movie.actor.length > 0)) && (
              <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    Dàn diễn viên
                  </h3>
                  <Link href="/dien-vien" className="text-xs text-primary hover:underline font-semibold">
                    Xem tất cả
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {movie.actor_refs && movie.actor_refs.length > 0
                    ? movie.actor_refs.slice(0, 10).map((actorItem: Actor | string) => {
                        const actorObj = typeof actorItem === 'object' ? actorItem : null;
                        const actorName = actorObj?.name || String(actorItem);
                        const actorSlug = actorObj?.slug || actorObj?._id;
                        const actorAvatar = actorObj?.avatar;

                        return (
                          <Link
                            key={actorSlug || actorName}
                            href={
                              actorSlug
                                ? `/dien-vien/${actorSlug}`
                                : `/dien-vien?keyword=${encodeURIComponent(actorName)}`
                            }
                            className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-container/60 hover:bg-surface-container border border-surface-variant/30 hover:border-primary/40 transition-all duration-200 group"
                          >
                            <div className="w-10 h-10 rounded-xl overflow-hidden bg-surface-container-highest shrink-0 border border-primary/20 shadow-sm group-hover:scale-105 transition-transform">
                              {actorAvatar ? (
                                <SmartImage
                                  src={actorAvatar}
                                  alt={actorName}
                                  width={40}
                                  height={40}
                                  className="w-full h-full object-cover object-top"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center font-bold text-xs text-primary">
                                  {actorName.charAt(0).toUpperCase()}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-xs font-semibold text-on-surface group-hover:text-primary transition-colors truncate">
                                {actorName}
                              </span>
                              <span className="text-[10px] text-outline">
                                {actorObj?.nationality || 'Diễn viên'}
                              </span>
                            </div>
                          </Link>
                        );
                      })
                    : (movie.actor || [])
                        .filter((a) => a && a.trim() && a !== 'Đang cập nhật')
                        .slice(0, 10)
                        .map((actorName) => (
                          <Link
                            key={actorName}
                            href={`/dien-vien?keyword=${encodeURIComponent(actorName)}`}
                            className="flex items-center gap-2.5 p-2 rounded-xl bg-surface-container/60 hover:bg-surface-container border border-surface-variant/30 hover:border-primary/40 transition-all duration-200 group"
                          >
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-container/25 via-surface-container-highest to-secondary/25 flex items-center justify-center text-xs font-bold text-primary shrink-0 border border-primary/20 shadow-sm group-hover:scale-105 transition-transform">
                              {actorName.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-xs font-semibold text-on-surface group-hover:text-primary transition-colors truncate">
                                {actorName}
                              </span>
                              <span className="text-[10px] text-outline">Diễn viên</span>
                            </div>
                          </Link>
                        ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Movies */}
        {relatedMovies.length > 0 && (
          <div className="mt-12">
            <MovieSlider
              title="Phim Cùng Thể Loại"
              subtitle="Có thể bạn cũng muốn xem những bộ phim này"
              movies={relatedMovies}
            />
          </div>
        )}
      </div>
    </div>
  );
}

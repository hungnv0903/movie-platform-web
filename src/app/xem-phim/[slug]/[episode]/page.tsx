import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Server, ListVideo, CheckCircle2 } from 'lucide-react';
import { getMovieBySlug } from '@/lib/api';
import { ServerEpisode, EpisodeData } from '@/lib/types';
import WatchExperienceClient from '@/components/player/WatchExperienceClient';
import DiscussionComments from '@/components/movie/DiscussionComments';

interface WatchPageProps {
  params: Promise<{ slug: string; episode: string }>;
  searchParams: Promise<{ server?: string }>;
}

export async function generateMetadata({ params }: WatchPageProps): Promise<Metadata> {
  const { slug, episode } = await params;
  try {
    const movie = await getMovieBySlug(slug);
    if (!movie) return { title: 'Xem phim - BuPhim' };
    const servers: ServerEpisode[] = movie.episodes || [];
    const maxEpisodes = Math.max(0, ...servers.map((s) => s.server_data?.length || 0));
    const isSingle = maxEpisodes <= 1;
    const cleanName = movie.name
      .replace(/\s*[-–—:]\s*(tập\s*)?full\b/gi, '')
      .replace(/\s*\((tập\s*)?full\)\s*/gi, '')
      .replace(/\s*\[(tập\s*)?full\]\s*/gi, '')
      .trim();
    return {
      title: isSingle
        ? `Xem phim ${cleanName} - ${movie.quality || 'HD'} | BuPhim`
        : `Xem phim ${cleanName} - ${episode.toUpperCase()} | BuPhim`,
      description: isSingle
        ? `Đang phát ${cleanName}. Xem phim trực tuyến tốc độ cao tại BuPhim.`
        : `Đang phát ${cleanName} tập ${episode}. Xem phim trực tuyến tốc độ cao tại BuPhim.`,
    };
  } catch {
    return { title: 'Xem phim - BuPhim' };
  }
}

export default async function WatchPage({ params, searchParams }: WatchPageProps) {
  const { slug, episode: episodeSlug } = await params;
  const { server: serverParam } = await searchParams;

  let movie;
  try {
    movie = await getMovieBySlug(slug);
  } catch {
    notFound();
  }

  if (!movie) notFound();

  const servers: ServerEpisode[] = movie.episodes || [];
  if (servers.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-white mb-2">Phim hiện chưa có link xem</h1>
        <p className="text-outline mb-6">Vui lòng quay lại sau hoặc chọn phim khác.</p>
        <Link
          href={`/phim/${movie.slug}`}
          className="px-5 py-2.5 rounded-xl bg-primary-container text-[#0b0f10] font-bold"
        >
          Quay lại trang phim
        </Link>
      </div>
    );
  }

  const parsedServerIdx = serverParam ? Number(serverParam) : 0;
  const activeServerIdx =
    Number.isInteger(parsedServerIdx) && parsedServerIdx >= 0 && parsedServerIdx < servers.length
      ? parsedServerIdx
      : 0;
  const currentServer = servers[activeServerIdx] || servers[0];

  const episodeList: EpisodeData[] = currentServer.server_data || [];
  const currentEpisode = episodeList.find((ep) => ep.slug === episodeSlug) || episodeList[0];

  const maxEpisodes = Math.max(0, ...servers.map((s) => s.server_data?.length || 0));
  const isSingleOrCinema = maxEpisodes <= 1;

  const cleanMovieName = movie.name
    .replace(/\s*[-–—:]\s*(tập\s*)?full\b/gi, '')
    .replace(/\s*\((tập\s*)?full\)\s*/gi, '')
    .replace(/\s*\[(tập\s*)?full\]\s*/gi, '')
    .trim();

  const currentEpIndex = episodeList.findIndex((ep) => ep.slug === currentEpisode?.slug);
  const nextEpisode =
    !isSingleOrCinema && currentEpIndex >= 0 && currentEpIndex < episodeList.length - 1
      ? episodeList[currentEpIndex + 1]
      : null;

  const nextEpisodeHref = nextEpisode
    ? `/xem-phim/${movie.slug}/${nextEpisode.slug}${activeServerIdx > 0 ? `?server=${activeServerIdx}` : ''}`
    : null;

  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 pt-4 pb-20 flex flex-col gap-6">
      {/* Top Breadcrumb & Status */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 pt-1 sm:pt-2">
        <Link
          href={`/phim/${movie.slug}`}
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-on-surface hover:text-primary transition-colors group min-w-0 max-w-full"
        >
          <ArrowLeft className="w-4 h-4 shrink-0 transition-transform group-hover:-translate-x-1" />
          <span className="truncate">
            Quay lại <span className="font-bold text-primary">{cleanMovieName}</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-surface-container-high text-secondary text-xs font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-secondary" />
            {movie.quality || 'HD'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-surface-container-high text-primary text-xs font-semibold">
            {movie.lang || 'Vietsub'}
          </span>
        </div>
      </div>

      {/* Main Video Player + Watch Controls Bar (autoNext, cinemaMode, server tracking, view count) */}
      <WatchExperienceClient
        movieId={movie._id}
        url={currentEpisode?.link_m3u8}
        embedUrl={currentEpisode?.link_embed}
        movieSlug={movie.slug}
        episodeSlug={currentEpisode?.slug || episodeSlug}
        movieName={cleanMovieName}
        originName={movie.origin_name}
        posterUrl={movie.poster_url || movie.thumb_url}
        episodeName={isSingleOrCinema ? '' : currentEpisode?.name || 'Tập 1'}
        serverName={currentServer.server_name || `Server ${activeServerIdx + 1}`}
        nextEpisodeHref={nextEpisodeHref}
      />

      {/* Movie Title & Server Controls */}
      <div className="glass-panel p-4 sm:p-5 rounded-2xl flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-col min-w-0">
            <h1 className="text-lg sm:text-2xl font-black text-on-surface leading-snug">
              {isSingleOrCinema ? (
                cleanMovieName
              ) : (
                <>
                  {cleanMovieName} -{' '}
                  <span className="text-primary">{currentEpisode?.name || 'Tập 1'}</span>
                </>
              )}
            </h1>
            <p className="text-xs text-outline mt-0.5">
              {movie.origin_name} • Đang phát tại {currentServer.server_name || 'Server #1'}
            </p>
          </div>

          {nextEpisode && nextEpisodeHref && (
            <Link
              href={nextEpisodeHref}
              className="px-4 py-2 rounded-xl bg-surface-container-highest hover:bg-primary-container hover:text-[#0b0f10] text-xs font-bold text-on-surface transition-all flex items-center gap-2"
            >
              <span>Tập tiếp theo: {nextEpisode.name}</span>
              <CheckCircle2 className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Server Switcher */}
        {servers.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-surface-variant/30">
            <span className="text-xs font-bold text-outline uppercase tracking-wider flex items-center gap-1.5 mr-2">
              <Server className="w-3.5 h-3.5" />
              Đổi nguồn phát:
            </span>
            {servers.map((srv, sIdx) => {
              const isCurrentServer = sIdx === activeServerIdx;
              return (
                <Link
                  key={srv.server_name || sIdx}
                  href={`/xem-phim/${movie.slug}/${episodeSlug}?server=${sIdx}`}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    isCurrentServer
                      ? 'bg-primary text-[#0b0f10] shadow-[0_0_12px_rgba(208,188,255,0.4)]'
                      : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant'
                  }`}
                >
                  {srv.server_name || `Server ${sIdx + 1}`}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Episode Grid Selection */}
      {!isSingleOrCinema && (
        <div className="glass-panel p-4 sm:p-6 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-on-surface flex items-center gap-2">
              <ListVideo className="w-4 h-4 text-secondary" />
              Danh Sách Tập Phim
            </h2>
            <span className="text-xs text-outline">Tổng cộng: {episodeList.length} tập</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5">
            {episodeList.map((ep) => {
              const isPlaying = ep.slug === currentEpisode?.slug;
              return (
                <Link
                  key={ep.slug}
                  href={`/xem-phim/${movie.slug}/${ep.slug}${activeServerIdx > 0 ? `?server=${activeServerIdx}` : ''}`}
                  className={`py-2 px-1 rounded-xl text-center text-xs font-bold transition-all border ${
                    isPlaying
                      ? 'bg-gradient-to-r from-primary-container to-secondary text-[#0b0f10] border-transparent shadow-[0_0_14px_rgba(160,120,255,0.5)] scale-105'
                      : 'bg-surface-container hover:bg-surface-container-high text-on-surface border-surface-variant/30 hover:border-primary-container/40'
                  }`}
                >
                  {ep.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Discussion & Comments Section */}
      <DiscussionComments movieSlug={movie.slug} movieId={movie._id} movieName={cleanMovieName} />
    </div>
  );
}

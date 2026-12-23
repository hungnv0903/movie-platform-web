'use client';

import React from 'react';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { ChevronRight } from 'lucide-react';
import { Movie } from '@/lib/types';
import { getImageUrl } from '@/lib/api';
import { getMovieBadgeInfo, isSingleMovieType, isAnimeMovieType } from '@/lib/movie-utils';

interface VerticalMovieGridProps {
  title: string;
  viewAllHref: string;
  viewAllLabel?: string;
  accentColor?: 'primary' | 'secondary' | 'tertiary';
  topRightBadgeText?: string;
  movies: Movie[];
  limit?: number;
  columnsClassName?: string;
}

export default function VerticalMovieGrid({
  title,
  viewAllHref,
  viewAllLabel = 'Xem tất cả',
  accentColor = 'secondary',
  topRightBadgeText,
  movies,
  limit = 10,
  columnsClassName = 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5',
}: VerticalMovieGridProps) {
  if (!movies || movies.length === 0) return null;

  const displayMovies = movies.slice(0, limit);

  const barColor =
    accentColor === 'secondary'
      ? 'bg-secondary shadow-[0_0_8px_rgba(76,215,246,0.8)]'
      : accentColor === 'tertiary'
      ? 'bg-tertiary shadow-[0_0_8px_rgba(255,176,205,0.8)]'
      : 'bg-primary shadow-[0_0_8px_rgba(208,188,255,0.8)]';

  return (
    <section className="flex flex-col gap-4">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className={`w-1 sm:w-1.5 h-5 sm:h-6 rounded-full shrink-0 ${barColor}`} />
          <h2 className="text-base sm:text-xl lg:text-2xl font-black text-on-surface tracking-tight leading-snug">
            {title}
          </h2>
        </div>
        <Link
          href={viewAllHref}
          className="text-[11px] sm:text-xs font-semibold text-outline hover:text-primary flex items-center gap-0.5 sm:gap-1 transition-colors group shrink-0 whitespace-nowrap"
        >
          <span>{viewAllLabel}</span>
          <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* 2:3 Vertical Movie Posters Grid */}
      <div className={`grid ${columnsClassName} gap-3 sm:gap-4`}>
        {displayMovies.map((movie) => {
          const posterUrl = getImageUrl(movie.poster_url || movie.thumb_url);
          const badgeInfo = getMovieBadgeInfo(movie);
          const isSingle = isSingleMovieType(movie.type);
          const isAnime = isAnimeMovieType(movie.type);
          const subtitle = movie.origin_name
            ? movie.year
              ? `${movie.origin_name} • ${movie.year}`
              : movie.origin_name
            : movie.year
            ? `${movie.year}`
            : '';

          let topBadgeText = '';
          let isTopBadgeCam = false;

          if (isSingle) {
            if (badgeInfo.isCam) {
              topBadgeText = 'CAM';
              isTopBadgeCam = true;
            } else {
              topBadgeText = badgeInfo.quality;
            }
          } else if (isAnime) {
            topBadgeText = 'Anime';
          } else if (topRightBadgeText) {
            topBadgeText = topRightBadgeText;
          }

          const bottomTag = isSingle
            ? badgeInfo.isCam
              ? 'Bản CAM'
              : badgeInfo.lang || 'Vietsub'
            : badgeInfo.text;

          return (
            <Link
              key={movie._id || movie.slug}
              href={`/phim/${movie.slug}`}
              className="group flex flex-col cursor-pointer select-none"
            >
              {/* Poster Container */}
              <div className="relative w-full aspect-[2/3] rounded-xl overflow-hidden bg-surface-container-high shadow-md transition-all duration-300 group-hover:scale-[1.03] group-hover:shadow-[0_12px_28px_rgba(160,120,255,0.25)] border border-surface-variant/20 group-hover:border-primary-container/40">
                <SmartImage
                  src={posterUrl}
                  alt={movie.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                  loading="lazy"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent opacity-90" />

                {/* Top-Left Year Badge */}
                {movie.year && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-surface-container-highest/90 backdrop-blur-md text-on-surface-variant font-bold text-[11px] shadow-sm">
                    {movie.year}
                  </div>
                )}

                {/* Top-Right Badge (FHD / 4K / HD / CAM / Anime / Custom) */}
                {topBadgeText && (
                  <div
                    className={`absolute top-2 right-2 px-2 py-0.5 rounded font-black text-[10px] uppercase tracking-wider shadow-sm ${
                      isTopBadgeCam
                        ? 'bg-amber-400 text-black shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                        : isAnime
                        ? 'bg-tertiary text-on-tertiary'
                        : 'bg-primary-container text-surface-container-lowest'
                    }`}
                  >
                    {topBadgeText}
                  </div>
                )}

                {/* Bottom Badge */}
                <div className="absolute bottom-2 left-2 right-2 flex flex-col">
                  <span className="text-secondary text-[11px] font-bold truncate drop-shadow-sm">
                    {bottomTag}
                  </span>
                </div>
              </div>

              {/* Title & Info */}
              <div className="pt-2 flex flex-col gap-0.5 min-w-0">
                <span className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors truncate">
                  {movie.name}
                </span>
                {subtitle && (
                  <span className="text-xs text-outline truncate">{subtitle}</span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

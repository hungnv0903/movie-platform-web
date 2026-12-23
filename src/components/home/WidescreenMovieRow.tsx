'use client';

import React from 'react';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { ChevronRight } from 'lucide-react';
import { Movie } from '@/lib/types';
import { getImageUrl } from '@/lib/api';
import { getMovieBadgeInfo, isSingleMovieType } from '@/lib/movie-utils';

interface WidescreenMovieRowProps {
  title: string;
  viewAllHref?: string;
  movies: Movie[];
}

export default function WidescreenMovieRow({
  title,
  viewAllHref = '/quoc-gia/han-quoc',
  movies,
}: WidescreenMovieRowProps) {
  if (!movies || movies.length === 0) return null;

  const displayMovies = movies.slice(0, 3);

  return (
    <section className="flex flex-col gap-4">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-1 sm:w-1.5 h-5 sm:h-6 bg-primary rounded-full shadow-[0_0_8px_rgba(208,188,255,0.8)] shrink-0" />
          <h2 className="text-base sm:text-xl lg:text-2xl font-black text-on-surface tracking-tight leading-snug">
            {title}
          </h2>
        </div>
        <Link
          href={viewAllHref}
          className="text-[11px] sm:text-xs font-semibold text-outline hover:text-primary flex items-center gap-0.5 sm:gap-1 transition-colors group shrink-0 whitespace-nowrap"
        >
          <span>Xem thêm</span>
          <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* 16:9 Widescreen Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {displayMovies.map((movie) => {
          const posterUrl = getImageUrl(movie.thumb_url || movie.poster_url);
          const badgeInfo = getMovieBadgeInfo(movie);

          const episodeText = isSingleMovieType(movie.type)
            ? badgeInfo.isCam
              ? 'Bản CAM'
              : badgeInfo.quality
            : badgeInfo.text;
          const qualityText = badgeInfo.isCam ? 'CAM' : `${badgeInfo.quality} ${badgeInfo.lang}`;

          return (
            <Link
              key={movie._id || movie.slug}
              href={`/phim/${movie.slug}`}
              className="group flex flex-col bg-surface-container-low rounded-xl overflow-hidden hover:bg-surface-container transition-all duration-300 shadow-sm hover:shadow-[0_8px_24px_rgba(160,120,255,0.15)] border border-surface-variant/20 hover:border-primary-container/40"
            >
              {/* 16:9 Aspect Video Container */}
              <div className="relative aspect-video overflow-hidden bg-surface-container-high">
                <SmartImage
                  src={posterUrl}
                  alt={movie.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  loading="lazy"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent opacity-90" />

                {/* Top-Left Episode Badge */}
                <div
                  className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[11px] font-black tracking-wide shadow-sm ${
                    badgeInfo.isCam
                      ? 'bg-amber-400 text-black shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                      : 'bg-primary-container/95 text-surface-container-lowest'
                  }`}
                >
                  {episodeText}
                </div>

                {/* Bottom-Right Quality Badge */}
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-surface-container-highest/90 text-secondary text-[11px] font-bold backdrop-blur-md">
                  {qualityText}
                </div>
              </div>

              {/* Title & Info */}
              <div className="p-3.5 flex flex-col gap-1">
                <h3 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors truncate">
                  {movie.name}
                </h3>
                <div className="flex items-center justify-between text-outline text-xs gap-2">
                  <span className="truncate">{movie.origin_name || movie.name}</span>
                  {movie.year && (
                    <span className="text-secondary text-xs font-bold shrink-0">{movie.year}</span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

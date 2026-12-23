'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { Flame } from 'lucide-react';
import { Movie } from '@/lib/types';
import { getImageUrl } from '@/lib/api';
import { getMovieBadgeInfo, isSingleMovieType } from '@/lib/movie-utils';

interface Top10TrendingProps {
  seriesMovies: Movie[];
  singleMovies: Movie[];
}

export default function Top10Trending({
  seriesMovies = [],
  singleMovies = [],
}: Top10TrendingProps) {
  const [activeTab, setActiveTab] = useState<'series' | 'single'>('series');

  const currentList = activeTab === 'series' ? seriesMovies : singleMovies;
  const displayMovies = currentList.slice(0, 10); // Top 10 displayed in 2 rows of 5 on xl screens

  return (
    <section className="flex flex-col gap-4 p-4 sm:p-6 rounded-2xl bg-surface-container-lowest/80 backdrop-blur-md border border-surface-variant/20 shadow-md">
      {/* Section Header with Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-primary drop-shadow-[0_0_8px_rgba(208,188,255,0.6)] shrink-0" />
          <h2 className="text-base sm:text-xl lg:text-2xl font-black text-on-surface tracking-tight leading-snug">
            Top 10 Phim Thịnh Hành Hôm Nay
          </h2>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-1 bg-surface-container-high p-1 rounded-xl shrink-0 self-start sm:self-auto border border-surface-variant/30">
          <button
            type="button"
            onClick={() => setActiveTab('series')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'series'
                ? 'bg-primary-container text-surface-container-lowest shadow-[0_0_12px_rgba(160,120,255,0.4)]'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Phim Bộ
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('single')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === 'single'
                ? 'bg-primary-container text-surface-container-lowest shadow-[0_0_12px_rgba(160,120,255,0.4)]'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Phim Lẻ
          </button>
        </div>
      </div>

      {/* Grid of Top Ranked Movies */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 pt-1">
        {displayMovies.map((movie, index) => {
          const rank = index + 1;
          const rankFormatted = rank < 10 ? `0${rank}` : `${rank}`;
          const isTop1 = rank === 1;
          const posterUrl = getImageUrl(movie.poster_url || movie.thumb_url);
          const badgeInfo = getMovieBadgeInfo(movie);

          const tagText =
            activeTab === 'single' || isSingleMovieType(movie.type)
              ? badgeInfo.isCam
                ? 'Bản CAM'
                : `${badgeInfo.quality} • ${badgeInfo.lang}`
              : `${badgeInfo.text} • ${badgeInfo.lang}`;

          return (
            <Link
              key={movie._id || movie.slug}
              href={`/phim/${movie.slug}`}
              className="group relative flex items-center gap-3 p-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high transition-all border border-surface-variant/20 hover:border-primary-container/40 shadow-sm cursor-pointer overflow-hidden"
            >
              {/* Stylized Neon Rank Digits */}
              <span
                className={`text-3xl sm:text-[2rem] 2xl:text-4xl leading-none font-black italic tabular-nums select-none w-12 sm:w-14 pr-1.5 shrink-0 text-center tracking-tighter ${
                  isTop1
                    ? 'text-primary drop-shadow-[0_0_12px_rgba(208,188,255,0.6)]'
                    : 'text-on-surface-variant/40 group-hover:text-primary transition-colors'
                }`}
              >
                {rankFormatted}
              </span>

              {/* Poster Thumbnail */}
              <div className="relative w-14 sm:w-16 aspect-[2/3] shrink-0 rounded-lg overflow-hidden bg-surface-container-highest shadow">
                <SmartImage
                  src={posterUrl}
                  alt={movie.name}
                  fill
                  sizes="64px"
                  loading="lazy"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Movie Info */}
              <div className="flex flex-col min-w-0 pr-1">
                <span className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors truncate">
                  {movie.name}
                </span>
                <span className="text-xs text-outline truncate">
                  {movie.origin_name || (movie.year ? `${movie.year}` : '')}
                </span>
                <span className="text-[11px] font-bold text-secondary mt-1 truncate">
                  {tagText}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

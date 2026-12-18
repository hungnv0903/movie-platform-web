'use client';

import React from 'react';
import Link from 'next/link';
import { Play, Info, Clock, Film, Eye } from 'lucide-react';
import { Movie } from '@/lib/types';
import { getImageUrl } from '@/lib/api';
import { getMovieBadgeInfo, getMovieTypeLabel, isSingleMovieType } from '@/lib/movie-utils';

interface HeroBannerProps {
  movie?: Movie | null;
}

export default function HeroBanner({ movie }: HeroBannerProps) {
  if (!movie) return null;

  const backdropUrl = getImageUrl(movie.poster_url || movie.thumb_url);
  const badgeInfo = getMovieBadgeInfo(movie);
  const isSingle = isSingleMovieType(movie.type);

  return (
    <section className="relative w-full min-h-[580px] sm:min-h-[640px] lg:h-[680px] flex items-center justify-start overflow-hidden">
      {/* Background Image with Cinematic Vignette */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 scale-105"
        style={{ backgroundImage: `url('${backdropUrl}')` }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,transparent_35%,rgba(16,20,21,0.5)_65%,rgba(16,20,21,0.92)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(16,20,21,0.85)_0%,rgba(16,20,21,0.4)_25%,transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(16,20,21,1)_0%,rgba(16,20,21,0.4)_12%,transparent_25%)]" />
      </div>

      {/* Hero Content */}
      <div className="relative w-full px-4 sm:px-8 lg:px-10 pt-28 pb-12 flex flex-col justify-center h-full z-10">
        <div className="max-w-2xl flex flex-col gap-3.5">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container/30 text-primary text-[11px] font-bold uppercase tracking-wider backdrop-blur-md border border-primary-container/30">
              Phim Đề Cử RoPhim
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                badgeInfo.isCam
                  ? 'bg-amber-400 text-black shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                  : 'bg-surface-container-highest/70 text-secondary'
              }`}
            >
              {badgeInfo.isCam ? 'Bản CAM' : movie.quality || 'HD'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high/80 text-on-surface-variant text-[11px] font-medium">
              {isSingle ? (badgeInfo.isCam ? 'Bản Rạp CAM' : 'Bản Chuẩn') : badgeInfo.text}
            </span>
          </div>

          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-on-surface drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] leading-tight">
              {movie.name}
            </h1>
            {movie.origin_name && (
              <p className="text-sm sm:text-base text-primary font-medium">
                {movie.origin_name} {movie.year ? `(${movie.year})` : ''}
              </p>
            )}
            <p className="text-xs sm:text-sm text-on-surface-variant line-clamp-3 leading-relaxed max-w-lg mt-2 sm:mt-2.5">
              {movie.content
                ? movie.content.replace(/<[^>]+>/g, '')
                : movie.description || 'Xem phim trực tuyến chất lượng cao tại RoPhim.'}
            </p>
          </div>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-3.5 text-xs text-outline font-medium">
            {movie.year && (
              <span className="px-2 py-0.5 rounded bg-surface-container-highest text-amber-300 font-bold">
                {movie.year}
              </span>
            )}
            <div className="flex items-center gap-1">
              <Film className="w-3.5 h-3.5 text-primary" />
              <span>{getMovieTypeLabel(movie.type)}</span>
            </div>
            {movie.time && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-secondary" />
                  <span>{movie.time}</span>
                </div>
              </>
            )}
            {typeof movie.view === 'number' && movie.view > 0 && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-tertiary" />
                  <span>{movie.view.toLocaleString('vi-VN')} lượt xem</span>
                </div>
              </>
            )}
            <span className="px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface text-[11px] font-bold">
              {badgeInfo.lang}
            </span>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1.5">
            <Link
              href={`/phim/${movie.slug}`}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-container to-inverse-primary text-white text-sm font-bold shadow-[0_0_20px_rgba(160,120,255,0.4)] hover:shadow-[0_0_32px_rgba(160,120,255,0.65)] transition-all duration-300 hover:scale-[1.02]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Xem Ngay</span>
            </Link>

            <Link
              href={`/phim/${movie.slug}`}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-high/80 hover:bg-surface-container-highest text-on-surface text-sm font-semibold backdrop-blur-md transition-all duration-200 border border-surface-variant/40"
            >
              <Info className="w-4 h-4 text-outline" />
              <span>Chi Tiết</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

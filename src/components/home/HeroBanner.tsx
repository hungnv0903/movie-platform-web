'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { Play, Info, Clock, Film, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { Movie } from '@/lib/types';
import { getImageUrl } from '@/lib/api';
import { getMovieBadgeInfo, getMovieTypeLabel, isSingleMovieType } from '@/lib/movie-utils';

interface HeroBannerProps {
  movies?: Movie[];
  movie?: Movie | null;
}

const AUTO_SLIDE_MS = 6000;

export default function HeroBanner({ movies, movie }: HeroBannerProps) {
  const slides = useMemo(() => {
    const source = movies && movies.length > 0 ? movies : movie ? [movie] : [];
    const seen = new Set<string>();
    const unique: Movie[] = [];
    for (const item of source) {
      if (!item) continue;
      const key = item._id || item.slug;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(item);
      if (unique.length >= 6) break;
    }
    return unique;
  }, [movies, movie]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  if (slides.length === 0) return null;

  const currentMovie = slides[safeIndex];
  const badgeInfo = getMovieBadgeInfo(currentMovie);
  const isSingle = isSingleMovieType(currentMovie.type);
  const hasMultiple = slides.length > 1;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Phim nổi bật"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="group relative w-full min-h-[580px] sm:min-h-[640px] lg:h-[680px] flex items-center justify-start overflow-hidden"
    >
      {/* Cross-fading Background Slides */}
      {slides.map((item, idx) => {
        const bgUrl = getImageUrl(item.poster_url || item.thumb_url);
        const isActive = idx === safeIndex;
        return (
          <div
            key={item._id || item.slug}
            aria-hidden={!isActive}
            className={`absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out ${
              isActive ? 'opacity-100 scale-105 z-0' : 'opacity-0 scale-100 pointer-events-none z-0'
            }`}
            style={{ backgroundImage: `url('${bgUrl}')` }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,transparent_35%,rgba(16,20,21,0.5)_65%,rgba(16,20,21,0.92)_100%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(16,20,21,0.88)_0%,rgba(16,20,21,0.45)_32%,transparent_58%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(16,20,21,1)_0%,rgba(16,20,21,0.45)_14%,transparent_30%)]" />
          </div>
        );
      })}

      {/* Prev / Next Navigation Arrows */}
      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Slide trước"
            className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-surface-container-lowest/60 hover:bg-primary-container text-on-surface hover:text-surface-container-lowest items-center justify-center backdrop-blur-md border border-surface-variant/40 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-200 shadow-lg"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Slide tiếp theo"
            className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-surface-container-lowest/60 hover:bg-primary-container text-on-surface hover:text-surface-container-lowest items-center justify-center backdrop-blur-md border border-surface-variant/40 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-200 shadow-lg"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Hero Content */}
      <div className="relative w-full px-4 sm:px-16 lg:px-20 pt-28 pb-16 sm:pb-12 flex flex-col justify-end lg:justify-center h-full z-10">
        <div
          key={currentMovie._id || currentMovie.slug}
          className="max-w-2xl flex flex-col gap-3.5 animate-fade-in"
        >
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
              {badgeInfo.isCam ? 'Bản CAM' : currentMovie.quality || 'HD'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high/80 text-on-surface-variant text-[11px] font-medium">
              {isSingle ? (badgeInfo.isCam ? 'Bản Rạp CAM' : 'Bản Chuẩn') : badgeInfo.text}
            </span>
          </div>

          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-on-surface drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] leading-tight">
              {currentMovie.name}
            </h1>
            {currentMovie.origin_name && (
              <p className="text-sm sm:text-base text-primary font-medium">
                {currentMovie.origin_name} {currentMovie.year ? `(${currentMovie.year})` : ''}
              </p>
            )}
            <p className="text-xs sm:text-sm text-on-surface-variant line-clamp-3 leading-relaxed max-w-lg mt-1.5 sm:mt-2">
              {currentMovie.content
                ? currentMovie.content.replace(/<[^>]+>/g, '')
                : currentMovie.description || 'Xem phim trực tuyến chất lượng cao tại RoPhim.'}
            </p>
          </div>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-3.5 text-xs text-outline font-medium">
            {currentMovie.year && (
              <span className="px-2 py-0.5 rounded bg-surface-container-highest text-amber-300 font-bold">
                {currentMovie.year}
              </span>
            )}
            <div className="flex items-center gap-1">
              <Film className="w-3.5 h-3.5 text-primary" />
              <span>{getMovieTypeLabel(currentMovie.type)}</span>
            </div>
            {currentMovie.time && /\d/.test(currentMovie.time) && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-secondary" />
                  <span>{currentMovie.time}</span>
                </div>
              </>
            )}
            {typeof currentMovie.view === 'number' && currentMovie.view > 0 && (
              <>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-tertiary" />
                  <span>{currentMovie.view.toLocaleString('vi-VN')} lượt xem</span>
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
              href={`/phim/${currentMovie.slug}`}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-container to-inverse-primary text-white text-sm font-bold shadow-[0_0_20px_rgba(160,120,255,0.4)] hover:shadow-[0_0_32px_rgba(160,120,255,0.65)] transition-all duration-300 hover:scale-[1.02]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Xem Ngay</span>
            </Link>

            <Link
              href={`/phim/${currentMovie.slug}`}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-high/80 hover:bg-surface-container-highest text-on-surface text-sm font-semibold backdrop-blur-md transition-all duration-200 border border-surface-variant/40"
            >
              <Info className="w-4 h-4 text-outline" />
              <span>Chi Tiết</span>
            </Link>
          </div>
        </div>

        {/* Bottom Slider Controls: Thumbnail Strip (Desktop) & Dots (Mobile) */}
        {hasMultiple && (
          <div className="mt-6 lg:mt-0 lg:absolute lg:bottom-7 lg:right-20 flex items-center gap-2.5 z-20">
            {/* Desktop Thumbnail Previews */}
            <div className="hidden md:flex items-center gap-2">
              {slides.map((item, idx) => {
                const isActive = idx === safeIndex;
                const thumbUrl = getImageUrl(item.thumb_url || item.poster_url);
                return (
                  <button
                    key={item._id || item.slug}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Xem slide ${idx + 1}: ${item.name}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative w-16 lg:w-20 aspect-video rounded-lg overflow-hidden border-2 transition-all duration-200 shrink-0 ${
                      isActive
                        ? 'border-primary scale-105 shadow-[0_0_16px_rgba(208,188,255,0.55)] opacity-100'
                        : 'border-white/20 hover:border-white/60 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <SmartImage
                      src={thumbUrl}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>

            {/* Mobile Dot Indicators */}
            <div className="flex md:hidden items-center gap-1.5">
              {slides.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={item._id || item.slug}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-6 bg-primary shadow-[0_0_8px_rgba(208,188,255,0.8)]'
                        : 'w-2 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

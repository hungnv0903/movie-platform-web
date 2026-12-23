'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Movie } from '@/lib/types';
import MovieCard from './MovieCard';

interface MovieSliderProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  movies: Movie[];
}

export default function MovieSlider({ title, subtitle, viewAllHref, movies }: MovieSliderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.75;
      scrollRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (!movies || movies.length === 0) return null;

  return (
    <section className="w-full flex flex-col gap-4 py-4">
      {/* Section Header */}
      <div className="flex items-end justify-between gap-3 px-0.5 sm:px-1">
        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-1 sm:w-1.5 h-5 sm:h-6 rounded-full bg-gradient-to-b from-primary-container to-secondary shrink-0" />
            <h2 className="text-base sm:text-xl lg:text-2xl font-black text-on-surface tracking-tight truncate">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-outline mt-1 ml-3.5 line-clamp-1">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="text-xs sm:text-sm font-semibold text-primary hover:text-primary-fixed transition-colors whitespace-nowrap sm:mr-2"
            >
              Xem tất cả →
            </Link>
          )}

          {/* Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleScroll('left')}
              className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors border border-surface-variant/40"
              aria-label="Cuộn sang trái"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll('right')}
              className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors border border-surface-variant/40"
              aria-label="Cuộn sang phải"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Movies Row */}
      <div
        ref={scrollRef}
        className="flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-2"
      >
        {movies.map((movie) => (
          <div
            key={movie._id || movie.slug}
            className="w-[138px] sm:w-[175px] md:w-[195px] shrink-0"
          >
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </section>
  );
}

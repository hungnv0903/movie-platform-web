'use client';

import React from 'react';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { Play, Heart } from 'lucide-react';
import { Movie } from '@/lib/types';
import { getImageUrl } from '@/lib/api';
import { getMovieBadgeInfo } from '@/lib/movie-utils';
import { useAuth } from '@/context/AuthContext';

interface MovieCardProps {
  movie: Movie;
  priority?: boolean;
}

export default function MovieCard({ movie }: MovieCardProps) {
  const { isFavorite, toggleFavorite } = useAuth();
  const posterUrl = getImageUrl(movie.poster_url || movie.thumb_url);
  const badgeInfo = getMovieBadgeInfo(movie);
  const fav = isFavorite(movie.slug);

  return (
    <Link
      href={`/phim/${movie.slug}`}
      className="group flex flex-col relative w-full select-none"
    >
      {/* Poster Container */}
      <div className="relative w-full aspect-[2/3] rounded-xl overflow-hidden bg-surface-container-highest shadow-[0_8px_24px_rgba(0,0,0,0.6)] border border-surface-variant/30 group-hover:border-primary-container/60 transition-all duration-300">
        {/* Poster Image */}
        <SmartImage
          src={posterUrl}
          alt={movie.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
          loading="lazy"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 flex items-center gap-1 pointer-events-none">
          {badgeInfo.isCam && (
            <span className="px-2 py-0.5 rounded-md bg-amber-400 text-black text-[10px] font-extrabold uppercase tracking-wider shadow-[0_0_8px_rgba(251,191,36,0.6)]">
              CAM
            </span>
          )}
          <span className="px-2 py-0.5 rounded-md bg-surface-container-lowest/80 backdrop-blur-md text-secondary text-[10px] font-bold">
            {badgeInfo.lang}
          </span>
        </div>

        {/* Favorite Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void toggleFavorite(movie.slug, movie._id);
          }}
          aria-label={fav ? 'Bỏ thích' : 'Yêu thích'}
          className={`absolute top-2 right-2 z-20 w-7 h-7 rounded-full flex items-center justify-center transition-all ${
            fav
              ? 'bg-rose-500/90 text-white shadow-[0_0_12px_rgba(244,63,94,0.6)]'
              : 'bg-black/60 text-white/80 hover:text-white hover:bg-black/90 opacity-0 group-hover:opacity-100 backdrop-blur-md'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-white' : ''}`} />
        </button>

        {/* Bottom Episode / Quality Tag */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1.5 pointer-events-none">
          <span className="px-1.5 sm:px-2 py-0.5 rounded-md bg-surface-container-high/90 backdrop-blur-md text-on-surface-variant text-[10px] sm:text-[11px] font-semibold truncate max-w-[68%] sm:max-w-[75%]">
            {badgeInfo.text}
          </span>
          {movie.year && (
            <span className="text-[10px] sm:text-[11px] text-outline font-bold shrink-0">
              {movie.year}
            </span>
          )}
        </div>

        {/* Floating Play Button on Hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-[2px] bg-black/20 pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary-container to-secondary flex items-center justify-center shadow-[0_0_24px_rgba(160,120,255,0.7)] transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 text-[#0b0f10] fill-current ml-0.5" />
          </div>
        </div>
      </div>

      {/* Title & Metadata */}
      <div className="flex flex-col mt-2 px-0.5">
        <h3 className="text-[13px] sm:text-sm font-bold text-on-surface line-clamp-1 group-hover:text-primary transition-colors">
          {movie.name}
        </h3>
        <p className="text-[11px] sm:text-xs text-outline line-clamp-1 mt-0.5">
          {movie.origin_name || movie.name}
        </p>
      </div>
    </Link>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Play, Heart, Share2, Check, Sparkles, Star, BookmarkPlus, Clapperboard, X } from 'lucide-react';
import { Movie } from '@/lib/types';
import { getTrailerEmbedUrl } from '@/lib/movie-utils';
import { useAuth } from '@/context/AuthContext';
import RatingStarModal from './RatingStarModal';
import PlaylistModal from './PlaylistModal';

interface MovieDetailActionsProps {
  movie: Movie;
  firstEpisodeSlug?: string;
}

export default function MovieDetailActions({
  movie,
  firstEpisodeSlug,
}: MovieDetailActionsProps) {
  const router = useRouter();
  const { isFavorite, toggleFavorite, watchHistory } = useAuth();
  const [copied, setCopied] = useState(false);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const fav = isFavorite(movie.slug);
  const historyItem = watchHistory.find((h) => h.movieSlug === movie.slug);
  const trailerEmbed = getTrailerEmbedUrl(movie.trailer_url);

  const targetEpisode = historyItem?.episodeSlug || firstEpisodeSlug || 'tap-1';
  const watchUrl = `/xem-phim/${movie.slug}/${targetEpisode}`;

  useEffect(() => {
    if (!trailerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTrailerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [trailerOpen]);

  const handleShare = async () => {
    try {
      if (typeof window !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-4 sm:gap-2.5">
        {/* Primary Play Button */}
        <Link
          href={watchUrl}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-container via-inverse-primary to-primary-container text-[#0b0f10] font-black text-sm tracking-wide shadow-[0_0_24px_rgba(160,120,255,0.45)] hover:shadow-[0_0_32px_rgba(160,120,255,0.65)] hover:scale-[1.03] active:scale-95 transition-all duration-300"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{historyItem ? `Xem tiếp (${historyItem.episodeName || 'Tập gần nhất'})` : 'Xem Ngay'}</span>
        </Link>

        {/* Secondary Actions: 1 compact icon-above-label row on mobile, inline pills on desktop */}
        <div className="grid grid-flow-col auto-cols-fr gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
          {/* Trailer Button */}
          {trailerEmbed && (
            <button
              type="button"
              onClick={() => setTrailerOpen(true)}
              className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-1 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-surface-container-highest/70 hover:bg-surface-bright text-on-surface hover:text-rose-400 transition-colors text-[10px] sm:text-sm font-semibold border border-surface-variant/30 sm:border-surface-variant/40 whitespace-nowrap"
            >
              <Clapperboard className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Trailer</span>
            </button>
          )}

          {/* Favorite Button */}
          <button
            type="button"
            onClick={() => void toggleFavorite(movie.slug, movie._id)}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-1 sm:px-3.5 py-2 sm:py-2.5 rounded-xl transition-all duration-200 text-[10px] sm:text-sm font-semibold border whitespace-nowrap ${
              fav
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-[0_0_16px_rgba(244,63,94,0.3)]'
                : 'bg-surface-container-highest/70 hover:bg-surface-bright text-on-surface hover:text-tertiary border-surface-variant/30 sm:border-surface-variant/40'
            }`}
          >
            <Heart
              className={`w-4 h-4 shrink-0 transition-transform active:scale-125 ${
                fav ? 'fill-rose-400 text-rose-400' : 'text-tertiary'
              }`}
            />
            <span>{fav ? 'Đã thích' : 'Yêu thích'}</span>
          </button>

          {/* Add to Playlist Button */}
          <button
            type="button"
            title="Thêm vào danh sách"
            onClick={() => setPlaylistModalOpen(true)}
            className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-1 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-surface-container-highest/70 hover:bg-surface-bright text-on-surface hover:text-primary transition-colors text-[10px] sm:text-sm font-semibold border border-surface-variant/30 sm:border-surface-variant/40 whitespace-nowrap"
          >
            <BookmarkPlus className="w-4 h-4 text-primary shrink-0" />
            <span>Danh sách</span>
          </button>

          {/* Rating Button */}
          <button
            type="button"
            onClick={() => setRatingModalOpen(true)}
            className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-1 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-surface-container-highest/70 hover:bg-surface-bright text-on-surface hover:text-amber-400 transition-colors text-[10px] sm:text-sm font-semibold border border-surface-variant/30 sm:border-surface-variant/40 whitespace-nowrap"
          >
            <Star className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Đánh giá</span>
          </button>

          {/* Share Button */}
          <button
            type="button"
            onClick={() => void handleShare()}
            className="relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-1 sm:px-3.5 py-2 sm:py-2.5 rounded-xl bg-surface-container-highest/70 hover:bg-surface-bright text-on-surface hover:text-secondary transition-colors text-[10px] sm:text-sm font-semibold border border-surface-variant/30 sm:border-surface-variant/40 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-emerald-400 font-bold">Đã chép</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-secondary shrink-0" />
                <span>Chia sẻ</span>
              </>
            )}
          </button>
        </div>

        {historyItem && (
          <div className="sm:ml-auto hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low text-xs text-outline border border-surface-variant/30">
            <Sparkles className="w-3.5 h-3.5 text-secondary" />
            <span>Đã xem {historyItem.progressPercent}%</span>
          </div>
        )}
      </div>

      {/* Rating Star Modal */}
      <RatingStarModal
        isOpen={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        movieId={movie._id}
        movieSlug={movie.slug}
        movieName={movie.name}
        onSuccess={() => {
          router.refresh();
          window.dispatchEvent(
            new CustomEvent('movie-ratings-updated', { detail: { movieId: movie._id } })
          );
        }}
      />

      {/* Playlist Modal */}
      <PlaylistModal
        isOpen={playlistModalOpen}
        onClose={() => setPlaylistModalOpen(false)}
        movieId={movie._id}
        movieName={movie.name}
      />

      {/* Trailer Modal */}
      {trailerOpen && trailerEmbed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={`Trailer ${movie.name}`}
          onClick={() => setTrailerOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-black border border-surface-variant/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-surface-container-low border-b border-surface-variant/30">
              <span className="text-sm font-bold text-white truncate">
                Trailer: {movie.name}
              </span>
              <button
                type="button"
                onClick={() => setTrailerOpen(false)}
                aria-label="Đóng trailer"
                className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-high text-slate-300 hover:text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video w-full">
              <iframe
                src={trailerEmbed}
                title={`Trailer ${movie.name}`}
                className="w-full h-full border-0"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

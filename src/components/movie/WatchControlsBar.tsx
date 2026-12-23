'use client';

import React, { useState, useEffect } from 'react';
import { Share2, Flag, Check, Moon } from 'lucide-react';
import ReportIssueModal from './ReportIssueModal';

interface WatchControlsBarProps {
  movieId: string;
  movieSlug: string;
  movieName: string;
  episodeSlug?: string;
  episodeName?: string;
  autoNext?: boolean;
  onToggleAutoNext?: (next: boolean) => void;
}

export default function WatchControlsBar({
  movieId,
  movieSlug,
  movieName,
  episodeSlug,
  episodeName,
  autoNext: controlledAutoNext,
  onToggleAutoNext,
}: WatchControlsBarProps) {
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [internalAutoNext, setInternalAutoNext] = useState(true);

  const autoNext = controlledAutoNext !== undefined ? controlledAutoNext : internalAutoNext;

  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('cinema-mode-active');
      }
    };
  }, []);

  const handleToggleAutoNext = () => {
    const next = !autoNext;
    if (onToggleAutoNext) {
      onToggleAutoNext(next);
    } else {
      setInternalAutoNext(next);
    }
  };

  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(window.location.href)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        })
        .catch(() => {});
    }
  };

  const toggleCinemaMode = () => {
    const nextMode = !cinemaMode;
    setCinemaMode(nextMode);
    if (typeof document !== 'undefined') {
      if (nextMode) {
        document.body.classList.add('cinema-mode-active');
      } else {
        document.body.classList.remove('cinema-mode-active');
      }
    }
  };

  return (
    <>
      <div className="cinema-focus-target flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-2xl glass-panel text-[11px] sm:text-xs font-semibold">
        {/* Left Switches: Auto next & Theater Mode */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={handleToggleAutoNext}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
            aria-pressed={autoNext}
          >
            <span>Tự chuyển tập</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                autoNext
                  ? 'bg-primary-container text-[#0b0f10] shadow-[0_0_8px_rgba(160,120,255,0.4)]'
                  : 'bg-surface-container text-slate-500'
              }`}
            >
              {autoNext ? 'BẬT' : 'TẮT'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleCinemaMode}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
            aria-pressed={cinemaMode}
          >
            <Moon className="w-3.5 h-3.5 text-secondary" />
            <span>Rạp phim</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                cinemaMode
                  ? 'bg-secondary text-[#0b0f10] shadow-[0_0_8px_rgba(76,215,246,0.4)]'
                  : 'bg-surface-container text-slate-500'
              }`}
            >
              {cinemaMode ? 'BẬT' : 'TẮT'}
            </span>
          </button>
        </div>

        {/* Right Actions: Share & Report Issue */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-slate-300 hover:text-white transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Đã copy link!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-primary" />
                <span>Chia sẻ</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setReportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-950/30 hover:bg-rose-900/40 text-rose-300 hover:text-rose-100 border border-rose-500/25 transition-colors"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Báo lỗi</span>
          </button>
        </div>
      </div>

      {/* Report Modal */}
      <ReportIssueModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        movieId={movieId}
        movieSlug={movieSlug}
        movieName={movieName}
        episodeSlug={episodeSlug}
        episodeName={episodeName}
      />
    </>
  );
}

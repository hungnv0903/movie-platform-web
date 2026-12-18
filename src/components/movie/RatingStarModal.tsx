'use client';

import React, { useState, useEffect } from 'react';
import { X, Star, Sparkles, CheckCircle2, Loader2, AlertCircle, Trash2 } from 'lucide-react';
import { submitRatingApi, getUserMovieRatingApi, deleteRatingApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage } from '@/lib/movie-utils';

interface RatingStarModalProps {
  isOpen: boolean;
  onClose: () => void;
  movieId: string;
  movieSlug: string;
  movieName: string;
  onSuccess?: (score: number) => void;
}

const SCORE_LABELS: Record<number, string> = {
  1: '1/10 - Rất tệ',
  2: '2/10 - Dưới kỳ vọng',
  3: '3/10 - Tệ',
  4: '4/10 - Hơi thất vọng',
  5: '5/10 - Bình thường',
  6: '6/10 - Khá ổn',
  7: '7/10 - Xem tốt',
  8: '8/10 - Rất hay',
  9: '9/10 - Xuất sắc',
  10: '10/10 - Tuyệt phẩm!',
};

function RatingStarModalContent({
  onClose,
  movieId,
  movieSlug,
  movieName,
  onSuccess,
}: Omit<RatingStarModalProps, 'isOpen'>) {
  const { user, token, openAuthModal } = useAuth();
  const [selectedScore, setSelectedScore] = useState<number>(9);
  const [hoveredScore, setHoveredScore] = useState<number | null>(null);
  const [reviewContent, setReviewContent] = useState<string>('');
  const [hasExisting, setHasExisting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [fetchingExisting, setFetchingExisting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!token || (!movieId && !movieSlug)) return;
    let cancelled = false;
    const loadExisting = async () => {
      setFetchingExisting(true);
      try {
        const existing = await getUserMovieRatingApi(token, movieId || movieSlug);
        if (cancelled) return;
        if (existing && existing.score) {
          setSelectedScore(existing.score);
          setReviewContent(existing.content || '');
          setHasExisting(true);
        } else {
          setSelectedScore(9);
          setReviewContent('');
          setHasExisting(false);
        }
      } finally {
        if (!cancelled) setFetchingExisting(false);
      }
    };
    void loadExisting();
    return () => {
      cancelled = true;
    };
  }, [token, movieId, movieSlug]);

  const currentDisplayScore = hoveredScore !== null ? hoveredScore : selectedScore;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !token) {
      openAuthModal('login');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      await submitRatingApi(token, {
        movie_id: movieId || movieSlug,
        score: selectedScore,
        content: reviewContent.trim() || undefined,
      });

      setHasExisting(true);
      setSuccessMsg(`Đánh giá ${selectedScore}/10 điểm của bạn đã được ghi nhận.`);
      if (onSuccess) onSuccess(selectedScore);
      window.setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: unknown) {
      setErrorMsg(extractErrorMessage(err, 'Không thể gửi đánh giá lúc này.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !movieId) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      await deleteRatingApi(token, movieId);
      setHasExisting(false);
      setReviewContent('');
      setSelectedScore(9);
      setSuccessMsg('Đã xóa đánh giá của bạn.');
      if (onSuccess) onSuccess(0);
      window.setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: unknown) {
      setErrorMsg(extractErrorMessage(err, 'Không thể xóa đánh giá lúc này.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rating-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl glass-panel border border-amber-400/30 shadow-[0_0_40px_rgba(251,191,36,0.2)] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-primary/15 bg-surface-container/60">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-6 rounded-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.5)]" />
            <h3 id="rating-modal-title" className="text-base sm:text-lg font-bold text-white tracking-wide flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Đánh Giá Phim
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-highest text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {successMsg ? (
            <div className="py-8 text-center flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-white">Cảm ơn bạn!</h4>
              <p className="text-xs text-slate-400">{successMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="text-center">
                <p className="text-xs text-slate-400">Bạn thấy bộ phim này thế nào?</p>
                <h4 className="text-base font-bold text-white mt-1 line-clamp-1">{movieName}</h4>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center justify-center gap-1 sm:gap-1.5 py-2">
                  {Array.from({ length: 10 }).map((_, i) => {
                    const scoreVal = i + 1;
                    const isActive = scoreVal <= currentDisplayScore;
                    return (
                      <button
                        key={scoreVal}
                        type="button"
                        onClick={() => setSelectedScore(scoreVal)}
                        onMouseEnter={() => setHoveredScore(scoreVal)}
                        onMouseLeave={() => setHoveredScore(null)}
                        className="p-1 hover:scale-125 transition-transform duration-150 focus:outline-none"
                        aria-label={`Đánh giá ${scoreVal} sao`}
                      >
                        <Star
                          className={`w-6 h-6 sm:w-7 sm:h-7 transition-colors ${
                            isActive
                              ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                              : 'text-slate-600 hover:text-slate-400'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs sm:text-sm font-bold shadow-[0_0_12px_rgba(251,191,36,0.2)]">
                  {SCORE_LABELS[currentDisplayScore] || `${currentDisplayScore}/10`}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-400" htmlFor="rating-comment">
                  Lời nhận xét ngắn (tùy chọn)
                </label>
                <textarea
                  id="rating-comment"
                  rows={3}
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  placeholder="Diễn xuất, kịch bản, âm nhạc hoặc điểm bạn thích nhất ở phim..."
                  className="w-full p-3 rounded-xl glass-input text-xs sm:text-sm text-slate-100 placeholder-slate-500 resize-none"
                />
              </div>

              {!user && (
                <div className="p-3 rounded-xl bg-surface-container/60 border border-primary/20 text-center">
                  <p className="text-xs text-slate-300">
                    Vui lòng{' '}
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="text-primary font-bold hover:underline"
                    >
                      đăng nhập
                    </button>{' '}
                    để lưu đánh giá vào hồ sơ cá nhân.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-primary/10">
                <div>
                  {hasExisting && user && (
                    <button
                      type="button"
                      disabled={deleting || loading}
                      onClick={() => void handleDelete()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:text-white bg-rose-950/30 hover:bg-rose-900/40 border border-rose-500/30 transition-colors disabled:opacity-50"
                    >
                      {deleting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>Xóa đánh giá</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-white bg-surface-container hover:bg-surface-container-highest transition-colors"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={loading || fetchingExisting || deleting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.35)] disabled:opacity-60 transition-all"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                        <span>Đang lưu...</span>
                      </>
                    ) : (
                      <>
                        <Star className="w-4 h-4 fill-current" />
                        <span>{hasExisting ? 'Cập nhật' : 'Gửi đánh giá'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RatingStarModal(props: RatingStarModalProps) {
  if (!props.isOpen) return null;
  return (
    <RatingStarModalContent
      key={`${props.movieId}-${props.movieSlug}`}
      onClose={props.onClose}
      movieId={props.movieId}
      movieSlug={props.movieSlug}
      movieName={props.movieName}
      onSuccess={props.onSuccess}
    />
  );
}

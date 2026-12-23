'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import SmartImage from '@/components/common/SmartImage';
import {
  MessageSquare,
  Star,
  Send,
  ThumbsUp,
  AlertTriangle,
  AlertCircle,
  Trash2,
  CornerDownRight,
  Loader2,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import {
  getCommentsByMovieSlug,
  postCommentApi,
  likeCommentApi,
  deleteCommentApi,
  getMovieRatingsListApi,
  getImageUrl,
} from '@/lib/api';
import { CommentAuthor, CommentItem, RatingItem } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage } from '@/lib/movie-utils';
import RatingStarModal from './RatingStarModal';

interface DiscussionCommentsProps {
  movieSlug: string;
  movieId?: string;
  movieName: string;
}

function timeAgo(dateString: string): string {
  try {
    const now = new Date();
    const past = new Date(dateString);
    const diffSecs = Math.floor((now.getTime() - past.getTime()) / 1000);

    if (diffSecs < 60) return 'Vừa xong';
    const diffMins = Math.floor(diffSecs / 60);
    if (diffMins < 60) return `${diffMins} phút trước`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return `${diffDays} ngày trước`;
    return past.toLocaleDateString('vi-VN');
  } catch {
    return 'Gần đây';
  }
}

function resolveAuthor(userId: CommentAuthor | string): CommentAuthor | null {
  return typeof userId === 'object' && userId !== null ? userId : null;
}

function resolveAuthorId(userId: CommentAuthor | string): string {
  return typeof userId === 'string' ? userId : userId?._id || '';
}

export default function DiscussionComments({
  movieSlug,
  movieId,
  movieName,
}: DiscussionCommentsProps) {
  const { user, token, openAuthModal } = useAuth();

  const [activeTab, setActiveTab] = useState<'comments' | 'ratings'>('comments');
  const [sortBy, setSortBy] = useState<'latest' | 'top'>('latest');

  // Comments state
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [commentContent, setCommentContent] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; username: string } | null>(null);
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<string, boolean>>({});

  // Ratings state (loaded on mount so tab count is accurate)
  const [ratings, setRatings] = useState<RatingItem[]>([]);
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);

  const loadRatings = useCallback(async () => {
    setLoadingRatings(true);
    try {
      const data = await getMovieRatingsListApi(movieId || movieSlug);
      if (Array.isArray(data)) setRatings(data);
    } finally {
      setLoadingRatings(false);
    }
  }, [movieId, movieSlug]);

  useEffect(() => {
    let cancelled = false;
    const loadAll = async () => {
      const [cData, rData] = await Promise.all([
        getCommentsByMovieSlug(movieSlug),
        getMovieRatingsListApi(movieId || movieSlug),
      ]);
      if (cancelled) return;
      if (Array.isArray(cData)) setComments(cData);
      if (Array.isArray(rData)) setRatings(rData);
      setLoadingComments(false);
      setLoadingRatings(false);
    };
    void loadAll();
    return () => {
      cancelled = true;
    };
  }, [movieSlug, movieId]);

  useEffect(() => {
    const handleRatingsUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ movieId?: string }>).detail;
      if (!detail?.movieId || !movieId || detail.movieId === movieId) {
        void loadRatings();
      }
    };
    window.addEventListener('movie-ratings-updated', handleRatingsUpdated);
    return () => window.removeEventListener('movie-ratings-updated', handleRatingsUpdated);
  }, [movieId, loadRatings]);

  // Organize top-level comments & replies map
  const { topLevelComments, repliesByParent } = useMemo(() => {
    const repliesMap = new Map<string, CommentItem[]>();
    const roots: CommentItem[] = [];

    for (const c of comments) {
      if (c.parent_comment_id) {
        const list = repliesMap.get(c.parent_comment_id) || [];
        list.push(c);
        repliesMap.set(c.parent_comment_id, list);
      } else {
        roots.push(c);
      }
    }

    const sortedRoots = [...roots].sort((a, b) => {
      if (sortBy === 'top') {
        const diff = (b.up_votes || 0) - (a.up_votes || 0);
        if (diff !== 0) return diff;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    repliesMap.forEach((list, key) => {
      repliesMap.set(
        key,
        [...list].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      );
    });

    return { topLevelComments: sortedRoots, repliesByParent: repliesMap };
  }, [comments, sortBy]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError(null);
    if (!user || !token) {
      openAuthModal('login');
      return;
    }

    const trimmed = commentContent.trim();
    if (!trimmed) return;

    setSubmittingComment(true);
    try {
      const finalContent = isSpoiler ? `[SPOILER]${trimmed}` : trimmed;
      const newComment = await postCommentApi(token, {
        movie_slug: movieSlug,
        movie_id: movieId,
        content: finalContent,
        parent_comment_id: replyTo?.id,
      });

      if (newComment && newComment._id) {
        setComments((prev) => [newComment, ...prev]);
        setCommentContent('');
        setIsSpoiler(false);
        setReplyTo(null);
      }
    } catch (err: unknown) {
      setCommentError(extractErrorMessage(err, 'Không thể đăng bình luận lúc này.'));
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleLike = async (commentId: string) => {
    if (!user || !token) {
      openAuthModal('login');
      return;
    }
    setCommentError(null);
    // Optimistic update
    setComments((prev) =>
      prev.map((c) => (c._id === commentId ? { ...c, up_votes: (c.up_votes || 0) + 1 } : c))
    );
    try {
      const res = await likeCommentApi(token, commentId);
      if (typeof res?.up_votes === 'number') {
        setComments((prev) =>
          prev.map((c) => (c._id === commentId ? { ...c, up_votes: res.up_votes } : c))
        );
      }
    } catch (err: unknown) {
      // Rollback optimistic update on failure
      setComments((prev) =>
        prev.map((c) =>
          c._id === commentId ? { ...c, up_votes: Math.max(0, (c.up_votes || 1) - 1) } : c
        )
      );
      setCommentError(extractErrorMessage(err, 'Không thể thích bình luận lúc này.'));
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!token) return;
    setCommentError(null);
    try {
      await deleteCommentApi(token, commentId);
      setComments((prev) =>
        prev.filter((c) => c._id !== commentId && c.parent_comment_id !== commentId)
      );
      setConfirmDeleteId(null);
    } catch (err: unknown) {
      setCommentError(extractErrorMessage(err, 'Không thể xóa bình luận.'));
    }
  };

  const toggleSpoiler = (id: string) => {
    setRevealedSpoilers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderCommentCard = (item: CommentItem, isReply = false) => {
    const author = resolveAuthor(item.user_id);
    const authorId = resolveAuthorId(item.user_id);
    const isMyComment = user && (user._id === authorId || user.role === 'admin');
    const rawContent = item.content || '';
    const isItemSpoiler = rawContent.startsWith('[SPOILER]');
    const cleanText = isItemSpoiler ? rawContent.replace('[SPOILER]', '').trim() : rawContent;
    const isRevealed = revealedSpoilers[item._id];
    const replies = isReply ? [] : repliesByParent.get(item._id) || [];

    return (
      <div key={item._id} className={isReply ? 'mt-2.5 ml-8 sm:ml-12' : ''}>
        <div className="p-4 rounded-xl bg-surface-container/60 hover:bg-surface-container border border-surface-variant/30 hover:border-primary/30 transition-all duration-200 flex items-start gap-3.5 group">
          <div className="w-10 h-10 rounded-full ring-2 ring-primary/30 bg-surface-container-highest shrink-0 flex items-center justify-center font-bold text-white overflow-hidden shadow-sm">
            {author?.avatar ? (
              <SmartImage
                src={getImageUrl(author.avatar)}
                alt={author.name || author.username}
                width={40}
                height={40}
                className="w-full h-full object-cover"
              />
            ) : (
              author?.username?.charAt(0).toUpperCase() || 'U'
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-bold text-white">
                  {author?.name || author?.username || 'Thành viên'}
                </span>
                {isItemSpoiler && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Spoiler
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-500 font-medium shrink-0">
                {timeAgo(item.createdAt)}
              </span>
            </div>

            <div className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed break-words">
              {isItemSpoiler && !isRevealed ? (
                <button
                  type="button"
                  onClick={() => toggleSpoiler(item._id)}
                  className="w-full p-3 rounded-lg bg-black/40 border border-amber-400/30 flex items-center justify-between text-amber-300 hover:bg-black/60 transition-colors text-left"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <EyeOff className="w-4 h-4 shrink-0" />
                    Bình luận này có chứa nội dung spoil! Bấm để xem.
                  </span>
                  <span className="text-[10px] underline shrink-0 ml-2">Mở xem</span>
                </button>
              ) : (
                <div>
                  <p className="whitespace-pre-line">{cleanText}</p>
                  {isItemSpoiler && (
                    <button
                      type="button"
                      onClick={() => toggleSpoiler(item._id)}
                      className="text-[10px] text-slate-400 hover:text-slate-200 underline mt-1.5 inline-flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      Ẩn lại spoil
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 mt-1 text-xs text-slate-400 border-t border-primary/5">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => void handleLike(item._id)}
                  className="flex items-center gap-1.5 hover:text-rose-400 transition-colors group/btn"
                >
                  <ThumbsUp className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                  <span className="font-semibold">{item.up_votes || 0}</span>
                </button>

                {!isReply && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetUser = author?.username || 'user';
                      setReplyTo({ id: item._id, username: targetUser });
                      setCommentContent(`@${targetUser} `);
                    }}
                    className="flex items-center gap-1 hover:text-primary transition-colors"
                  >
                    <CornerDownRight className="w-3.5 h-3.5" />
                    <span>Trả lời</span>
                  </button>
                )}
              </div>

              {isMyComment && (
                <div className="flex items-center gap-2">
                  {confirmDeleteId === item._id ? (
                    <div className="flex items-center gap-1.5 bg-rose-950/60 border border-rose-500/40 px-2 py-1 rounded-lg">
                      <span className="text-[11px] text-rose-200">Xóa?</span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteComment(item._id)}
                        className="text-[11px] font-bold text-rose-300 hover:text-white"
                      >
                        Đồng ý
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[11px] text-slate-400 hover:text-white"
                      >
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item._id)}
                      aria-label="Xóa bình luận"
                      className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-all p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {replies.length > 0 && (
          <div className="space-y-2">{replies.map((r) => renderCommentCard(r, true))}</div>
        )}
      </div>
    );
  };

  return (
    <div className="glass-panel p-5 sm:p-7 rounded-2xl shadow-xl flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-primary/15">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-container/20 border border-primary/30 flex items-center justify-center text-primary shadow-sm">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <span>Thảo luận &amp; Bình luận</span>
              <span className="px-2 py-0.5 rounded-full bg-primary-container text-[#0b0f10] text-xs font-black shadow-sm">
                {comments.length}
              </span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-xl bg-surface-container-highest p-1 border border-surface-variant/40">
            <button
              type="button"
              onClick={() => setActiveTab('comments')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'comments'
                  ? 'bg-primary-container text-[#0b0f10] shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Bình luận ({comments.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ratings')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'ratings'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Đánh giá ({ratings.length})</span>
            </button>
          </div>

          {activeTab === 'comments' && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-outline font-medium">
              <button
                type="button"
                onClick={() => setSortBy('latest')}
                className={`hover:text-primary transition-colors ${
                  sortBy === 'latest' ? 'text-primary font-bold' : ''
                }`}
              >
                Mới nhất
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setSortBy('top')}
                className={`hover:text-primary transition-colors ${
                  sortBy === 'top' ? 'text-primary font-bold' : ''
                }`}
              >
                Nổi bật
              </button>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: COMMENTS */}
      {activeTab === 'comments' && (
        <div className="space-y-6">
          {commentError && (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{commentError}</span>
              </div>
              <button
                type="button"
                onClick={() => setCommentError(null)}
                aria-label="Đóng thông báo lỗi"
                className="text-rose-200 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Comment Composer */}
          <form
            onSubmit={handleSubmitComment}
            className="p-4 rounded-xl bg-surface-container-lowest/80 border border-primary/15 shadow-inner focus-within:border-primary/40 transition-all"
          >
            {replyTo && (
              <div className="mb-2.5 flex items-center justify-between px-3 py-1.5 rounded-lg bg-primary-container/15 border border-primary/30 text-xs text-primary">
                <span>
                  Đang trả lời <strong className="text-white">@{replyTo.username}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setReplyTo(null);
                    setCommentContent('');
                  }}
                  className="text-slate-300 hover:text-white inline-flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Hủy
                </button>
              </div>
            )}

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full ring-2 ring-primary/40 bg-surface-container shrink-0 flex items-center justify-center font-bold text-primary overflow-hidden shadow-sm">
                {user?.avatar ? (
                  <SmartImage
                    src={getImageUrl(user.avatar)}
                    alt={user.name || user.username}
                    width={40}
                    height={40}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user?.username?.charAt(0).toUpperCase() || 'U'
                )}
              </div>

              <div className="flex-1">
                <textarea
                  rows={3}
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value.slice(0, 1000))}
                  placeholder={
                    user
                      ? `Chia sẻ cảm nghĩ của bạn về phim "${movieName}"... (Vui lòng lịch sự và không spam)`
                      : 'Đăng nhập để tham gia thảo luận cùng cộng đồng mọt phim...'
                  }
                  className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-slate-100 placeholder-slate-500 resize-none font-medium leading-relaxed"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-primary/10 mt-1">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer select-none group">
                      <input
                        type="checkbox"
                        checked={isSpoiler}
                        onChange={(e) => setIsSpoiler(e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                          isSpoiler ? 'bg-amber-400 justify-end' : 'bg-surface-container-high justify-start'
                        }`}
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${
                            isSpoiler ? 'bg-slate-950' : 'bg-slate-400'
                          }`}
                        />
                      </div>
                      <span
                        className={`text-xs font-semibold transition-colors ${
                          isSpoiler ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      >
                        Chứa Spoil <span className="hidden sm:inline">(Tiết lộ nội dung)</span>
                      </span>
                    </label>

                    <span className="text-[11px] text-slate-500 font-mono whitespace-nowrap shrink-0">
                      {commentContent.length} / 1000
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {!user ? (
                      <button
                        type="button"
                        onClick={() => openAuthModal('login')}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-bold shadow-[0_0_12px_rgba(251,191,36,0.3)] hover:brightness-110 transition-all"
                      >
                        Đăng nhập để gửi
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submittingComment || !commentContent.trim()}
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-primary-container to-secondary hover:brightness-110 shadow-[0_0_16px_rgba(160,120,255,0.3)] disabled:opacity-50 transition-all"
                      >
                        {submittingComment ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Đang gửi...</span>
                          </>
                        ) : (
                          <>
                            <span>{replyTo ? 'Gửi trả lời' : 'Gửi bình luận'}</span>
                            <Send className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </form>

          {/* Comment List */}
          {loadingComments ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 rounded-xl bg-surface-container/50 animate-pulse flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-surface-container shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="w-32 h-4 bg-surface-container rounded" />
                    <div className="w-full h-8 bg-surface-container rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : topLevelComments.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-surface-container flex items-center justify-center text-slate-400">
                <MessageSquare className="w-7 h-7 opacity-50" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Chưa có bình luận nào</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Hãy là người đầu tiên chia sẻ cảm nhận về bộ phim này!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {topLevelComments.map((item) => renderCommentCard(item))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RATINGS LIST */}
      {activeTab === 'ratings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 rounded-xl bg-surface-container-lowest/80 border border-amber-400/20">
            <div>
              <h4 className="text-sm font-bold text-white">Đánh giá từ cộng đồng người xem</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Điểm số được tính toán công khai và minh bạch dựa trên lượt đánh giá thực tế.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  openAuthModal('login');
                  return;
                }
                setRatingModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 shadow-[0_0_15px_rgba(251,191,36,0.35)] transition-all shrink-0"
            >
              <Star className="w-4 h-4 fill-current" />
              <span>Đánh giá ngay</span>
            </button>
          </div>

          {loadingRatings ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-4 rounded-xl bg-surface-container/50 animate-pulse h-20" />
              ))}
            </div>
          ) : ratings.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-surface-container flex items-center justify-center text-amber-400">
                <Star className="w-7 h-7 opacity-50 fill-current" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Chưa có đánh giá nào</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Hãy chấm điểm cho bộ phim để giúp cộng đồng có thêm góc nhìn khách quan!
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {ratings.map((rate) => {
                const rateUser = rate.user_id;
                return (
                  <div
                    key={rate._id}
                    className="p-4 rounded-xl bg-surface-container/60 border border-surface-variant/30 flex items-start gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-full ring-2 ring-amber-400/30 bg-surface-container-highest shrink-0 flex items-center justify-center font-bold text-white overflow-hidden shadow-sm">
                      {rateUser?.avatar ? (
                        <SmartImage
                          src={getImageUrl(rateUser.avatar)}
                          alt={rateUser.name || rateUser.username}
                          width={40}
                          height={40}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        rateUser?.username?.charAt(0).toUpperCase() || 'U'
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-white truncate">
                          {rateUser?.name || rateUser?.username || 'Thành viên'}
                        </span>
                        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold shrink-0">
                          <Star className="w-3 h-3 fill-current" />
                          <span>{rate.score}/10</span>
                        </div>
                      </div>

                      {rate.content && (
                        <p className="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                          {rate.content}
                        </p>
                      )}

                      <span className="inline-block text-[10px] text-slate-500 mt-2">
                        {timeAgo(rate.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Rating Star Modal */}
      <RatingStarModal
        isOpen={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        movieId={movieId || movieSlug}
        movieSlug={movieSlug}
        movieName={movieName}
        onSuccess={() => {
          void loadRatings();
        }}
      />
    </div>
  );
}

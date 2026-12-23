'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
  const [replyContent, setReplyContent] = useState('');
  const [replySpoiler, setReplySpoiler] = useState(false);
  const [submittingReply, setSubmittingReply] = useState(false);
  const [isSpoiler, setIsSpoiler] = useState(false);
  const replyInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!replyTo) return;
    const el = replyInputRef.current;
    if (!el) return;
    el.focus();
    const len = el.value.length;
    el.setSelectionRange(len, len);
  }, [replyTo]);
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
      });

      if (newComment && newComment._id) {
        setComments((prev) => [newComment, ...prev]);
        setCommentContent('');
        setIsSpoiler(false);
      }
    } catch (err: unknown) {
      setCommentError(extractErrorMessage(err, 'Không thể đăng bình luận lúc này.'));
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError(null);
    if (!user || !token) {
      openAuthModal('login');
      return;
    }
    if (!replyTo) return;

    const trimmed = replyContent.trim();
    if (!trimmed) return;

    setSubmittingReply(true);
    try {
      const finalContent = replySpoiler ? `[SPOILER]${trimmed}` : trimmed;
      const newReply = await postCommentApi(token, {
        movie_slug: movieSlug,
        movie_id: movieId,
        content: finalContent,
        parent_comment_id: replyTo.id,
      });

      if (newReply && newReply._id) {
        setComments((prev) => [newReply, ...prev]);
        setReplyContent('');
        setReplySpoiler(false);
        setReplyTo(null);
      }
    } catch (err: unknown) {
      setCommentError(extractErrorMessage(err, 'Không thể gửi trả lời lúc này.'));
    } finally {
      setSubmittingReply(false);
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
      <div key={item._id} className="group">
        <div className="flex items-start gap-2 sm:gap-2.5">
          {/* Avatar */}
          <div
            className={`${
              isReply ? 'w-7 h-7 text-[11px]' : 'w-8 h-8 sm:w-9 sm:h-9 text-xs'
            } rounded-full bg-surface-container-highest ring-1 ring-primary/25 shrink-0 flex items-center justify-center font-bold text-white overflow-hidden`}
          >
            {author?.avatar ? (
              <SmartImage
                src={getImageUrl(author.avatar)}
                alt={author.name || author.username}
                width={isReply ? 28 : 36}
                height={isReply ? 28 : 36}
                className="w-full h-full object-cover"
              />
            ) : (
              author?.username?.charAt(0).toUpperCase() || 'U'
            )}
          </div>

          <div className="flex-1 min-w-0">
            {/* Facebook-style Comment Bubble */}
            <div className="inline-block max-w-full rounded-2xl bg-surface-container-high/75 px-3.5 py-2 border border-surface-variant/20">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-[13px] font-bold text-white leading-snug">
                  {author?.name || author?.username || 'Thành viên'}
                </span>
                {isItemSpoiler && (
                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 inline-flex items-center gap-0.5">
                    <AlertTriangle className="w-2.5 h-2.5" />
                    Spoiler
                  </span>
                )}
              </div>

              <div className="mt-0.5 text-xs sm:text-[13.5px] text-slate-200 leading-relaxed break-words">
                {isItemSpoiler && !isRevealed ? (
                  <button
                    type="button"
                    onClick={() => toggleSpoiler(item._id)}
                    className="mt-1 px-2.5 py-1.5 rounded-xl bg-black/40 border border-amber-400/30 flex items-center gap-2 text-amber-300 hover:bg-black/60 transition-colors text-left"
                  >
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-[11px] font-semibold">
                      Nội dung có spoil — bấm để xem
                    </span>
                  </button>
                ) : (
                  <div>
                    <p className="whitespace-pre-line">{cleanText}</p>
                    {isItemSpoiler && (
                      <button
                        type="button"
                        onClick={() => toggleSpoiler(item._id)}
                        className="text-[10px] text-slate-400 hover:text-slate-200 underline mt-1 inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        Ẩn spoil
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Inline Facebook-style Action Row */}
            <div className="flex flex-wrap items-center gap-3 px-2 mt-1 text-[11px] text-slate-400">
              <span className="text-slate-500 font-normal">{timeAgo(item.createdAt)}</span>

              <button
                type="button"
                onClick={() => void handleLike(item._id)}
                className="inline-flex items-center gap-1 font-semibold hover:text-primary transition-colors"
              >
                <ThumbsUp className="w-3 h-3" />
                <span>Thích{(item.up_votes ?? 0) > 0 ? ` (${item.up_votes})` : ''}</span>
              </button>

              {!isReply && (
                <button
                  type="button"
                  onClick={() => {
                    const targetUser = author?.username || 'user';
                    if (replyTo?.id === item._id) {
                      setReplyTo(null);
                      setReplyContent('');
                      setReplySpoiler(false);
                    } else {
                      setReplyTo({ id: item._id, username: targetUser });
                      setReplyContent(`@${targetUser} `);
                      setReplySpoiler(false);
                    }
                  }}
                  className={`inline-flex items-center gap-1 font-semibold transition-colors ${
                    replyTo?.id === item._id ? 'text-primary' : 'hover:text-primary'
                  }`}
                >
                  <CornerDownRight className="w-3 h-3" />
                  <span>Trả lời</span>
                </button>
              )}

              {isMyComment && (
                confirmDeleteId === item._id ? (
                  <span className="inline-flex items-center gap-1.5 bg-rose-950/60 border border-rose-500/40 px-2 py-0.5 rounded-full">
                    <span className="text-[10px] text-rose-200">Xóa?</span>
                    <button
                      type="button"
                      onClick={() => void handleDeleteComment(item._id)}
                      className="text-[10px] font-bold text-rose-300 hover:text-white"
                    >
                      Có
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="text-[10px] text-slate-400 hover:text-white"
                    >
                      Hủy
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item._id)}
                    aria-label="Xóa bình luận"
                    className="sm:opacity-0 sm:group-hover:opacity-100 text-slate-500 hover:text-rose-400 font-semibold transition-all inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Xóa</span>
                  </button>
                )
              )}
            </div>

            {/* Nested Replies + Inline Reply Composer with vertical thread line */}
            {(replies.length > 0 || (!isReply && replyTo?.id === item._id)) && (
              <div className="mt-2.5 ml-1 pl-3 border-l-2 border-surface-variant/35 space-y-2.5">
                {replies.map((r) => renderCommentCard(r, true))}

                {!isReply && replyTo?.id === item._id && (
                  <form onSubmit={handleSubmitReply} className="flex items-start gap-2 pt-0.5">
                    <div className="w-7 h-7 rounded-full ring-1 ring-primary/40 bg-surface-container shrink-0 flex items-center justify-center text-[11px] font-bold text-primary overflow-hidden mt-0.5">
                      {user?.avatar ? (
                        <SmartImage
                          src={getImageUrl(user.avatar)}
                          alt={user.name || user.username}
                          width={28}
                          height={28}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        user?.username?.charAt(0).toUpperCase() || 'U'
                      )}
                    </div>

                    <div className="flex-1 min-w-0 rounded-2xl bg-surface-container-lowest/90 border border-primary/40 px-3 py-2">
                      <textarea
                        ref={replyInputRef}
                        rows={2}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value.slice(0, 1000))}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            setReplyTo(null);
                            setReplyContent('');
                            setReplySpoiler(false);
                          }
                        }}
                        placeholder={
                          user
                            ? `Trả lời @${replyTo.username}...`
                            : 'Đăng nhập để trả lời bình luận...'
                        }
                        className="w-full bg-transparent border-none outline-none text-xs sm:text-[13px] text-slate-100 placeholder-slate-500 resize-none leading-relaxed"
                      />

                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-surface-variant/20 mt-1">
                        <label className="flex items-center gap-1.5 cursor-pointer select-none group shrink-0">
                          <input
                            type="checkbox"
                            checked={replySpoiler}
                            onChange={(e) => setReplySpoiler(e.target.checked)}
                            className="sr-only"
                          />
                          <div
                            className={`w-6 h-3.5 rounded-full p-0.5 transition-colors flex items-center ${
                              replySpoiler
                                ? 'bg-amber-400 justify-end'
                                : 'bg-surface-container-high justify-start'
                            }`}
                          >
                            <div
                              className={`w-2.5 h-2.5 rounded-full ${
                                replySpoiler ? 'bg-slate-950' : 'bg-slate-400'
                              }`}
                            />
                          </div>
                          <span
                            className={`text-[11px] font-semibold whitespace-nowrap ${
                              replySpoiler ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
                            }`}
                          >
                            Spoil
                          </span>
                        </label>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTo(null);
                              setReplyContent('');
                              setReplySpoiler(false);
                            }}
                            className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-400 hover:text-white transition-colors"
                          >
                            Hủy
                          </button>
                          {!user ? (
                            <button
                              type="button"
                              onClick={() => openAuthModal('login')}
                              className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[11px] font-bold hover:brightness-110 transition-all"
                            >
                              Đăng nhập
                            </button>
                          ) : (
                            <button
                              type="submit"
                              disabled={submittingReply || !replyContent.trim()}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold text-slate-950 bg-gradient-to-r from-primary-container to-secondary hover:brightness-110 disabled:opacity-40 transition-all"
                            >
                              {submittingReply ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <>
                                  <span>Gửi</span>
                                  <Send className="w-2.5 h-2.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="glass-panel p-4 sm:p-6 rounded-2xl shadow-xl flex flex-col gap-4 sm:gap-5">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-primary/15">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-primary-container/20 border border-primary/30 flex items-center justify-center text-primary shadow-sm shrink-0">
            <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <h2 className="text-base sm:text-xl font-bold text-white flex items-center gap-2">
            <span>Thảo luận &amp; Bình luận</span>
            <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-primary-container text-[#0b0f10] text-[10px] sm:text-xs font-black shadow-sm">
              {comments.length}
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-xl bg-surface-container-highest p-1 border border-surface-variant/40">
            <button
              type="button"
              onClick={() => setActiveTab('comments')}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all ${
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
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'ratings'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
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
        <div className="space-y-4 sm:space-y-5">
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

          {/* Facebook-style Comment Composer (top-level only) */}
          <form onSubmit={handleSubmitComment} className="space-y-2">
            <div className="flex items-start gap-2 sm:gap-2.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full ring-1 ring-primary/40 bg-surface-container shrink-0 flex items-center justify-center text-xs font-bold text-primary overflow-hidden mt-0.5">
                {user?.avatar ? (
                  <SmartImage
                    src={getImageUrl(user.avatar)}
                    alt={user.name || user.username}
                    width={36}
                    height={36}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user?.username?.charAt(0).toUpperCase() || 'U'
                )}
              </div>

              <div className="flex-1 min-w-0 rounded-2xl bg-surface-container-lowest/90 border border-surface-variant/40 focus-within:border-primary/50 px-3.5 py-2 transition-colors">
                <textarea
                  rows={2}
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value.slice(0, 1000))}
                  placeholder={
                    user
                      ? `Viết bình luận về "${movieName}"...`
                      : 'Đăng nhập để tham gia thảo luận...'
                  }
                  className="w-full bg-transparent border-none outline-none text-xs sm:text-[13.5px] text-slate-100 placeholder-slate-500 resize-none leading-relaxed"
                />

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-surface-variant/20 mt-1">
                  <div className="flex items-center gap-3 min-w-0">
                    <label className="flex items-center gap-1.5 cursor-pointer select-none group shrink-0">
                      <input
                        type="checkbox"
                        checked={isSpoiler}
                        onChange={(e) => setIsSpoiler(e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        className={`w-6 h-3.5 rounded-full p-0.5 transition-colors flex items-center ${
                          isSpoiler ? 'bg-amber-400 justify-end' : 'bg-surface-container-high justify-start'
                        }`}
                      >
                        <div
                          className={`w-2.5 h-2.5 rounded-full ${
                            isSpoiler ? 'bg-slate-950' : 'bg-slate-400'
                          }`}
                        />
                      </div>
                      <span
                        className={`text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          isSpoiler ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      >
                        Spoil <span className="hidden sm:inline">(Tiết lộ nội dung)</span>
                      </span>
                    </label>

                    <span className="text-[10px] sm:text-[11px] text-slate-500 font-mono whitespace-nowrap shrink-0">
                      {commentContent.length} / 1000
                    </span>
                  </div>

                  {!user ? (
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[11px] sm:text-xs font-bold hover:brightness-110 transition-all shrink-0"
                    >
                      Đăng nhập
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submittingComment || !commentContent.trim()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-slate-950 bg-gradient-to-r from-primary-container to-secondary hover:brightness-110 disabled:opacity-40 transition-all shrink-0"
                    >
                      {submittingComment ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <span>Gửi</span>
                          <Send className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  )}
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

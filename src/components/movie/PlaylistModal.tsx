'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, ListVideo, Plus, Check, Loader2, AlertCircle, Lock, Globe } from 'lucide-react';
import {
  getPlaylistsApi,
  createPlaylistApi,
  addMovieToPlaylistApi,
  removeMovieFromPlaylistApi,
} from '@/lib/api';
import { PlaylistItem } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage } from '@/lib/movie-utils';

interface PlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  movieId: string;
  movieName: string;
}

function playlistContainsMovie(playlist: PlaylistItem, movieId: string): boolean {
  if (Array.isArray(playlist.movie_ids) && playlist.movie_ids.includes(movieId)) {
    return true;
  }
  if (Array.isArray(playlist.movies)) {
    return playlist.movies.some((m) => m._id === movieId);
  }
  return false;
}

export default function PlaylistModal({
  isOpen,
  onClose,
  movieId,
  movieName,
}: PlaylistModalProps) {
  const { user, token, openAuthModal } = useAuth();
  const [playlists, setPlaylists] = useState<PlaylistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newPublic, setNewPublic] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPlaylists = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getPlaylistsApi(token);
      setPlaylists(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Không thể tải danh sách phát.'));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && token) {
      const t = window.setTimeout(() => {
        void loadPlaylists();
      }, 0);
      return () => window.clearTimeout(t);
    }
  }, [isOpen, token, loadPlaylists]);

  if (!isOpen) return null;

  const handleToggleMovie = async (playlist: PlaylistItem) => {
    if (!token) {
      openAuthModal('login');
      return;
    }
    setBusyId(playlist._id);
    setError(null);
    try {
      const exists = playlistContainsMovie(playlist, movieId);
      const updated = exists
        ? await removeMovieFromPlaylistApi(token, playlist._id, movieId)
        : await addMovieToPlaylistApi(token, playlist._id, movieId);
      setPlaylists((prev) =>
        prev.map((p) => (p._id === playlist._id ? { ...p, ...updated } : p))
      );
    } catch (err) {
      setError(extractErrorMessage(err, 'Không thể cập nhật danh sách phát.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      openAuthModal('login');
      return;
    }
    const trimmed = newName.trim();
    if (!trimmed) return;

    setCreating(true);
    setError(null);
    try {
      const created = await createPlaylistApi(token, {
        name: trimmed,
        is_public: newPublic,
      });
      if (created && created._id) {
        const withMovie = await addMovieToPlaylistApi(token, created._id, movieId).catch(
          () => created
        );
        setPlaylists((prev) => [withMovie, ...prev]);
        setNewName('');
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Không thể tạo danh sách phát.'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="playlist-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl glass-panel border border-primary/25 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-primary/15 bg-surface-container/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <ListVideo className="w-5 h-5 text-secondary shrink-0" />
            <div className="min-w-0">
              <h3 id="playlist-modal-title" className="text-base font-bold text-white">
                Thêm vào danh sách phát
              </h3>
              <p className="text-xs text-outline truncate">{movieName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-highest text-slate-400 hover:text-white flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {!user || !token ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-sm text-slate-300">
                Vui lòng đăng nhập để lưu phim vào danh sách phát cá nhân.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAuthModal('login');
                }}
                className="px-5 py-2 rounded-xl bg-primary-container text-[#0b0f10] text-xs font-bold"
              >
                Đăng nhập ngay
              </button>
            </div>
          ) : (
            <>
              {error && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Create new playlist */}
              <form onSubmit={handleCreatePlaylist} className="space-y-2 pb-3 border-b border-surface-variant/30">
                <label htmlFor="new-playlist-name" className="text-xs font-semibold text-outline block">
                  Tạo danh sách mới &amp; thêm phim
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="new-playlist-name"
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="VD: Phim cuối tuần, Cày đêm..."
                    className="flex-1 h-10 px-3 rounded-xl glass-input text-xs text-slate-100 placeholder-slate-500"
                  />
                  <button
                    type="submit"
                    disabled={creating || !newName.trim()}
                    className="h-10 px-3.5 rounded-xl bg-primary-container text-[#0b0f10] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                  >
                    {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    <span>Tạo</span>
                  </button>
                </div>
                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newPublic}
                    onChange={(e) => setNewPublic(e.target.checked)}
                    className="accent-primary"
                  />
                  <span>Công khai danh sách này</span>
                </label>
              </form>

              {/* Existing playlists */}
              {loading ? (
                <div className="py-6 flex justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
              ) : playlists.length === 0 ? (
                <p className="text-xs text-outline text-center py-4">
                  Bạn chưa có danh sách phát nào. Hãy tạo danh sách đầu tiên ở trên!
                </p>
              ) : (
                <div className="space-y-2">
                  {playlists.map((pl) => {
                    const included = playlistContainsMovie(pl, movieId);
                    const isBusy = busyId === pl._id;
                    const count = Array.isArray(pl.movies)
                      ? pl.movies.length
                      : Array.isArray(pl.movie_ids)
                      ? pl.movie_ids.length
                      : 0;
                    return (
                      <button
                        key={pl._id}
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleMovie(pl)}
                        className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border transition-all text-left ${
                          included
                            ? 'bg-primary-container/15 border-primary/40 text-white'
                            : 'bg-surface-container/60 border-surface-variant/30 hover:border-primary/30 text-slate-200'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-bold truncate">{pl.name}</span>
                            {pl.is_public ? (
                              <Globe className="w-3 h-3 text-secondary shrink-0" />
                            ) : (
                              <Lock className="w-3 h-3 text-outline shrink-0" />
                            )}
                          </div>
                          <span className="text-[11px] text-outline">{count} phim</span>
                        </div>
                        <div
                          className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                            included ? 'bg-primary-container text-[#0b0f10]' : 'bg-surface-container-highest text-slate-400'
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : included ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

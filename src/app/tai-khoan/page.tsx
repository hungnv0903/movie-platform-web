'use client';

import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Heart,
  Clock,
  User as UserIcon,
  Bell,
  Trash2,
  Play,
  CheckCircle2,
  Lock,
  Camera,
  LogOut,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Loader2,
  ListVideo,
  Plus,
  Globe,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  getUserFavoritesApi,
  getMoviesBySlugs,
  getImageUrl,
  updateUserProfileApi,
  changePasswordApi,
  getPlaylistsApi,
  createPlaylistApi,
  updatePlaylistApi,
  deletePlaylistApi,
  removeMovieFromPlaylistApi,
  getNotificationsApi,
  markNotificationReadApi,
  markAllNotificationsReadApi,
  deleteNotificationApi,
  deleteMyAccountApi,
} from '@/lib/api';
import { extractErrorMessage } from '@/lib/movie-utils';
import { Movie, NotificationItem, PlaylistItem } from '@/lib/types';
import MovieCard from '@/components/common/MovieCard';
import AvatarPickerModal from '@/components/account/AvatarPickerModal';

type TabType = 'account' | 'favorites' | 'playlists' | 'resume' | 'notifications';

const VALID_TABS: TabType[] = ['account', 'favorites', 'playlists', 'resume', 'notifications'];

function formatSeconds(secs: number): string {
  if (!secs || Number.isNaN(secs)) return '00:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function AccountPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get('tab') as TabType | null;

  const {
    user,
    token,
    logout,
    openAuthModal,
    favorites,
    watchHistory,
    removeWatchHistory,
    clearWatchHistory,
    refreshUser,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>(() =>
    urlTab && VALID_TABS.includes(urlTab) ? urlTab : 'account'
  );

  // Follow URL tab changes when user clicks header links while already on /tai-khoan
  const prevUrlTabRef = useRef<TabType | null>(urlTab);
  useEffect(() => {
    if (urlTab !== prevUrlTabRef.current) {
      prevUrlTabRef.current = urlTab;
      if (urlTab && VALID_TABS.includes(urlTab)) {
        const t = window.setTimeout(() => setActiveTab(urlTab), 0);
        return () => window.clearTimeout(t);
      }
    }
  }, [urlTab]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // Favorite movies (reuse GET /users/me/favorites when logged in)
  const [favoriteMovies, setFavoriteMovies] = useState<Movie[]>([]);
  const [loadingFavs, setLoadingFavs] = useState(false);

  useEffect(() => {
    if (activeTab !== 'favorites') return;
    let cancelled = false;
    const loadFavs = async () => {
      setLoadingFavs(true);
      try {
        if (token) {
          const movies = await getUserFavoritesApi(token);
          if (!cancelled) setFavoriteMovies(Array.isArray(movies) ? movies : []);
        } else if (favorites.length > 0) {
          const movies = await getMoviesBySlugs(favorites);
          if (!cancelled) setFavoriteMovies(movies);
        } else if (!cancelled) {
          setFavoriteMovies([]);
        }
      } catch {
        if (!cancelled) setFavoriteMovies([]);
      } finally {
        if (!cancelled) setLoadingFavs(false);
      }
    };
    void loadFavs();
    return () => {
      cancelled = true;
    };
  }, [activeTab, token, favorites]);

  // Playlists state
  const [playlists, setPlaylists] = useState<PlaylistItem[]>([]);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [playlistMsg, setPlaylistMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [newPlName, setNewPlName] = useState('');
  const [newPlPublic, setNewPlPublic] = useState(true);
  const [creatingPl, setCreatingPl] = useState(false);
  const [editingPlId, setEditingPlId] = useState<string | null>(null);
  const [editingPlName, setEditingPlName] = useState('');
  const [confirmDeletePlId, setConfirmDeletePlId] = useState<string | null>(null);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notifError, setNotifError] = useState<string | null>(null);

  // Self-service account deletion state
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!token) {
      setNotifications([]);
      setUnreadNotifications(0);
      return;
    }
    setLoadingNotifications(true);
    setNotifError(null);
    try {
      const res = await getNotificationsApi(token, 1, 30);
      setNotifications(Array.isArray(res?.items) ? res.items : []);
      setUnreadNotifications(typeof res?.unreadCount === 'number' ? res.unreadCount : 0);
    } catch (err) {
      setNotifError(extractErrorMessage(err, 'Không thể tải thông báo.'));
    } finally {
      setLoadingNotifications(false);
    }
  }, [token]);

  useEffect(() => {
    if (activeTab === 'notifications' && token) {
      const t = window.setTimeout(() => {
        void loadNotifications();
      }, 0);
      return () => window.clearTimeout(t);
    }
  }, [activeTab, token, loadNotifications]);

  const handleMarkNotificationRead = async (id: string) => {
    if (!token) return;
    try {
      await markNotificationReadApi(token, id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, is_read: true } : n)));
      setUnreadNotifications((prev) => Math.max(0, prev - 1));
      window.dispatchEvent(new Event('notifications-updated'));
    } catch {
      // Ignore transient errors
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    if (!token) return;
    try {
      await markAllNotificationsReadApi(token);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadNotifications(0);
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (err) {
      setNotifError(extractErrorMessage(err, 'Không thể cập nhật thông báo.'));
    }
  };

  const handleDeleteNotification = async (id: string) => {
    if (!token) return;
    try {
      const target = notifications.find((n) => n._id === id);
      await deleteNotificationApi(token, id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (target && !target.is_read) {
        setUnreadNotifications((prev) => Math.max(0, prev - 1));
      }
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (err) {
      setNotifError(extractErrorMessage(err, 'Không thể xóa thông báo.'));
    }
  };

  const handleDeleteAccount = async () => {
    if (!token || deleteConfirmText.trim().toUpperCase() !== 'XOA') return;
    setIsDeletingAccount(true);
    setDeleteAccountError(null);
    try {
      await deleteMyAccountApi(token);
      logout();
      router.push('/');
    } catch (err) {
      setDeleteAccountError(extractErrorMessage(err, 'Không thể xóa tài khoản lúc này.'));
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const loadPlaylists = useCallback(async () => {
    if (!token) {
      setPlaylists([]);
      return;
    }
    setLoadingPlaylists(true);
    try {
      const data = await getPlaylistsApi(token);
      setPlaylists(Array.isArray(data) ? data : []);
    } catch (err) {
      setPlaylistMsg({ type: 'error', text: extractErrorMessage(err, 'Không thể tải danh sách phát.') });
    } finally {
      setLoadingPlaylists(false);
    }
  }, [token]);

  useEffect(() => {
    if (activeTab === 'playlists') {
      const t = window.setTimeout(() => {
        void loadPlaylists();
      }, 0);
      return () => window.clearTimeout(t);
    }
  }, [activeTab, loadPlaylists]);

  const handleCreatePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      openAuthModal('login');
      return;
    }
    const trimmed = newPlName.trim();
    if (!trimmed) return;
    setCreatingPl(true);
    setPlaylistMsg(null);
    try {
      const created = await createPlaylistApi(token, { name: trimmed, is_public: newPlPublic });
      setPlaylists((prev) => [created, ...prev]);
      setNewPlName('');
      setPlaylistMsg({ type: 'success', text: `Đã tạo danh sách "${trimmed}".` });
    } catch (err) {
      setPlaylistMsg({ type: 'error', text: extractErrorMessage(err, 'Không thể tạo danh sách phát.') });
    } finally {
      setCreatingPl(false);
    }
  };

  const handleRenamePlaylist = async (pl: PlaylistItem) => {
    if (!token) return;
    const trimmed = editingPlName.trim();
    if (!trimmed) return;
    setPlaylistMsg(null);
    try {
      const updated = await updatePlaylistApi(token, pl._id, { name: trimmed });
      setPlaylists((prev) => prev.map((p) => (p._id === pl._id ? { ...p, ...updated } : p)));
      setEditingPlId(null);
      setPlaylistMsg({ type: 'success', text: 'Đã đổi tên danh sách phát.' });
    } catch (err) {
      setPlaylistMsg({ type: 'error', text: extractErrorMessage(err, 'Không thể cập nhật danh sách phát.') });
    }
  };

  const handleTogglePlaylistPublic = async (pl: PlaylistItem) => {
    if (!token) return;
    setPlaylistMsg(null);
    try {
      const updated = await updatePlaylistApi(token, pl._id, { is_public: !pl.is_public });
      setPlaylists((prev) => prev.map((p) => (p._id === pl._id ? { ...p, ...updated } : p)));
    } catch (err) {
      setPlaylistMsg({ type: 'error', text: extractErrorMessage(err, 'Không thể đổi trạng thái hiển thị.') });
    }
  };

  const handleDeletePlaylist = async (plId: string) => {
    if (!token) return;
    setPlaylistMsg(null);
    try {
      await deletePlaylistApi(token, plId);
      setPlaylists((prev) => prev.filter((p) => p._id !== plId));
      setConfirmDeletePlId(null);
      setPlaylistMsg({ type: 'success', text: 'Đã xóa danh sách phát.' });
    } catch (err) {
      setPlaylistMsg({ type: 'error', text: extractErrorMessage(err, 'Không thể xóa danh sách phát.') });
    }
  };

  const handleRemoveMovieFromPlaylist = async (plId: string, movieId: string) => {
    if (!token) return;
    setPlaylistMsg(null);
    try {
      const updated = await removeMovieFromPlaylistApi(token, plId, movieId);
      setPlaylists((prev) => prev.map((p) => (p._id === plId ? { ...p, ...updated } : p)));
    } catch (err) {
      setPlaylistMsg({ type: 'error', text: extractErrorMessage(err, 'Không thể xóa phim khỏi danh sách.') });
    }
  };

  // Avatar Modal state
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  // Profile Form state (initialized from user; reset via key when user changes)
  const [username, setUsername] = useState(user?.username || '');
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const prevUserIdRef = useRef<string | undefined>(user?._id);
  useEffect(() => {
    if (user && user._id !== prevUserIdRef.current) {
      prevUserIdRef.current = user._id;
      const t = window.setTimeout(() => {
        setUsername(user.username || '');
        setName(user.name || '');
        setEmail(user.email || '');
      }, 0);
      return () => window.clearTimeout(t);
    }
  }, [user]);

  // Password Form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleOpenAvatarModal = () => {
    if (!user || !token) {
      openAuthModal('login');
      return;
    }
    setAvatarModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !token) {
      openAuthModal('login');
      return;
    }

    setIsUpdatingProfile(true);
    setProfileMsg(null);

    try {
      const res = await updateUserProfileApi(token, { username, name, email });
      if (res && res.statusCode && res.statusCode >= 400) {
        const msg = Array.isArray(res.message) ? res.message.join(', ') : res.message;
        setProfileMsg({ type: 'error', text: msg || 'Cập nhật tài khoản thất bại.' });
        return;
      }
      await refreshUser();
      setProfileMsg({ type: 'success', text: 'Cập nhật thông tin tài khoản thành công!' });
    } catch (err: unknown) {
      setProfileMsg({ type: 'error', text: extractErrorMessage(err, 'Có lỗi xảy ra khi cập nhật.') });
    } finally {
      setIsUpdatingProfile(false);
      window.setTimeout(() => setProfileMsg(null), 3500);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !token) {
      openAuthModal('login');
      return;
    }
    if (!currentPassword) {
      setPasswordMsg({ type: 'error', text: 'Vui lòng nhập mật khẩu hiện tại.' });
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
      return;
    }

    setIsChangingPassword(true);
    setPasswordMsg(null);

    try {
      const res = await changePasswordApi(token, { currentPassword, newPassword });
      if (res && res.success === false) {
        setPasswordMsg({
          type: 'error',
          text: res.message || 'Mật khẩu hiện tại không đúng hoặc không thể đổi mật khẩu.',
        });
        return;
      }
      setPasswordMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setPasswordMsg({ type: 'error', text: extractErrorMessage(err, 'Có lỗi xảy ra khi đổi mật khẩu.') });
    } finally {
      setIsChangingPassword(false);
      window.setTimeout(() => setPasswordMsg(null), 4000);
    }
  };

  return (
    <div className="flex-grow py-8 md:py-12 px-4 sm:px-6 lg:px-8 w-full">
      <div className="max-w-6xl mx-auto">
        {/* Top Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-xs text-outline font-medium">
          <Link href="/" className="hover:text-primary transition-colors">
            Trang chủ
          </Link>
          <span>/</span>
          <span className="text-primary font-medium">
            {activeTab === 'account' && 'Cài đặt tài khoản'}
            {activeTab === 'favorites' && 'Phim yêu thích'}
            {activeTab === 'playlists' && 'Danh sách phát'}
            {activeTab === 'resume' && 'Lịch sử xem tiếp'}
            {activeTab === 'notifications' && 'Thông báo'}
          </span>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* SidebarNav */}
          <aside className="lg:col-span-4 xl:col-span-4 space-y-6">
            <div className="glass-panel rounded-2xl p-5 shadow-xl shadow-black/40 flex flex-col justify-between min-h-[540px]">
              <div>
                <h2 className="text-lg font-bold text-white tracking-wide mb-6 pb-3 border-b border-primary/15 flex items-center gap-2.5">
                  <span className="w-1.5 h-4 rounded-full bg-gradient-to-b from-primary to-primary-container inline-block" />
                  Quản lý tài khoản
                </h2>

                <nav className="space-y-1.5 text-sm font-medium">
                  <button
                    type="button"
                    onClick={() => handleTabChange('favorites')}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl border transition-colors ${
                      activeTab === 'favorites'
                        ? 'text-amber-400 font-semibold bg-primary-container/15 border-amber-400/30 shadow-[0_0_20px_-3px_rgba(251,191,36,0.35)]'
                        : 'text-slate-300 hover:text-white hover:bg-primary-container/10 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Heart
                        className={`w-5 h-5 ${activeTab === 'favorites' ? 'text-amber-400' : 'text-slate-400'}`}
                      />
                      <span>Yêu thích</span>
                    </div>
                    {favorites.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300">
                        {favorites.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange('playlists')}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl border transition-colors ${
                      activeTab === 'playlists'
                        ? 'text-amber-400 font-semibold bg-primary-container/15 border-amber-400/30 shadow-[0_0_20px_-3px_rgba(251,191,36,0.35)]'
                        : 'text-slate-300 hover:text-white hover:bg-primary-container/10 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ListVideo
                        className={`w-5 h-5 ${activeTab === 'playlists' ? 'text-amber-400' : 'text-slate-400'}`}
                      />
                      <span>Danh sách phát</span>
                    </div>
                    {playlists.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-secondary/20 text-secondary">
                        {playlists.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange('resume')}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl border transition-colors ${
                      activeTab === 'resume'
                        ? 'text-amber-400 font-semibold bg-primary-container/15 border-amber-400/30 shadow-[0_0_20px_-3px_rgba(251,191,36,0.35)]'
                        : 'text-slate-300 hover:text-white hover:bg-primary-container/10 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Clock
                        className={`w-5 h-5 ${activeTab === 'resume' ? 'text-amber-400' : 'text-slate-400'}`}
                      />
                      <span>Xem tiếp</span>
                    </div>
                    {watchHistory.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-300">
                        {watchHistory.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange('notifications')}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl border transition-colors ${
                      activeTab === 'notifications'
                        ? 'text-amber-400 font-semibold bg-primary-container/15 border-amber-400/30 shadow-[0_0_20px_-3px_rgba(251,191,36,0.35)]'
                        : 'text-slate-300 hover:text-white hover:bg-primary-container/10 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Bell
                        className={`w-5 h-5 ${activeTab === 'notifications' ? 'text-amber-400' : 'text-slate-400'}`}
                      />
                      <span>Thông báo</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange('account')}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl border transition-colors ${
                      activeTab === 'account'
                        ? 'text-amber-400 font-semibold bg-primary-container/15 border-amber-400/30 shadow-[0_0_20px_-3px_rgba(251,191,36,0.35)]'
                        : 'text-slate-300 hover:text-white hover:bg-primary-container/10 border-transparent'
                    }`}
                  >
                    <UserIcon
                      className={`w-5 h-5 ${activeTab === 'account' ? 'text-amber-400' : 'text-slate-400'}`}
                    />
                    <span className="tracking-wide">Tài khoản</span>
                  </button>
                </nav>
              </div>

              {/* Mini Profile Card */}
              <div className="mt-8 pt-6 border-t border-primary/15">
                {user ? (
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full ring-2 ring-primary/40 bg-surface-container-highest flex items-center justify-center overflow-hidden shrink-0 font-bold text-white text-base">
                        {user.avatar ? (
                          <SmartImage
                            src={getImageUrl(user.avatar)}
                            alt={user.name || user.username}
                            width={48}
                            height={48}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          user.username?.charAt(0).toUpperCase() || 'U'
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white truncate">{user.name || user.username}</p>
                        <p className="text-xs text-slate-400 truncate">{user.email}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={logout}
                      className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-300 hover:text-rose-100 bg-rose-950/25 hover:bg-rose-900/40 border border-rose-600/30 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Thoát</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-center space-y-3">
                    <p className="text-xs text-slate-400">Đăng nhập để đồng bộ thông tin và lịch sử xem phim</p>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-bold shadow-[0_0_15px_rgba(251,191,36,0.3)] hover:brightness-110 transition-all"
                    >
                      Đăng nhập / Đăng ký
                    </button>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Content Area */}
          <section className="lg:col-span-8 xl:col-span-8 space-y-8">
            {/* TAB: TÀI KHOẢN */}
            {activeTab === 'account' && (
              <div className="space-y-8">
                {!user && (
                  <div className="glass-panel rounded-2xl p-5 border border-amber-400/30 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h2 className="text-sm sm:text-base font-bold text-white">
                        Bạn chưa đăng nhập tài khoản
                      </h2>
                      <p className="text-xs text-slate-400">
                        Vui lòng đăng nhập để chỉnh sửa hồ sơ cá nhân, đổi ảnh đại diện và mật khẩu.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-bold"
                    >
                      Đăng nhập ngay
                    </button>
                  </div>
                )}

                <div className="glass-panel rounded-2xl p-4 sm:p-8 shadow-xl shadow-black/40">
                  <h1 className="text-lg sm:text-2xl font-bold text-white tracking-tight mb-5 sm:mb-6 flex items-center gap-3">
                    <span className="w-2 h-6 rounded-full bg-primary-container shadow-[0_0_16px_rgba(160,120,255,0.4)]" />
                    Thông tin tài khoản
                  </h1>

                  {profileMsg && (
                    <div
                      className={`mb-6 p-4 rounded-xl flex items-center gap-3 text-sm font-semibold ${
                        profileMsg.type === 'success'
                          ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                          : 'bg-rose-950/60 border border-rose-500/40 text-rose-300'
                      }`}
                    >
                      {profileMsg.type === 'success' ? (
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                      ) : (
                        <AlertCircle className="w-5 h-5 shrink-0" />
                      )}
                      <span>{profileMsg.text}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-4 mb-8">
                    <div className="relative group cursor-pointer" onClick={handleOpenAvatarModal}>
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full ring-2 ring-primary/60 p-0.5 bg-[#0b0f10] shadow-[0_0_20px_rgba(160,120,255,0.3)] flex items-center justify-center overflow-hidden">
                        {user?.avatar ? (
                          <SmartImage
                            src={getImageUrl(user.avatar)}
                            alt={user.name || user.username}
                            width={80}
                            height={80}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full rounded-full bg-slate-800 flex items-center justify-center font-bold text-2xl text-primary">
                            {user?.username?.charAt(0).toUpperCase() || 'U'}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenAvatarModal();
                        }}
                        aria-label="Đổi ảnh đại diện"
                        className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all"
                      >
                        <Camera className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
                        {user?.name || user?.username || 'Khách truy cập'}
                      </h3>
                      <button
                        type="button"
                        onClick={handleOpenAvatarModal}
                        className="text-xs text-amber-400 hover:underline mt-0.5 inline-flex items-center gap-1 font-medium"
                      >
                        <Sparkles className="w-3 h-3" />
                        Đổi avatar
                      </button>
                      <br />
                      <span className="inline-block mt-1 px-2.5 py-0.5 text-[10px] font-semibold text-primary bg-primary-container/20 border border-primary/30 rounded-full">
                        {user?.role === 'admin' ? 'Quản trị viên (Admin)' : 'Thành viên chuẩn'}
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-semibold text-slate-400 tracking-wider" htmlFor="user-email">
                          Email
                        </label>
                        {user && (
                          <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Đã đăng nhập
                          </span>
                        )}
                      </div>
                      <input
                        id="user-email"
                        type="email"
                        disabled={!user}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Địa chỉ email"
                        className="w-full h-11 sm:h-12 px-4 rounded-xl glass-input text-sm text-slate-100 placeholder-slate-500 font-medium disabled:opacity-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-400 tracking-wider" htmlFor="user-username">
                        Tên đăng nhập
                      </label>
                      <input
                        id="user-username"
                        type="text"
                        disabled={!user}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Nhập tên đăng nhập"
                        className="w-full h-12 px-4 rounded-xl glass-input text-sm text-slate-100 placeholder-slate-500 font-medium disabled:opacity-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-400 tracking-wider" htmlFor="user-name">
                        Tên hiển thị
                      </label>
                      <input
                        id="user-name"
                        type="text"
                        disabled={!user}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nhập tên hiển thị"
                        className="w-full h-12 px-4 rounded-xl glass-input text-sm text-slate-100 placeholder-slate-500 font-medium disabled:opacity-50"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={!user || isUpdatingProfile}
                        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.35)] hover:shadow-lg active:scale-95 disabled:opacity-50 transition-all duration-200"
                      >
                        {isUpdatingProfile ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                            <span>Đang lưu...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-slate-950 font-black" />
                            <span>Lưu thay đổi</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Change Password / Linked Social Providers */}
                <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl shadow-black/40">
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-6 flex items-center gap-3">
                    <span className="w-2 h-6 rounded-full bg-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.4)]" />
                    {user?.has_password === false ? 'Liên kết đăng nhập' : 'Đổi mật khẩu'}
                  </h2>

                  {Array.isArray(user?.auth_providers) && user.auth_providers.length > 0 && (
                    <div className="mb-6 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400 mr-1">
                        Đã liên kết:
                      </span>
                      {user.auth_providers.map((ap) => (
                        <span
                          key={`${ap.provider}-${ap.provider_id}`}
                          className="px-2.5 py-1 rounded-full text-xs font-bold capitalize bg-primary-container/20 text-primary border border-primary/30"
                        >
                          {ap.provider}
                        </span>
                      ))}
                    </div>
                  )}

                  {user?.has_password === false ? (
                    <div className="p-4 rounded-xl bg-surface-container/60 border border-surface-variant/30 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Tài khoản này đang đăng nhập bằng mạng xã hội và chưa đặt mật khẩu cục bộ. Bạn có thể tiếp tục sử dụng nút đăng nhập mạng xã hội tương ứng.
                    </div>
                  ) : (
                    <>
                      {passwordMsg && (
                        <div
                          className={`mb-6 p-4 rounded-xl flex items-center gap-3 text-sm font-semibold ${
                            passwordMsg.type === 'success'
                              ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                              : 'bg-rose-950/60 border border-rose-500/40 text-rose-300'
                          }`}
                        >
                          {passwordMsg.type === 'success' ? (
                            <CheckCircle2 className="w-5 h-5 shrink-0" />
                          ) : (
                            <AlertCircle className="w-5 h-5 shrink-0" />
                          )}
                          <span>{passwordMsg.text}</span>
                        </div>
                      )}

                      <form onSubmit={handleChangePassword} className="space-y-5">
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-400 tracking-wider" htmlFor="current-password">
                        Mật khẩu hiện tại
                      </label>
                      <input
                        id="current-password"
                        type="password"
                        disabled={!user}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Nhập mật khẩu hiện tại"
                        className="w-full h-12 px-4 rounded-xl glass-input text-sm text-slate-100 placeholder-slate-500 disabled:opacity-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-400 tracking-wider" htmlFor="new-password">
                        Mật khẩu mới
                      </label>
                      <input
                        id="new-password"
                        type="password"
                        disabled={!user}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Ít nhất 6 ký tự"
                        className="w-full h-12 px-4 rounded-xl glass-input text-sm text-slate-100 placeholder-slate-500 disabled:opacity-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-400 tracking-wider" htmlFor="confirm-password">
                        Xác nhận mật khẩu mới
                      </label>
                      <input
                        id="confirm-password"
                        type="password"
                        disabled={!user}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Nhập lại mật khẩu mới"
                        className="w-full h-12 px-4 rounded-xl glass-input text-sm text-slate-100 placeholder-slate-500 disabled:opacity-50"
                      />
                    </div>

                    <div className="pt-3">
                      <button
                        type="submit"
                        disabled={!user || isChangingPassword}
                        className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.35)] hover:shadow-lg active:scale-95 disabled:opacity-50 transition-all duration-200"
                      >
                        {isChangingPassword ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                            <span>Đang xử lý...</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4 text-slate-950" />
                            <span>Đổi mật khẩu</span>
                          </>
                        )}
                      </button>
                    </div>
                      </form>
                    </>
                  )}
                </div>

                {/* Danger Zone: Self-service account deletion */}
                {user && (
                  <div className="mt-10 pt-8 border-t border-rose-500/20">
                    <h2 className="text-base font-bold text-rose-300 flex items-center gap-2 mb-2">
                      <AlertCircle className="w-4 h-4 text-rose-400" />
                      <span>Vùng nguy hiểm — Xóa tài khoản</span>
                    </h2>
                    <p className="text-xs text-slate-400 mb-4 max-w-xl">
                      Hành động này sẽ xóa vĩnh viễn tài khoản cùng toàn bộ danh sách phát, đánh giá, lịch sử xem và thông báo của bạn. Không thể hoàn tác.
                    </p>
                    {deleteAccountError && (
                      <div className="mb-3 p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{deleteAccountError}</span>
                      </div>
                    )}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 max-w-md">
                      <input
                        type="text"
                        value={deleteConfirmText}
                        onChange={(e) => setDeleteConfirmText(e.target.value)}
                        placeholder="Nhập XOA để xác nhận"
                        aria-label="Xác nhận xóa tài khoản"
                        className="w-full sm:flex-1 min-w-0 h-11 px-4 rounded-xl glass-input text-sm text-slate-100 placeholder-slate-500 border-rose-500/30 focus:border-rose-400"
                      />
                      <button
                        type="button"
                        disabled={deleteConfirmText.trim().toUpperCase() !== 'XOA' || isDeletingAccount}
                        onClick={() => void handleDeleteAccount()}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        {isDeletingAccount ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                        <span>Xóa tài khoản</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: PHIM YÊU THÍCH */}
            {activeTab === 'favorites' && (
              <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl shadow-black/40">
                <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-primary/15">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-6 rounded-full bg-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.4)]" />
                    <h1 className="text-xl sm:text-2xl font-bold text-white">Phim yêu thích</h1>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                    {favoriteMovies.length} phim
                  </span>
                </div>

                {loadingFavs ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="aspect-[2/3] rounded-xl bg-surface-container animate-pulse" />
                    ))}
                  </div>
                ) : favoriteMovies.length === 0 ? (
                  <div className="py-16 text-center flex flex-col items-center justify-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center text-slate-400">
                      <Heart className="w-8 h-8 opacity-60" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Chưa có phim yêu thích</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        Nhấn vào biểu tượng trái tim trên các bộ phim để lưu lại danh sách các tác phẩm bạn muốn theo dõi.
                      </p>
                    </div>
                    <Link
                      href="/"
                      className="mt-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-bold hover:scale-105 transition-all"
                    >
                      Khám phá phim ngay
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {favoriteMovies.map((movie) => (
                      <MovieCard key={movie._id || movie.slug} movie={movie} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: DANH SÁCH PHÁT (PLAYLISTS CRUD) */}
            {activeTab === 'playlists' && (
              <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl shadow-black/40 space-y-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-primary/15">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-6 rounded-full bg-secondary shadow-[0_0_16px_rgba(76,215,246,0.4)]" />
                    <h1 className="text-xl sm:text-2xl font-bold text-white">Danh sách phát</h1>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-secondary/15 text-secondary border border-secondary/30">
                    {playlists.length} danh sách
                  </span>
                </div>

                {!user || !token ? (
                  <div className="py-12 text-center space-y-4">
                    <ListVideo className="w-12 h-12 text-outline/50 mx-auto" />
                    <p className="text-sm text-slate-300">
                      Vui lòng đăng nhập để tạo và quản lý danh sách phát phim cá nhân.
                    </p>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-bold"
                    >
                      Đăng nhập ngay
                    </button>
                  </div>
                ) : (
                  <>
                    {playlistMsg && (
                      <div
                        className={`p-3.5 rounded-xl flex items-center gap-2 text-xs font-semibold ${
                          playlistMsg.type === 'success'
                            ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                            : 'bg-rose-950/60 border border-rose-500/40 text-rose-300'
                        }`}
                      >
                        {playlistMsg.type === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 shrink-0" />
                        )}
                        <span>{playlistMsg.text}</span>
                      </div>
                    )}

                    {/* Create Playlist Form */}
                    <form
                      onSubmit={handleCreatePlaylist}
                      className="p-4 rounded-xl bg-surface-container/60 border border-surface-variant/30 flex flex-wrap items-center gap-3"
                    >
                      <input
                        type="text"
                        value={newPlName}
                        onChange={(e) => setNewPlName(e.target.value)}
                        placeholder="Tên danh sách phát mới..."
                        className="w-full sm:flex-1 min-w-0 h-10 px-3 rounded-xl glass-input text-xs sm:text-sm text-white placeholder-slate-500"
                      />
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newPlPublic}
                          onChange={(e) => setNewPlPublic(e.target.checked)}
                          className="accent-primary"
                        />
                        <span>Công khai</span>
                      </label>
                      <button
                        type="submit"
                        disabled={creatingPl || !newPlName.trim()}
                        className="h-10 px-4 rounded-xl bg-primary-container text-[#0b0f10] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {creatingPl ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                        <span>Tạo danh sách</span>
                      </button>
                    </form>

                    {loadingPlaylists ? (
                      <div className="py-10 flex justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                      </div>
                    ) : playlists.length === 0 ? (
                      <div className="py-12 text-center space-y-2">
                        <ListVideo className="w-10 h-10 text-outline/50 mx-auto" />
                        <h3 className="text-sm font-bold text-white">Chưa có danh sách phát nào</h3>
                        <p className="text-xs text-slate-400">
                          Tạo danh sách mới ở trên hoặc bấm &ldquo;Thêm vào danh sách&rdquo; trên trang chi tiết phim.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {playlists.map((pl) => {
                          const movies = Array.isArray(pl.movies) ? pl.movies : [];
                          const isEditing = editingPlId === pl._id;
                          return (
                            <div
                              key={pl._id}
                              className="p-4 rounded-xl bg-surface-container/60 border border-surface-variant/30 space-y-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                  {isEditing ? (
                                    <div className="flex items-center gap-2 flex-1">
                                      <input
                                        type="text"
                                        value={editingPlName}
                                        onChange={(e) => setEditingPlName(e.target.value)}
                                        className="flex-1 h-9 px-3 rounded-lg glass-input text-xs text-white"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => void handleRenamePlaylist(pl)}
                                        className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                                        aria-label="Lưu tên danh sách"
                                      >
                                        <Check className="w-4 h-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingPlId(null)}
                                        className="p-1.5 rounded-lg bg-surface-container-highest text-slate-300 hover:text-white"
                                        aria-label="Hủy đổi tên"
                                      >
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>
                                  ) : (
                                    <>
                                      <h3 className="text-sm sm:text-base font-bold text-white truncate">
                                        {pl.name}
                                      </h3>
                                      <span className="text-[11px] text-outline shrink-0">
                                        ({movies.length} phim)
                                      </span>
                                    </>
                                  )}
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => void handleTogglePlaylistPublic(pl)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                                      pl.is_public
                                        ? 'bg-secondary/15 text-secondary border-secondary/30'
                                        : 'bg-surface-container-highest text-outline border-surface-variant/40'
                                    }`}
                                  >
                                    {pl.is_public ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                                    <span>{pl.is_public ? 'Công khai' : 'Riêng tư'}</span>
                                  </button>

                                  {!isEditing && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingPlId(pl._id);
                                        setEditingPlName(pl.name);
                                      }}
                                      aria-label="Đổi tên danh sách"
                                      className="p-1.5 rounded-lg bg-surface-container hover:bg-surface-container-highest text-slate-300 hover:text-white"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                  {confirmDeletePlId === pl._id ? (
                                    <div className="flex items-center gap-1.5 bg-rose-950/60 border border-rose-500/40 px-2 py-1 rounded-lg text-[11px]">
                                      <button
                                        type="button"
                                        onClick={() => void handleDeletePlaylist(pl._id)}
                                        className="font-bold text-rose-300 hover:text-white"
                                      >
                                        Xóa
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeletePlId(null)}
                                        className="text-slate-400 hover:text-white"
                                      >
                                        Hủy
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeletePlId(pl._id)}
                                      aria-label="Xóa danh sách"
                                      className="p-1.5 rounded-lg bg-rose-950/30 hover:bg-rose-900/40 text-rose-300"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {movies.length > 0 ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                  {movies.map((m) => (
                                    <div
                                      key={m._id || m.slug}
                                      className="relative group rounded-xl overflow-hidden bg-surface-container-low border border-surface-variant/30"
                                    >
                                      <Link href={`/phim/${m.slug}`} className="block">
                                        <div className="relative aspect-[2/3] w-full overflow-hidden bg-surface-container-highest">
                                          <SmartImage
                                            src={getImageUrl(m.poster_url || m.thumb_url)}
                                            alt={m.name}
                                            fill
                                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                            className="object-cover group-hover:scale-105 transition-transform"
                                          />
                                        </div>
                                        <p className="p-2 text-xs font-semibold text-white truncate">{m.name}</p>
                                      </Link>
                                      <button
                                        type="button"
                                        onClick={() => void handleRemoveMovieFromPlaylist(pl._id, m._id)}
                                        aria-label={`Xóa ${m.name} khỏi danh sách`}
                                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-rose-300 hover:bg-rose-600 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-xs text-outline">Danh sách này chưa có phim nào.</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* TAB: XEM TIẾP */}
            {activeTab === 'resume' && (
              <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl shadow-black/40">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-primary/15">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-6 rounded-full bg-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.4)]" />
                    <h1 className="text-xl sm:text-2xl font-bold text-white">Lịch sử xem tiếp</h1>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30">
                      {watchHistory.length} phim
                    </span>
                  </div>

                  {watchHistory.length > 0 && (
                    confirmClearHistory ? (
                      <div className="flex items-center gap-2 bg-rose-950/60 border border-rose-500/40 px-3 py-1.5 rounded-xl text-xs">
                        <span className="text-rose-200">Xóa toàn bộ?</span>
                        <button
                          type="button"
                          onClick={() => {
                            clearWatchHistory();
                            setConfirmClearHistory(false);
                          }}
                          className="font-bold text-rose-300 hover:text-white"
                        >
                          Đồng ý
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearHistory(false)}
                          className="text-slate-400 hover:text-white"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClearHistory(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-300 hover:text-white bg-rose-950/25 hover:bg-rose-900/40 border border-rose-500/25 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa tất cả</span>
                      </button>
                    )
                  )}
                </div>

                {watchHistory.length === 0 ? (
                  <div className="py-16 text-center flex flex-col items-center justify-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center text-slate-400">
                      <Clock className="w-8 h-8 opacity-60" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Chưa có lịch sử xem phim</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        Khi bạn xem bất kỳ bộ phim nào, tiến trình sẽ được tự động lưu lại tại đây để bạn có thể xem tiếp bất cứ lúc nào.
                      </p>
                    </div>
                    <Link
                      href="/"
                      className="mt-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-bold hover:scale-105 transition-all"
                    >
                      Khám phá phim hay ngay
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {watchHistory.map((item) => (
                      <div
                        key={`${item.movieSlug}-${item.episodeSlug}`}
                        className="glass-panel p-4 rounded-xl flex gap-4 items-center group relative hover:border-primary/40 transition-colors"
                      >
                        <Link
                          href={`/xem-phim/${item.movieSlug}/${item.episodeSlug}`}
                          className="relative w-24 h-32 shrink-0 rounded-lg overflow-hidden bg-surface-container-highest shadow-md"
                        >
                          <SmartImage
                            src={getImageUrl(item.posterUrl)}
                            alt={item.movieName}
                            fill
                            sizes="96px"
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-8 h-8 rounded-full bg-primary-container text-[#0b0f10] flex items-center justify-center shadow-lg">
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            </div>
                          </div>
                          <div className="absolute bottom-0 inset-x-0 bg-black/70 py-0.5 px-1 text-center text-[10px] font-bold text-amber-300">
                            {item.progressPercent}%
                          </div>
                        </Link>

                        <div className="flex-1 min-w-0 flex flex-col justify-between h-full py-1">
                          <div>
                            <Link
                              href={`/xem-phim/${item.movieSlug}/${item.episodeSlug}`}
                              className="text-sm font-bold text-white hover:text-primary transition-colors line-clamp-1"
                            >
                              {item.movieName}
                            </Link>
                            <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                              {item.originName || item.movieName}
                            </p>
                            <span className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-bold rounded-md bg-surface-container text-secondary border border-secondary/20">
                              {item.episodeName || 'Tập 1'}
                            </span>
                          </div>

                          <div className="mt-3">
                            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 font-mono">
                              <span>{formatSeconds(item.currentTime)}</span>
                              <span>{formatSeconds(item.duration)}</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-primary-container"
                                style={{ width: `${Math.max(4, Math.min(100, item.progressPercent))}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-primary/10">
                            <Link
                              href={`/xem-phim/${item.movieSlug}/${item.episodeSlug}`}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-white transition-colors"
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>Xem tiếp</span>
                            </Link>

                            <button
                              type="button"
                              onClick={() => removeWatchHistory(item.movieSlug, item.movieId)}
                              aria-label="Xóa khỏi lịch sử"
                              className="p-1 rounded text-slate-400 hover:text-rose-400 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: THÔNG BÁO (Real DB-backed Notifications) */}
            {activeTab === 'notifications' && (
              <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl shadow-black/40">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-primary/15">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-6 rounded-full bg-secondary shadow-[0_0_16px_rgba(76,215,246,0.4)]" />
                    <h1 className="text-xl sm:text-2xl font-bold text-white">Hộp thư thông báo</h1>
                    {unreadNotifications > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        {unreadNotifications} chưa đọc
                      </span>
                    )}
                  </div>
                  {user && unreadNotifications > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleMarkAllNotificationsRead()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-secondary border border-secondary/25 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Đánh dấu tất cả đã đọc</span>
                    </button>
                  )}
                </div>

                {!user ? (
                  <div className="py-12 text-center space-y-3">
                    <p className="text-sm text-slate-300">Vui lòng đăng nhập để xem thông báo của bạn.</p>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="px-5 py-2 rounded-xl bg-primary-container text-[#0b0f10] text-xs font-bold"
                    >
                      Đăng nhập ngay
                    </button>
                  </div>
                ) : (
                  <>
                    {notifError && (
                      <div className="mb-4 p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{notifError}</span>
                      </div>
                    )}
                    {loadingNotifications ? (
                      <div className="space-y-3">
                        {Array.from({ length: 4 }).map((_, i) => (
                          <div key={i} className="h-20 rounded-xl bg-surface-container animate-pulse" />
                        ))}
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="py-16 text-center flex flex-col items-center justify-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-surface-container flex items-center justify-center text-slate-400">
                          <Bell className="w-8 h-8 opacity-60" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-white">Chưa có thông báo mới</h3>
                          <p className="text-xs text-slate-400 mt-1 max-w-sm">
                            Khi có người trả lời bình luận của bạn hoặc báo lỗi tập phim được xử lý, thông báo sẽ xuất hiện tại đây.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {notifications.map((n) => (
                          <div
                            key={n._id}
                            className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${
                              n.is_read
                                ? 'bg-surface-container/40 border-surface-variant/25'
                                : 'bg-primary-container/10 border-primary/35'
                            }`}
                          >
                            <div
                              className={`w-2.5 h-2.5 mt-1.5 rounded-full shrink-0 ${
                                n.is_read ? 'bg-slate-600' : 'bg-primary shadow-[0_0_8px_rgba(208,188,255,0.8)]'
                              }`}
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-bold text-white">{n.title}</h3>
                                <span className="text-[11px] text-outline">
                                  {n.createdAt ? new Date(n.createdAt).toLocaleString('vi-VN') : ''}
                                </span>
                              </div>
                              <p className="text-xs text-on-surface-variant leading-relaxed">{n.message}</p>
                              {n.link && (
                                <Link
                                  href={n.link}
                                  onClick={() => {
                                    if (!n.is_read) void handleMarkNotificationRead(n._id);
                                  }}
                                  className="inline-block text-xs font-semibold text-primary hover:underline pt-0.5"
                                >
                                  Xem chi tiết →
                                </Link>
                              )}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {!n.is_read && (
                                <button
                                  type="button"
                                  onClick={() => void handleMarkNotificationRead(n._id)}
                                  aria-label="Đánh dấu đã đọc"
                                  className="p-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-secondary"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void handleDeleteNotification(n._id)}
                                aria-label="Xóa thông báo"
                                className="p-1.5 rounded-lg bg-rose-950/30 hover:bg-rose-900/40 text-rose-300"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Avatar Picker Modal */}
      <AvatarPickerModal
        isOpen={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        currentAvatar={user?.avatar}
        onSuccess={() => {
          setProfileMsg({ type: 'success', text: 'Cập nhật ảnh đại diện thành công!' });
          window.setTimeout(() => setProfileMsg(null), 3000);
        }}
      />
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-primary-container border-t-transparent animate-spin" />
        </div>
      }
    >
      <AccountPageContent />
    </Suspense>
  );
}

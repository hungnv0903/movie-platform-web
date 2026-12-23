'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { User, Movie, WatchHistoryItem } from '@/lib/types';
import {
  API_BASE_URL,
  getUserProfileApi,
  getUserFavoritesApi,
  toggleFavoriteApi,
  getRecentWatchHistoryApi,
  updateWatchHistoryApi,
  removeWatchHistoryApi,
  logoutApi,
  refreshAccessTokenApi,
} from '@/lib/api';
import { extractErrorMessage } from '@/lib/movie-utils';

export interface WatchProgressItem {
  movieId?: string;
  movieSlug: string;
  movieName: string;
  originName?: string;
  episodeSlug: string;
  episodeName: string;
  serverName?: string;
  posterUrl?: string;
  currentTime: number;
  duration: number;
  progressPercent: number;
  updatedAt: number;
}

interface AuthResponse {
  access_token?: string;
  message?: string | string[];
  user?: {
    id?: string;
    _id?: string;
    username?: string;
    email?: string;
    name?: string;
    avatar?: string;
    role?: 'user' | 'admin';
  };
  userId?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  authModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  completeOAuthLogin: () => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  favorites: string[];
  toggleFavorite: (movieSlug: string, movieId?: string) => Promise<void>;
  isFavorite: (movieSlug: string) => boolean;
  watchHistory: WatchProgressItem[];
  updateWatchProgress: (item: WatchProgressItem) => void;
  removeWatchHistory: (movieSlug: string, movieId?: string) => void;
  clearWatchHistory: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isValidObjectId(value?: string): boolean {
  return !!value && /^[a-f0-9]{24}$/i.test(value);
}

function mapServerHistoryItem(h: WatchHistoryItem): WatchProgressItem {
  const movieObj: Partial<Movie> =
    h.movie && typeof h.movie === 'object'
      ? h.movie
      : typeof h.movie_id === 'object' && h.movie_id
      ? h.movie_id
      : {};
  const rawMovieId = typeof h.movie_id === 'string' ? h.movie_id : movieObj._id;
  const slug = h.movie_slug || movieObj.slug || rawMovieId || '';
  const progressSeconds = h.progress_seconds || 0;
  const progressPercent = h.progress_percent || 0;
  const duration =
    h.total_duration ||
    (progressSeconds > 0 && progressPercent > 0
      ? Math.round((progressSeconds / Math.max(1, progressPercent)) * 100)
      : progressSeconds);

  const epSlug = h.latest_episode || h.episode_slug || 'tap-1';

  return {
    movieId: movieObj._id || rawMovieId,
    movieSlug: slug,
    movieName: movieObj.name || 'Phim',
    originName: movieObj.origin_name,
    episodeSlug: epSlug,
    episodeName: epSlug,
    serverName: h.server_name,
    posterUrl: movieObj.poster_url || movieObj.thumb_url,
    currentTime: progressSeconds,
    duration,
    progressPercent,
    updatedAt: new Date(h.watched_at || Date.now()).getTime(),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [watchHistory, setWatchHistory] = useState<WatchProgressItem[]>([]);

  const clearAuthStorage = useCallback(() => {
    setUser(null);
    setToken(null);
    setFavorites([]);
    setWatchHistory([]);
    localStorage.removeItem('rophim_access_token');
    localStorage.removeItem('rophim_user');
    localStorage.removeItem('rophim_favorites');
    localStorage.removeItem('rophim_watch_history');
  }, []);

  // Helper to fetch server data when token is available (server is authoritative)
  const syncServerUserData = useCallback(async (authToken: string) => {
    try {
      const [profileRes, favsRes, historyRes] = await Promise.allSettled([
        getUserProfileApi(authToken),
        getUserFavoritesApi(authToken),
        getRecentWatchHistoryApi(authToken, 50),
      ]);

      // 1. Sync User Profile
      if (profileRes.status === 'fulfilled' && profileRes.value) {
        const u = profileRes.value;
        const refreshedUser: User = {
          _id: u._id || u.id || '',
          username: u.username,
          email: u.email,
          name: u.name,
          avatar: u.avatar,
          role: u.role || 'user',
          email_verified: u.email_verified,
          auth_providers: u.auth_providers,
          has_password: u.has_password,
        };
        setUser(refreshedUser);
        localStorage.setItem('rophim_user', JSON.stringify(refreshedUser));
      }

      // 2. Sync Favorites (server is authoritative when logged in)
      if (favsRes.status === 'fulfilled' && Array.isArray(favsRes.value)) {
        const serverFavSlugs = favsRes.value
          .map((f) => f.slug || f._id)
          .filter((s): s is string => Boolean(s));
        const uniqueFavs = Array.from(new Set(serverFavSlugs));
        setFavorites(uniqueFavs);
        localStorage.setItem('rophim_favorites', JSON.stringify(uniqueFavs));
      }

      // 3. Sync Watch History (accept empty server list properly)
      if (historyRes.status === 'fulfilled' && Array.isArray(historyRes.value)) {
        const serverItems = historyRes.value
          .map(mapServerHistoryItem)
          .filter((item) => Boolean(item.movieSlug))
          .sort((a, b) => b.updatedAt - a.updatedAt);
        setWatchHistory(serverItems);
        localStorage.setItem('rophim_watch_history', JSON.stringify(serverItems));
      }
    } catch (err) {
      console.error('Error syncing user data with server:', err);
    }
  }, []);

  // Load initial state from localStorage asynchronously & listen for auth-expired
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedToken = localStorage.getItem('rophim_access_token');
        const savedUser = localStorage.getItem('rophim_user');
        const savedFavs = localStorage.getItem('rophim_favorites');
        const savedHistory = localStorage.getItem('rophim_watch_history');

        if (savedFavs) {
          const parsedFavs = JSON.parse(savedFavs);
          if (Array.isArray(parsedFavs)) setFavorites(parsedFavs);
        }
        if (savedHistory) {
          const parsedHistory = JSON.parse(savedHistory);
          if (Array.isArray(parsedHistory)) setWatchHistory(parsedHistory);
        }
        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser) as User);
          void syncServerUserData(savedToken);
        }
      } catch (e) {
        console.error('Error loading auth from localStorage', e);
      } finally {
        setIsLoading(false);
      }
    }, 0);

    const handleExpired = () => {
      clearAuthStorage();
    };
    const handleRefreshed = (ev: Event) => {
      const nextToken = (ev as CustomEvent<string>).detail;
      if (nextToken) {
        setToken(nextToken);
      }
    };
    window.addEventListener('rophim:auth-expired', handleExpired);
    window.addEventListener('rophim:token-refreshed', handleRefreshed);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('rophim:auth-expired', handleExpired);
      window.removeEventListener('rophim:token-refreshed', handleRefreshed);
    };
  }, [syncServerUserData, clearAuthStorage]);

  const openAuthModal = useCallback((tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const applyAuthSession = useCallback(
    (data: AuthResponse, fallbackEmail: string, fallbackUsername?: string) => {
      const accessToken = data.access_token || '';
      const currentUser: User = {
        _id: data.user?.id || data.user?._id || data.userId || '',
        username: data.user?.username || fallbackUsername || fallbackEmail.split('@')[0],
        email: data.user?.email || fallbackEmail,
        name: data.user?.name,
        avatar: data.user?.avatar,
        role: data.user?.role || 'user',
      };

      setToken(accessToken);
      setUser(currentUser);
      localStorage.setItem('rophim_access_token', accessToken);
      localStorage.setItem('rophim_user', JSON.stringify(currentUser));
      closeAuthModal();

      if (accessToken) {
        void syncServerUserData(accessToken);
      }
    },
    [closeAuthModal, syncServerUserData]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Auth-Client': 'web',
          },
          body: JSON.stringify({ email, password }),
        });

        const data = (await res.json()) as AuthResponse;
        if (!res.ok) {
          const msg = Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Đăng nhập không thành công';
          return { success: false, error: msg };
        }

        applyAuthSession(data, email);
        return { success: true };
      } catch (err: unknown) {
        return { success: false, error: extractErrorMessage(err, 'Lỗi kết nối máy chủ') };
      }
    },
    [applyAuthSession]
  );

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Auth-Client': 'web',
          },
          body: JSON.stringify({ username, email, password }),
        });

        const data = (await res.json()) as AuthResponse;
        if (!res.ok) {
          const msg = Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Đăng ký không thành công';
          return { success: false, error: msg };
        }

        if (data.access_token) {
          applyAuthSession(data, email, username);
          return { success: true };
        }

        return await login(email, password);
      } catch (err: unknown) {
        return { success: false, error: extractErrorMessage(err, 'Lỗi kết nối máy chủ') };
      }
    },
    [applyAuthSession, login]
  );

  const logout = useCallback(() => {
    void logoutApi();
    clearAuthStorage();
  }, [clearAuthStorage]);

  const toggleFavorite = useCallback(async (movieSlug: string, movieId?: string) => {
    setFavorites((prev) => {
      const next = prev.includes(movieSlug)
        ? prev.filter((s) => s !== movieSlug)
        : [movieSlug, ...prev];
      localStorage.setItem('rophim_favorites', JSON.stringify(next));
      return next;
    });

    const savedToken = localStorage.getItem('rophim_access_token');
    if (savedToken && isValidObjectId(movieId)) {
      try {
        await toggleFavoriteApi(savedToken, movieId as string);
      } catch (err) {
        console.error('Error toggling favorite on server:', err);
        // Revert by re-syncing with authoritative server list
        void syncServerUserData(savedToken);
      }
    }
  }, [syncServerUserData]);

  const isFavorite = useCallback(
    (movieSlug: string) => favorites.includes(movieSlug),
    [favorites]
  );

  const updateWatchProgress = useCallback((item: WatchProgressItem) => {
    setWatchHistory((prev) => {
      const filtered = prev.filter((h) => h.movieSlug !== item.movieSlug);
      const next = [item, ...filtered].slice(0, 50);
      localStorage.setItem('rophim_watch_history', JSON.stringify(next));
      return next;
    });

    const savedToken = localStorage.getItem('rophim_access_token');
    if (savedToken) {
      updateWatchHistoryApi(savedToken, {
        movie_id: item.movieId || item.movieSlug,
        episode_slug: item.episodeSlug,
        server_name: item.serverName || 'Default',
        progress_seconds: item.currentTime,
        total_duration: item.duration,
        movie_slug: item.movieSlug,
      }).catch(() => {
        // Silent catch for periodic progress updates
      });
    }
  }, []);

  const removeWatchHistory = useCallback((movieSlug: string, movieId?: string) => {
    setWatchHistory((prev) => {
      const next = prev.filter((h) => h.movieSlug !== movieSlug);
      localStorage.setItem('rophim_watch_history', JSON.stringify(next));
      return next;
    });

    const savedToken = localStorage.getItem('rophim_access_token');
    if (savedToken) {
      removeWatchHistoryApi(savedToken, movieId || movieSlug).catch(() => {});
    }
  }, []);

  const clearWatchHistory = useCallback(() => {
    setWatchHistory([]);
    localStorage.removeItem('rophim_watch_history');

    const savedToken = localStorage.getItem('rophim_access_token');
    if (savedToken) {
      removeWatchHistoryApi(savedToken, 'all').catch(() => {});
    }
  }, []);

  const completeOAuthLogin = useCallback(async () => {
    const newToken = await refreshAccessTokenApi();
    if (!newToken) {
      return { success: false, error: 'Không thể xác thực phiên đăng nhập từ mạng xã hội.' };
    }
    setToken(newToken);
    localStorage.setItem('rophim_access_token', newToken);
    await syncServerUserData(newToken);
    closeAuthModal();
    return { success: true };
  }, [syncServerUserData, closeAuthModal]);

  const refreshUser = useCallback(async () => {
    const savedToken = localStorage.getItem('rophim_access_token');
    if (savedToken) {
      await syncServerUserData(savedToken);
    }
  }, [syncServerUserData]);

  const contextValue = useMemo(
    () => ({
      user,
      token,
      isLoading,
      authModalOpen,
      authModalTab,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      completeOAuthLogin,
      logout,
      favorites,
      toggleFavorite,
      isFavorite,
      watchHistory,
      updateWatchProgress,
      removeWatchHistory,
      clearWatchHistory,
      refreshUser,
    }),
    [
      user,
      token,
      isLoading,
      authModalOpen,
      authModalTab,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      completeOAuthLogin,
      logout,
      favorites,
      toggleFavorite,
      isFavorite,
      watchHistory,
      updateWatchProgress,
      removeWatchHistory,
      clearWatchHistory,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

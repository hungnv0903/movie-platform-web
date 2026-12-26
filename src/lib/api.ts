import {
  Movie,
  Category,
  Country,
  Actor,
  PaginatedResponse,
  CommentItem,
  RatingItem,
  MovieRatingSummary,
  User,
  ApiStatusResponse,
  WatchHistoryItem,
  AvatarType,
  AvatarImage,
  PlaylistItem,
  FilmReportResponse,
  NotificationsResponse,
  NotificationItem,
} from './types';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

export function getImageUrl(path?: string): string {
  if (!path) return 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&auto=format&fit=crop&q=60';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  if (path.startsWith('//')) {
    return `https:${path}`;
  }
  return `https://phimimg.com/upload/vod/${path.replace(/^\//, '')}`;
}

async function parseErrorMessage(res: Response): Promise<string> {
  try {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = (await res.json()) as { message?: string | string[]; error?: string };
      if (Array.isArray(body.message) && body.message.length > 0) {
        return body.message.join(', ');
      }
      if (typeof body.message === 'string' && body.message.trim()) {
        return body.message;
      }
      if (typeof body.error === 'string' && body.error.trim()) {
        return body.error;
      }
    }
  } catch {
    // Fallback below
  }
  return `API error ${res.status}: ${res.statusText}`;
}

let refreshPromise: Promise<string | null> | null = null;

export interface OAuthProviderItem {
  id: 'google' | 'facebook' | 'github';
  name: string;
}

export async function getOAuthProvidersApi(): Promise<{ providers: OAuthProviderItem[] }> {
  return fetchApi<{ providers: OAuthProviderItem[] }>('/auth/oauth/providers', {
    cache: 'no-store',
  });
}

export async function refreshAccessTokenApi(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Auth-Client': 'web',
        },
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { access_token?: string };
      if (data?.access_token) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('rophim_access_token', data.access_token);
          window.dispatchEvent(
            new CustomEvent('rophim:token-refreshed', { detail: data.access_token })
          );
        }
        return data.access_token;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const message = await parseErrorMessage(res);
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

/**
 * Authenticated fetch wrapper that includes cookies, Bearer token,
 * and retries once after refreshing the token on 401.
 */
export async function authFetchApi<T>(
  endpoint: string,
  token?: string | null,
  options?: RequestInit
): Promise<T> {
  const buildHeaders = (bearer?: string | null): Record<string, string> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Auth-Client': 'web',
      ...(options?.headers as Record<string, string> | undefined),
    };
    if (bearer) {
      headers['Authorization'] = `Bearer ${bearer}`;
    }
    return headers;
  };

  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  let res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: buildHeaders(token),
  });

  if (res.status === 401 && typeof window !== 'undefined') {
    const newToken = await refreshAccessTokenApi();
    if (newToken) {
      res = await fetch(url, {
        ...options,
        credentials: 'include',
        headers: buildHeaders(newToken),
      });
    } else {
      window.dispatchEvent(new CustomEvent('rophim:auth-expired'));
    }
  }

  if (!res.ok) {
    const message = await parseErrorMessage(res);
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

export async function getMovies(params: {
  page?: number;
  limit?: number;
  category?: string;
  country?: string;
  type?: string;
  status?: string;
  year?: number;
  sort?: string;
  keyword?: string;
  actor?: string;
  chieurap?: boolean;
  is_public?: boolean;
} = {}): Promise<PaginatedResponse<Movie>> {
  const query = new URLSearchParams();
  if (params.page) query.append('page', String(params.page));
  if (params.limit) query.append('limit', String(params.limit));
  if (params.category) query.append('category', params.category);
  if (params.country) query.append('country', params.country);
  if (params.type) query.append('type', params.type);
  if (params.status) query.append('status', params.status);
  if (params.year) query.append('year', String(params.year));
  if (params.sort) query.append('sort', params.sort);
  if (params.keyword) query.append('keyword', params.keyword);
  if (params.actor) query.append('actor', params.actor);
  if (params.chieurap !== undefined) query.append('chieurap', String(params.chieurap));
  if (params.is_public !== undefined) query.append('is_public', String(params.is_public));

  const qs = query.toString();
  return fetchApi<PaginatedResponse<Movie>>(`/movies${qs ? `?${qs}` : ''}`, {
    next: { revalidate: 60 },
  });
}

export async function getMovieBySlug(slug: string): Promise<Movie> {
  return fetchApi<Movie>(`/movies/${encodeURIComponent(slug)}`, {
    next: { revalidate: 60 },
  });
}

export async function incrementMovieViewApi(slug: string): Promise<{ view?: number }> {
  return fetchApi<{ view?: number }>(`/movies/${encodeURIComponent(slug)}/view`, {
    method: 'POST',
  });
}

export async function getCategories(): Promise<Category[]> {
  const items = await fetchApi<Category[]>('/categories', {
    next: { revalidate: 60 },
  });
  return Array.isArray(items) ? items.filter((item) => item.is_public !== false) : [];
}

export async function getCountries(): Promise<Country[]> {
  const items = await fetchApi<Country[]>('/countries', {
    next: { revalidate: 60 },
  });
  return Array.isArray(items) ? items.filter((item) => item.is_public !== false) : [];
}

export async function searchMovies(keyword: string, page = 1, limit = 24): Promise<PaginatedResponse<Movie>> {
  return fetchApi<PaginatedResponse<Movie>>(
    `/movies/search?keyword=${encodeURIComponent(keyword)}&page=${page}&limit=${limit}`,
    { cache: 'no-store' }
  );
}

export interface HomeSliderResponse {
  mode: 'latest' | 'manual';
  limit: number;
  movie_ids: string[];
  movies: Movie[];
}

export async function getHomeSlider(): Promise<HomeSliderResponse> {
  return fetchApi<HomeSliderResponse>('/sliders/home', {
    next: { revalidate: 10 },
  });
}

export async function getMoviesBySlugs(slugs: string[]): Promise<Movie[]> {
  if (!slugs || slugs.length === 0) return [];
  const results = await Promise.allSettled(
    slugs.slice(0, 50).map((slug) => getMovieBySlug(slug))
  );
  return results
    .filter((r): r is PromiseFulfilledResult<Movie> => r.status === 'fulfilled' && !!r.value)
    .map((r) => r.value);
}

export async function getActors(params: {
  page?: number;
  limit?: number;
  keyword?: string;
  is_public?: boolean;
} = {}): Promise<PaginatedResponse<Actor>> {
  const query = new URLSearchParams();
  if (params.page) query.append('page', String(params.page));
  if (params.limit) query.append('limit', String(params.limit));
  if (params.keyword) query.append('keyword', params.keyword);
  if (params.is_public !== undefined) query.append('is_public', String(params.is_public));

  const qs = query.toString();
  return fetchApi<PaginatedResponse<Actor>>(`/actors${qs ? `?${qs}` : ''}`, {
    next: { revalidate: 60 },
  });
}

export async function getActorBySlug(slug: string): Promise<Actor> {
  return fetchApi<Actor>(`/actors/slug/${encodeURIComponent(slug)}`, {
    next: { revalidate: 60 },
  });
}

export async function getMoviesByActor(actorId: string): Promise<Movie[]> {
  return fetchApi<Movie[]>(`/actors/${encodeURIComponent(actorId)}/movies`, {
    next: { revalidate: 60 },
  });
}

// Auth
export async function logoutApi(): Promise<void> {
  await fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Auth-Client': 'web',
    },
  }).catch(() => {});
}

// User Profile & Account
export async function getUserProfileApi(token: string): Promise<User & { id?: string }> {
  return authFetchApi<User & { id?: string }>('/users/me', token, {
    cache: 'no-store',
  });
}

export async function updateUserProfileApi(
  token: string,
  data: { name?: string; username?: string; email?: string; avatar?: string }
): Promise<User & ApiStatusResponse> {
  return authFetchApi<User & ApiStatusResponse>('/users/me', token, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function changePasswordApi(
  token: string,
  data: { currentPassword: string; newPassword: string }
): Promise<{ success: boolean; message: string }> {
  return authFetchApi<{ success: boolean; message: string }>('/users/me/password', token, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// User Favorites sync
export async function getUserFavoritesApi(token: string): Promise<Movie[]> {
  return authFetchApi<Movie[]>('/users/me/favorites', token, {
    cache: 'no-store',
  });
}

export async function toggleFavoriteApi(
  token: string,
  movieId: string
): Promise<{ success: boolean; is_favorite: boolean; favorites: string[] }> {
  return authFetchApi<{ success: boolean; is_favorite: boolean; favorites: string[] }>(
    `/users/me/favorites/${encodeURIComponent(movieId)}`,
    token,
    { method: 'POST' }
  );
}

// Watch History sync
export async function updateWatchHistoryApi(
  token: string,
  data: {
    movie_id: string;
    episode_slug: string;
    server_name?: string;
    progress_seconds: number;
    total_duration: number;
    movie_slug?: string;
  }
): Promise<WatchHistoryItem> {
  return authFetchApi<WatchHistoryItem>('/watch-history/update', token, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getRecentWatchHistoryApi(token: string, limit = 30): Promise<WatchHistoryItem[]> {
  return authFetchApi<WatchHistoryItem[]>(`/watch-history/recent?limit=${limit}`, token, {
    cache: 'no-store',
  });
}

export async function getWatchHistoryByMovieApi(
  token: string,
  movieId: string
): Promise<WatchHistoryItem | WatchHistoryItem[] | null> {
  return authFetchApi<WatchHistoryItem | WatchHistoryItem[] | null>(
    `/watch-history/film/${encodeURIComponent(movieId)}`,
    token,
    { cache: 'no-store' }
  ).catch(() => null);
}

export async function removeWatchHistoryApi(
  token: string,
  movieIdOrSlug: string,
  episodeSlug?: string
): Promise<ApiStatusResponse> {
  const qs = episodeSlug ? `?episode_slug=${encodeURIComponent(episodeSlug)}` : '';
  return authFetchApi<ApiStatusResponse>(
    `/watch-history/film/${encodeURIComponent(movieIdOrSlug)}${qs}`,
    token,
    { method: 'DELETE' }
  );
}

// Avatars
export async function getAvatarTypesApi(): Promise<AvatarType[]> {
  return fetchApi<AvatarType[]>('/avatars/types', { next: { revalidate: 3600 } }).catch(() => []);
}

export async function getAvatarImagesApi(typeId?: string): Promise<AvatarImage[]> {
  const qs = typeId ? `?type_avatar_id=${encodeURIComponent(typeId)}` : '';
  return fetchApi<AvatarImage[]>(`/avatars/images${qs}`, { next: { revalidate: 3600 } }).catch(() => []);
}

// ==================== COMMENTS API ====================
export async function getCommentsByMovieSlug(movieSlug: string): Promise<CommentItem[]> {
  return fetchApi<CommentItem[]>(`/comments/${encodeURIComponent(movieSlug)}`, {
    cache: 'no-store',
  }).catch(() => []);
}

export async function postCommentApi(
  token: string,
  data: {
    movie_slug: string;
    content: string;
    rating?: number;
    movie_id?: string;
    parent_comment_id?: string;
  }
): Promise<CommentItem> {
  return authFetchApi<CommentItem>('/comments', token, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function likeCommentApi(
  token: string,
  commentId: string
): Promise<{ success: boolean; up_votes: number }> {
  return authFetchApi<{ success: boolean; up_votes: number }>(
    `/comments/${encodeURIComponent(commentId)}/like`,
    token,
    { method: 'POST' }
  );
}

export async function deleteCommentApi(token: string, commentId: string): Promise<{ message: string }> {
  return authFetchApi<{ message: string }>(
    `/comments/${encodeURIComponent(commentId)}`,
    token,
    { method: 'DELETE' }
  );
}

// ==================== RATINGS API ====================
export async function getMovieRatingApi(movieIdOrSlug: string): Promise<MovieRatingSummary> {
  return fetchApi<MovieRatingSummary>(`/ratings/movie/${encodeURIComponent(movieIdOrSlug)}/average`, {
    next: { revalidate: 60 },
  }).catch(() => ({ avgRating: 0, totalRatings: 0 }));
}

export async function getMovieRatingsListApi(movieIdOrSlug: string): Promise<RatingItem[]> {
  return fetchApi<RatingItem[]>(`/ratings/movie/${encodeURIComponent(movieIdOrSlug)}`, {
    cache: 'no-store',
  }).catch(() => []);
}

export async function getUserMovieRatingApi(token: string, movieIdOrSlug: string): Promise<RatingItem | null> {
  return authFetchApi<RatingItem | null>(
    `/ratings/user/${encodeURIComponent(movieIdOrSlug)}`,
    token,
    { cache: 'no-store' }
  ).catch(() => null);
}

export async function submitRatingApi(
  token: string,
  data: { movie_id: string; score: number; content?: string }
): Promise<RatingItem> {
  return authFetchApi<RatingItem>('/ratings', token, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deleteRatingApi(token: string, movieId: string): Promise<ApiStatusResponse> {
  return authFetchApi<ApiStatusResponse>(`/ratings/${encodeURIComponent(movieId)}`, token, {
    method: 'DELETE',
  });
}

// ==================== PLAYLISTS API ====================
export async function getPlaylistsApi(token: string): Promise<PlaylistItem[]> {
  return authFetchApi<PlaylistItem[]>('/playlists', token, { cache: 'no-store' });
}

export async function createPlaylistApi(
  token: string,
  data: { name: string; description?: string; is_public?: boolean }
): Promise<PlaylistItem> {
  return authFetchApi<PlaylistItem>('/playlists', token, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getPlaylistByIdApi(token: string, id: string): Promise<PlaylistItem> {
  return authFetchApi<PlaylistItem>(`/playlists/${encodeURIComponent(id)}`, token, {
    cache: 'no-store',
  });
}

export async function updatePlaylistApi(
  token: string,
  id: string,
  data: { name?: string; description?: string; is_public?: boolean }
): Promise<PlaylistItem> {
  return authFetchApi<PlaylistItem>(`/playlists/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deletePlaylistApi(token: string, id: string): Promise<ApiStatusResponse> {
  return authFetchApi<ApiStatusResponse>(`/playlists/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

export async function addMovieToPlaylistApi(
  token: string,
  playlistId: string,
  movieId: string
): Promise<PlaylistItem> {
  return authFetchApi<PlaylistItem>(`/playlists/${encodeURIComponent(playlistId)}/movies`, token, {
    method: 'POST',
    body: JSON.stringify({ movie_id: movieId }),
  });
}

export async function removeMovieFromPlaylistApi(
  token: string,
  playlistId: string,
  movieId: string
): Promise<PlaylistItem> {
  return authFetchApi<PlaylistItem>(
    `/playlists/${encodeURIComponent(playlistId)}/movies/${encodeURIComponent(movieId)}`,
    token,
    { method: 'DELETE' }
  );
}

// ==================== FILM REPORTS API ====================
export async function submitFilmReportApi(
  data: {
    movie_id: string;
    episode_slug?: string;
    issue_type: string;
    description?: string;
    movie_slug?: string;
  },
  token?: string
): Promise<FilmReportResponse> {
  if (token) {
    return authFetchApi<FilmReportResponse>('/film-reports', token, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
  return fetchApi<FilmReportResponse>('/film-reports', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ==================== NOTIFICATIONS API ====================
export async function getNotificationsApi(
  token: string,
  page = 1,
  limit = 20
): Promise<NotificationsResponse> {
  return authFetchApi<NotificationsResponse>(`/notifications?page=${page}&limit=${limit}`, token);
}

export async function getUnreadNotificationCountApi(
  token: string
): Promise<{ unreadCount: number }> {
  return authFetchApi<{ unreadCount: number }>('/notifications/unread-count', token);
}

export async function markNotificationReadApi(
  token: string,
  id: string
): Promise<NotificationItem> {
  return authFetchApi<NotificationItem>(`/notifications/${encodeURIComponent(id)}/read`, token, {
    method: 'PUT',
  });
}

export async function markAllNotificationsReadApi(
  token: string
): Promise<{ success: boolean; modifiedCount: number }> {
  return authFetchApi<{ success: boolean; modifiedCount: number }>('/notifications/read-all', token, {
    method: 'PUT',
  });
}

export async function deleteNotificationApi(
  token: string,
  id: string
): Promise<{ success: boolean }> {
  return authFetchApi<{ success: boolean }>(`/notifications/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

// ==================== SELF-SERVICE ACCOUNT DELETE ====================
export async function deleteMyAccountApi(token: string): Promise<ApiStatusResponse> {
  return authFetchApi<ApiStatusResponse>('/users/me', token, {
    method: 'DELETE',
  });
}

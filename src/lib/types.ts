export interface EpisodeData {
  name: string;
  slug: string;
  filename?: string;
  link_embed: string;
  link_m3u8: string;
}

export interface ServerEpisode {
  server_name: string;
  server_data: EpisodeData[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  is_public?: boolean;
}

export interface Country {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  is_public?: boolean;
}

export interface Actor {
  _id: string;
  name: string;
  slug?: string;
  avatar?: string;
  bio?: string;
  birth_date?: string;
  nationality?: string;
  is_public?: boolean;
}

export type MovieType =
  | 'series'
  | 'single'
  | 'hoathinh'
  | 'tvshows'
  | 'phim-bo'
  | 'phim-le'
  | 'hoat-hinh'
  | 'tv-shows';

export interface Movie {
  _id: string;
  name: string;
  slug: string;
  origin_name?: string;
  content?: string;
  description?: string;
  type?: MovieType | string;
  status?: 'completed' | 'ongoing' | 'trailer' | string;
  thumb_url?: string;
  poster_url?: string;
  backdrop_url?: string;
  galleries?: string[];
  is_public?: boolean;
  is_copyright?: boolean;
  sub_docquyen?: boolean;
  chieurap?: boolean;
  trailer_url?: string;
  time?: string;
  episode_current?: string;
  episode_total?: string;
  quality?: string;
  lang?: string;
  notify?: string;
  showtimes?: string;
  year?: number;
  view?: number;
  actor?: string[];
  actor_refs?: (Actor | string)[];
  director?: string[];
  category?: (Category | string)[];
  country?: (Country | string)[];
  episodes?: ServerEpisode[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface WatchHistoryItem {
  _id?: string;
  movie_id: string | Movie;
  movie?: Partial<Movie>;
  movie_slug?: string;
  episode_slug?: string;
  latest_episode?: string;
  server_name?: string;
  progress_seconds?: number;
  total_duration?: number;
  progress_percent?: number;
  watched_at?: string;
}

export type OAuthProviderName = 'google' | 'facebook' | 'github';

export interface AuthProviderInfo {
  provider: OAuthProviderName;
  provider_id: string;
  email?: string;
  linked_at?: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  name?: string;
  avatar?: string;
  role: 'user' | 'admin';
  favorite_movies?: string[];
  email_verified?: boolean;
  auth_providers?: AuthProviderInfo[];
  has_password?: boolean;
}

export interface ApiStatusResponse {
  statusCode?: number;
  message?: string | string[];
  error?: string;
  success?: boolean;
}

export interface AvatarType {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
}

export interface AvatarImage {
  _id: string;
  name?: string;
  img_url?: string;
  url?: string;
  type_avatar_id?: string;
}

export interface CommentAuthor {
  _id: string;
  username: string;
  name?: string;
  avatar?: string;
}

export interface CommentItem {
  _id: string;
  movie_slug: string;
  movie_id?: string;
  parent_comment_id?: string | null;
  user_id: CommentAuthor | string;
  content: string;
  rating?: number;
  up_votes?: number;
  down_votes?: number;
  is_approved?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface RatingItem {
  _id: string;
  movie_id: string;
  user_id: CommentAuthor;
  score: number;
  content?: string;
  up_votes?: number;
  createdAt: string;
}

export interface MovieRatingSummary {
  avgRating: number;
  totalRatings: number;
}

export interface PlaylistItem {
  _id: string;
  name: string;
  description?: string;
  is_public?: boolean;
  user_id?: string;
  movies?: Movie[];
  movie_ids?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface FilmReportResponse {
  _id?: string;
  status?: string;
  message?: string;
}

export type NotificationType = 'comment_reply' | 'report_update' | 'system';

export interface NotificationItem {
  _id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  is_read: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationsResponse {
  items: NotificationItem[];
  total: number;
  unreadCount: number;
  page: number;
  totalPages: number;
}

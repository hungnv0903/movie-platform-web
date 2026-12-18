import { Movie } from './types';

export interface MovieBadgeInfo {
  /** The primary display badge text (e.g. 'FHD', 'CAM', 'Tập 12', 'Hoàn Tất (16/16)') */
  text: string;
  /** Whether this is a CAM recording */
  isCam: boolean;
  /** Standardized quality string ('FHD', '4K', 'HD', 'CAM') */
  quality: string;
  /** Audio/subtitle tag (e.g. 'Vietsub', 'Thuyết Minh') */
  lang: string;
}

export function isSingleMovieType(type?: string): boolean {
  return type === 'single' || type === 'phim-le';
}

export function isSeriesMovieType(type?: string): boolean {
  return type === 'series' || type === 'phim-bo';
}

export function isAnimeMovieType(type?: string): boolean {
  return type === 'hoathinh' || type === 'hoat-hinh';
}

export function isTvShowsMovieType(type?: string): boolean {
  return type === 'tvshows' || type === 'tv-shows';
}

export function getMovieTypeLabel(type?: string): string {
  if (isSeriesMovieType(type)) return 'Phim Bộ';
  if (isSingleMovieType(type)) return 'Phim Lẻ';
  if (isAnimeMovieType(type)) return 'Hoạt Hình';
  if (isTvShowsMovieType(type)) return 'TV Shows';
  return 'Phim';
}

/**
 * Standardizes badge and quality presentation across movie items.
 * Rule: For single movies (phim lẻ), remove 'Full' and display standardized quality ('FHD', '4K', 'HD', or 'CAM').
 */
export function getMovieBadgeInfo(movie: Partial<Movie>): MovieBadgeInfo {
  const isSingle = isSingleMovieType(movie.type);
  const ep = (movie.episode_current || '').trim();
  const q = (movie.quality || '').trim().toUpperCase();
  const lowerEp = ep.toLowerCase();
  const lang = movie.lang || 'Vietsub';

  // Detect CAM release
  const isCam =
    lowerEp.includes('cam') ||
    q.includes('CAM') ||
    lowerEp.includes('bản cam') ||
    lowerEp.startsWith('cam') ||
    lowerEp === 'ts' ||
    q === 'TS' ||
    lowerEp === 'tc';

  if (isCam) {
    return {
      text: 'CAM',
      isCam: true,
      quality: 'CAM',
      lang,
    };
  }

  // Determine standardized quality
  let standardQuality = 'FHD';
  if (q.includes('4K') || lowerEp.includes('4k')) {
    standardQuality = '4K';
  } else if (
    q.includes('FHD') ||
    q.includes('1080') ||
    q.includes('FULLHD') ||
    lowerEp.includes('fhd') ||
    lowerEp.includes('full')
  ) {
    standardQuality = 'FHD';
  } else if (q.includes('HD') || q.includes('720')) {
    standardQuality = 'HD';
  }

  if (isSingle) {
    return {
      text: standardQuality,
      isCam: false,
      quality: standardQuality,
      lang,
    };
  }

  if (!ep || lowerEp === 'full' || lowerEp === 'full hd') {
    return {
      text: 'Trọn bộ',
      isCam: false,
      quality: standardQuality,
      lang,
    };
  }

  return {
    text: ep,
    isCam: false,
    quality: standardQuality,
    lang,
  };
}

/**
 * Extract safe YouTube embed URL from trailer_url if available.
 */
export function getTrailerEmbedUrl(trailerUrl?: string): string | null {
  if (!trailerUrl) return null;
  try {
    const url = new URL(trailerUrl);
    if (url.hostname.includes('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (url.pathname.startsWith('/embed/')) return trailerUrl;
    }
    if (url.hostname === 'youtu.be') {
      const id = url.pathname.replace('/', '');
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      return trailerUrl;
    }
  } catch {
    return null;
  }
  return null;
}

export function extractErrorMessage(err: unknown, fallback = 'Đã có lỗi xảy ra.'): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'string' && err) return err;
  return fallback;
}

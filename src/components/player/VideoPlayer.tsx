'use client';

import React, { useEffect, useRef, useState } from 'react';
import Artplayer from 'artplayer';
import Hls from 'hls.js';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getImageUrl, getWatchHistoryByMovieApi, incrementMovieViewApi } from '@/lib/api';

interface VideoPlayerProps {
  movieId?: string;
  url?: string;
  embedUrl?: string;
  movieSlug: string;
  episodeSlug: string;
  movieName: string;
  originName?: string;
  posterUrl?: string;
  episodeName: string;
  serverName?: string;
  onEnded?: () => void;
}

export default function VideoPlayer({
  movieId,
  url,
  embedUrl,
  movieSlug,
  episodeSlug,
  movieName,
  originName,
  posterUrl,
  episodeName,
  serverName,
  onEnded,
}: VideoPlayerProps) {
  const { updateWatchProgress, token } = useAuth();
  const artRef = useRef<HTMLDivElement>(null);
  const playerInstanceRef = useRef<Artplayer | null>(null);
  const [useEmbed, setUseEmbed] = useState(!url && !!embedUrl);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [resumePrompt, setResumePrompt] = useState<number | null>(null);
  const viewTrackedRef = useRef<string>('');

  const storageKey = `rophim_progress_${movieSlug}_${episodeSlug}`;
  const resolvedPoster = posterUrl ? getImageUrl(posterUrl) : '';

  const propsRef = useRef({
    movieId,
    movieSlug,
    episodeSlug,
    movieName,
    originName,
    posterUrl,
    episodeName,
    serverName,
    embedUrl,
    onEnded,
    updateWatchProgress,
  });

  useEffect(() => {
    propsRef.current = {
      movieId,
      movieSlug,
      episodeSlug,
      movieName,
      originName,
      posterUrl,
      episodeName,
      serverName,
      embedUrl,
      onEnded,
      updateWatchProgress,
    };
  });

  // Track movie view once per movie slug mount (best-effort)
  useEffect(() => {
    if (!movieSlug || viewTrackedRef.current === movieSlug) return;
    viewTrackedRef.current = movieSlug;
    incrementMovieViewApi(movieSlug).catch(() => {});
  }, [movieSlug]);

  // Fetch resume progress from server when logged in (fallback to localStorage)
  useEffect(() => {
    let cancelled = false;
    const localSeconds = Number(localStorage.getItem(storageKey) || 0);

    const resolveResume = async () => {
      let bestSeconds = localSeconds;
      if (token && movieId) {
        const serverHistory = await getWatchHistoryByMovieApi(token, movieId);
        if (serverHistory) {
          const items = Array.isArray(serverHistory) ? serverHistory : [serverHistory];
          const match = items.find(
            (h) => (h.episode_slug || h.latest_episode) === episodeSlug
          );
          if (match && typeof match.progress_seconds === 'number' && match.progress_seconds > bestSeconds) {
            bestSeconds = Math.floor(match.progress_seconds);
          }
        }
      }
      if (!cancelled && bestSeconds > 10) {
        setResumePrompt(bestSeconds);
      }
    };

    void resolveResume();
    return () => {
      cancelled = true;
    };
  }, [token, movieId, episodeSlug, storageKey]);

  useEffect(() => {
    if (useEmbed || !url || !artRef.current) return;

    let hlsInstance: Hls | null = null;
    let networkRetries = 0;

    const art = new Artplayer({
      container: artRef.current,
      url,
      poster: resolvedPoster,
      volume: 0.8,
      isLive: false,
      muted: false,
      autoplay: false,
      pip: true,
      autoSize: false,
      autoMini: true,
      screenshot: true,
      setting: true,
      loop: false,
      flip: true,
      playbackRate: true,
      aspectRatio: true,
      fullscreen: true,
      fullscreenWeb: true,
      miniProgressBar: true,
      mutex: true,
      backdrop: true,
      playsInline: true,
      theme: '#a078ff',
      lang: 'vi',
      customType: {
        m3u8: function (video: HTMLVideoElement, m3u8Url: string) {
          if (Hls.isSupported()) {
            hlsInstance = new Hls({
              enableWorker: true,
              lowLatencyMode: false,
            });
            hlsInstance.on(Hls.Events.ERROR, function (_event, data) {
              if (!data.fatal) return;
              if (data.type === Hls.ErrorTypes.NETWORK_ERROR && networkRetries < 2) {
                networkRetries += 1;
                hlsInstance?.startLoad();
              } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
                hlsInstance?.recoverMediaError();
              } else {
                hlsInstance?.destroy();
                if (propsRef.current.embedUrl) {
                  setFallbackNotice('Nguồn M3U8 gặp sự cố, đã tự động chuyển sang Player dự phòng (Embed).');
                  setUseEmbed(true);
                } else {
                  setFallbackNotice('Nguồn phát video hiện không khả dụng. Vui lòng đổi server hoặc báo lỗi.');
                }
              }
            });
            hlsInstance.loadSource(m3u8Url);
            hlsInstance.attachMedia(video);
          } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = m3u8Url;
          }
        },
      },
    });

    playerInstanceRef.current = art;

    art.on('video:ended', () => {
      localStorage.removeItem(storageKey);
      const duration = Math.floor(art.duration || 0);
      const cur = propsRef.current;
      cur.updateWatchProgress({
        movieId: cur.movieId,
        movieSlug: cur.movieSlug,
        movieName: cur.movieName,
        originName: cur.originName,
        episodeSlug: cur.episodeSlug,
        episodeName: cur.episodeName,
        serverName: cur.serverName,
        posterUrl: cur.posterUrl,
        currentTime: duration,
        duration,
        progressPercent: 100,
        updatedAt: Date.now(),
      });
      if (cur.onEnded) cur.onEnded();
    });

    let lastSavedTime = 0;
    art.on('video:timeupdate', () => {
      const current = Math.floor(art.currentTime);
      if (current > 5 && current - lastSavedTime >= 8) {
        lastSavedTime = current;
        localStorage.setItem(storageKey, String(current));
        const duration = Math.floor(art.duration || 0);
        const cur = propsRef.current;
        cur.updateWatchProgress({
          movieId: cur.movieId,
          movieSlug: cur.movieSlug,
          movieName: cur.movieName,
          originName: cur.originName,
          episodeSlug: cur.episodeSlug,
          episodeName: cur.episodeName,
          serverName: cur.serverName,
          posterUrl: cur.posterUrl,
          currentTime: current,
          duration,
          progressPercent: duration > 0 ? Math.min(100, Math.round((current / duration) * 100)) : 0,
          updatedAt: Date.now(),
        });
      }
    });

    return () => {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
      if (art && art.destroy) {
        art.destroy(false);
      }
      playerInstanceRef.current = null;
    };
  }, [url, useEmbed, storageKey, resolvedPoster]);

  const handleResume = () => {
    if (playerInstanceRef.current && resumePrompt) {
      playerInstanceRef.current.currentTime = resumePrompt;
      void playerInstanceRef.current.play();
      setResumePrompt(null);
    }
  };

  const handleDismissResume = () => {
    localStorage.removeItem(storageKey);
    setResumePrompt(null);
  };

  const handleToggleEmbed = () => {
    setFallbackNotice(null);
    setUseEmbed((prev) => !prev);
  };

  return (
    <div className="cinema-focus-target relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-[0_16px_50px_rgba(0,0,0,0.85)] border border-surface-variant/40">
      {/* Fallback / Error Notice Toast */}
      {fallbackNotice && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 bg-amber-950/90 backdrop-blur-xl border border-amber-400/40 px-3.5 py-2.5 rounded-xl text-amber-200 text-xs flex items-center gap-2 shadow-lg animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span className="flex-1">{fallbackNotice}</span>
          <button
            type="button"
            onClick={() => setFallbackNotice(null)}
            className="text-amber-300 hover:text-white font-bold ml-1"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Resume Playback Toast */}
      {resumePrompt && !useEmbed && (
        <div className="absolute top-4 left-4 z-40 bg-surface-container-high/95 backdrop-blur-xl border border-primary-container/40 px-4 py-2.5 rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.8)] flex items-center gap-3 animate-fade-in">
          <div className="text-xs text-on-surface">
            Bạn đã xem đến{' '}
            <span className="font-bold text-secondary">
              {Math.floor(resumePrompt / 60)}:
              {String(resumePrompt % 60).padStart(2, '0')}
            </span>
            . Tiếp tục xem?
          </div>
          <button
            type="button"
            onClick={handleResume}
            className="px-3 py-1 bg-primary-container text-[#0b0f10] text-xs font-bold rounded-lg hover:scale-105 transition-all"
          >
            Xem tiếp
          </button>
          <button
            type="button"
            onClick={handleDismissResume}
            className="text-xs text-outline hover:text-on-surface transition-colors ml-1"
          >
            Bỏ qua
          </button>
        </div>
      )}

      {/* Embed Iframe Fallback Toggle */}
      {embedUrl && url && (
        <div className="absolute top-4 right-4 z-40">
          <button
            type="button"
            onClick={handleToggleEmbed}
            className="px-2.5 py-1 rounded-lg bg-surface-container/80 backdrop-blur-md text-xs font-medium text-slate-300 hover:text-white border border-surface-variant/40 hover:bg-surface-container-high transition-colors"
          >
            {useEmbed ? 'Chuyển sang Player M3U8' : 'Dùng Player Dự Phòng (Embed)'}
          </button>
        </div>
      )}

      {useEmbed && embedUrl ? (
        <iframe
          src={embedUrl}
          title={`${movieName} - ${episodeName || 'Full'}`}
          className="w-full h-full border-0"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      ) : (
        <div ref={artRef} className="w-full h-full" />
      )}
    </div>
  );
}

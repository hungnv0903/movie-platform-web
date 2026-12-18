'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import VideoPlayer from './VideoPlayer';
import WatchControlsBar from '@/components/movie/WatchControlsBar';

interface WatchExperienceClientProps {
  movieId: string;
  url?: string;
  embedUrl?: string;
  movieSlug: string;
  episodeSlug: string;
  movieName: string;
  originName?: string;
  posterUrl?: string;
  episodeName: string;
  serverName?: string;
  nextEpisodeHref?: string | null;
}

const AUTO_NEXT_KEY = 'rophim_auto_next';

export default function WatchExperienceClient({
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
  nextEpisodeHref,
}: WatchExperienceClientProps) {
  const router = useRouter();
  const [autoNext, setAutoNext] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem(AUTO_NEXT_KEY);
    return saved === null ? true : saved === 'true';
  });

  const handleToggleAutoNext = useCallback((next: boolean) => {
    setAutoNext(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTO_NEXT_KEY, String(next));
    }
  }, []);

  const handleEnded = useCallback(() => {
    if (autoNext && nextEpisodeHref) {
      router.push(nextEpisodeHref);
    }
  }, [autoNext, nextEpisodeHref, router]);

  return (
    <div className="flex flex-col gap-6">
      <div className="w-full">
        <VideoPlayer
          movieId={movieId}
          url={url}
          embedUrl={embedUrl}
          movieSlug={movieSlug}
          episodeSlug={episodeSlug}
          movieName={movieName}
          originName={originName}
          posterUrl={posterUrl}
          episodeName={episodeName}
          serverName={serverName}
          onEnded={handleEnded}
        />
      </div>

      <WatchControlsBar
        movieId={movieId}
        movieSlug={movieSlug}
        movieName={movieName}
        episodeSlug={episodeSlug}
        episodeName={episodeName}
        autoNext={autoNext}
        onToggleAutoNext={handleToggleAutoNext}
      />
    </div>
  );
}

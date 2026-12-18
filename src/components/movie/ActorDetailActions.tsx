'use client';

import React, { useState, useEffect } from 'react';
import { Heart, Share2, Check } from 'lucide-react';

interface ActorDetailActionsProps {
  actorSlug: string;
  actorName: string;
}

const STORAGE_KEY = 'rophim_favorite_actors';

export default function ActorDetailActions({ actorSlug, actorName }: ActorDetailActionsProps) {
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const list = JSON.parse(raw) as string[];
          if (Array.isArray(list)) {
            setLiked(list.includes(actorSlug));
          }
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [actorSlug]);

  const handleToggleLike = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list: string[] = raw ? (JSON.parse(raw) as string[]) : [];
      const next = liked ? list.filter((s) => s !== actorSlug) : Array.from(new Set([actorSlug, ...list]));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setLiked(!liked);
      setNotice(
        !liked
          ? `Đã lưu ${actorName} vào danh sách yêu thích trên thiết bị này.`
          : `Đã bỏ thích ${actorName}.`
      );
      window.setTimeout(() => setNotice(null), 2500);
    } catch {
      setNotice('Không thể lưu trạng thái yêu thích trên thiết bị này.');
      window.setTimeout(() => setNotice(null), 2500);
    }
  };

  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(window.location.href)
        .then(() => {
          setCopied(true);
          setNotice('Đã sao chép liên kết hồ sơ diễn viên!');
          window.setTimeout(() => {
            setCopied(false);
            setNotice(null);
          }, 2500);
        })
        .catch(() => {});
    }
  };

  return (
    <div className="w-full mt-5 space-y-2">
      <div className="flex items-center gap-3 w-full">
        <button
          type="button"
          onClick={handleToggleLike}
          aria-pressed={liked}
          className={`flex-1 py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all group ${
            liked
              ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
              : 'bg-surface-container hover:bg-surface-container-high border-surface-variant/40 hover:border-rose-500/50 text-on-surface'
          }`}
        >
          <Heart
            className={`w-4 h-4 text-rose-400 transition-transform group-hover:scale-110 ${
              liked ? 'fill-rose-400' : ''
            }`}
          />
          <span>{liked ? 'Đã thích' : 'Yêu thích'}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex-1 py-2.5 px-4 rounded-xl bg-surface-container hover:bg-surface-container-high border border-surface-variant/40 text-xs font-bold text-on-surface flex items-center justify-center gap-2 transition-all"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400">Đã copy!</span>
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4 text-primary" />
              <span>Chia sẻ</span>
            </>
          )}
        </button>
      </div>

      {notice && (
        <p className="text-[11px] text-center text-secondary animate-fade-in">{notice}</p>
      )}
    </div>
  );
}

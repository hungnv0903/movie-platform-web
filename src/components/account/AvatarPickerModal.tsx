'use client';

import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles, Image as ImageIcon, Link as LinkIcon, Loader2 } from 'lucide-react';
import SmartImage from '@/components/common/SmartImage';
import { getAvatarTypesApi, getAvatarImagesApi, updateUserProfileApi, getImageUrl } from '@/lib/api';
import { AvatarImage, AvatarType } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage } from '@/lib/movie-utils';

interface AvatarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatar?: string;
  onSuccess?: () => void;
}

const DEFAULT_AVATARS = [
  { id: 'p1', name: 'Cinema Pro', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80' },
  { id: 'p2', name: 'Director', url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=250&q=80' },
  { id: 'p3', name: 'Film Critic', url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=250&q=80' },
  { id: 'p4', name: 'Cyber Hero', url: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&w=250&q=80' },
  { id: 'p5', name: 'Action Star', url: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=250&q=80' },
  { id: 'p6', name: 'Adventurer Leo', url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Leo&backgroundColor=b6e3f4,c0aede,d1d4f9' },
  { id: 'p7', name: 'Adventurer Aria', url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Aria&backgroundColor=b6e3f4,c0aede,d1d4f9' },
  { id: 'p8', name: 'Adventurer Felix', url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix&backgroundColor=b6e3f4,c0aede,d1d4f9' },
  { id: 'p9', name: 'Adventurer Mia', url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Mia&backgroundColor=b6e3f4,c0aede,d1d4f9' },
  { id: 'p10', name: 'Bot Matrix', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Matrix&backgroundColor=b6e3f4,c0aede,d1d4f9' },
  { id: 'p11', name: 'Bot Cyber', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Cyber&backgroundColor=b6e3f4,c0aede,d1d4f9' },
  { id: 'p12', name: 'Micah Geek', url: 'https://api.dicebear.com/7.x/micah/svg?seed=FilmGeek&backgroundColor=b6e3f4,c0aede,d1d4f9' },
];

function AvatarPickerModalContent({
  onClose,
  currentAvatar,
  onSuccess,
}: Omit<AvatarPickerModalProps, 'isOpen'>) {
  const { user, token, refreshUser, openAuthModal } = useAuth();
  const [selectedAvatar, setSelectedAvatar] = useState<string>(currentAvatar || DEFAULT_AVATARS[0].url);
  const [customUrl, setCustomUrl] = useState<string>(
    currentAvatar && !DEFAULT_AVATARS.some((a) => a.url === currentAvatar) ? currentAvatar : ''
  );
  const [tab, setTab] = useState<'preset' | 'custom'>('preset');
  const [avatarTypes, setAvatarTypes] = useState<AvatarType[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<string>('');
  const [serverAvatars, setServerAvatars] = useState<AvatarImage[]>([]);
  const [loadingServer, setLoadingServer] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    const loadTypesAndImages = async () => {
      setLoadingServer(true);
      try {
        const [types, images] = await Promise.all([
          getAvatarTypesApi(),
          getAvatarImagesApi(selectedTypeId || undefined),
        ]);
        if (cancelled) return;
        setAvatarTypes(Array.isArray(types) ? types : []);
        setServerAvatars(Array.isArray(images) ? images : []);
      } finally {
        if (!cancelled) setLoadingServer(false);
      }
    };
    void loadTypesAndImages();
    return () => {
      cancelled = true;
    };
  }, [selectedTypeId]);

  const allPresets = [
    ...serverAvatars
      .filter((s) => Boolean(s.img_url || s.url))
      .map((s, idx) => ({
        id: s._id || `s-${idx}`,
        name: s.name || `Avatar ${idx + 1}`,
        url: (s.img_url || s.url) as string,
      })),
    ...(selectedTypeId ? [] : DEFAULT_AVATARS),
  ];

  const handleSave = async () => {
    if (!user || !token) {
      onClose();
      openAuthModal('login');
      return;
    }

    const avatarUrl = tab === 'custom' && customUrl.trim() ? customUrl.trim() : selectedAvatar;
    if (!avatarUrl) {
      setErrorMsg('Vui lòng chọn hoặc nhập đường dẫn ảnh đại diện.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await updateUserProfileApi(token, { avatar: avatarUrl });
      if (res?.error) {
        const msg = Array.isArray(res.message) ? res.message.join(', ') : res.message;
        setErrorMsg(msg || 'Cập nhật avatar thất bại.');
        return;
      }
      await refreshUser();
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: unknown) {
      setErrorMsg(extractErrorMessage(err, 'Có lỗi xảy ra khi lưu avatar.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl glass-panel border border-primary/20 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-primary/15 bg-surface-container/50">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-6 rounded-full bg-primary-container shadow-[0_0_12px_rgba(160,120,255,0.4)]" />
            <h3 id="avatar-modal-title" className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Chọn Ảnh Đại Diện
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-highest text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-primary/10 bg-surface-container-low px-5 pt-3 gap-4">
          <button
            type="button"
            onClick={() => setTab('preset')}
            className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition-all ${
              tab === 'preset'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Bộ sưu tập ({allPresets.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('custom')}
            className={`pb-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition-all ${
              tab === 'custom'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            Nhập link ảnh (URL)
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {tab === 'preset' && (
            <div className="space-y-4">
              {avatarTypes.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedTypeId('')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                      selectedTypeId === ''
                        ? 'bg-primary-container text-[#0b0f10]'
                        : 'bg-surface-container text-slate-300 hover:text-white'
                    }`}
                  >
                    Tất cả
                  </button>
                  {avatarTypes.map((type) => (
                    <button
                      key={type._id}
                      type="button"
                      onClick={() => setSelectedTypeId(type._id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                        selectedTypeId === type._id
                          ? 'bg-primary-container text-[#0b0f10]'
                          : 'bg-surface-container text-slate-300 hover:text-white'
                      }`}
                    >
                      {type.name}
                    </button>
                  ))}
                </div>
              )}

              {loadingServer && allPresets.length === 0 ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {allPresets.map((item) => {
                    const isSelected = selectedAvatar === item.url;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedAvatar(item.url)}
                        className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all p-1 flex flex-col items-center justify-center ${
                          isSelected
                            ? 'border-amber-400 bg-amber-400/10 shadow-[0_0_15px_rgba(251,191,36,0.35)] scale-105'
                            : 'border-surface-variant bg-surface-container hover:border-primary/50'
                        }`}
                      >
                        <SmartImage
                          src={getImageUrl(item.url)}
                          alt={item.name}
                          width={120}
                          height={120}
                          className="w-full h-full object-cover rounded-xl"
                          loading="lazy"
                        />
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md">
                            <Check className="w-3.5 h-3.5 font-bold" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'custom' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">
                Nhập đường dẫn trực tiếp (URL) của hình ảnh bạn muốn dùng làm avatar:
              </p>

              <div>
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => {
                    setCustomUrl(e.target.value);
                    setSelectedAvatar(e.target.value);
                  }}
                  placeholder="https://example.com/my-avatar.jpg"
                  className="w-full h-11 px-4 rounded-xl glass-input text-xs sm:text-sm text-slate-100 placeholder-slate-500"
                />
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl bg-surface-container/60 border border-primary/10">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-800 ring-2 ring-primary/40 shrink-0 flex items-center justify-center">
                  {customUrl.trim() ? (
                    <SmartImage
                      src={getImageUrl(customUrl)}
                      alt="Preview"
                      width={64}
                      height={64}
                      fallbackSrc="https://api.dicebear.com/7.x/bottts/svg?seed=Fallback"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-slate-500" />
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Xem trước hình đại diện</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ảnh sẽ được hiển thị dạng hình tròn trên hồ sơ và thanh điều hướng.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-primary/15 bg-surface-container/60 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-white bg-surface-container hover:bg-surface-container-highest transition-colors"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)] disabled:opacity-60 transition-all"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4 text-slate-950 font-black" />
                <span>Áp dụng ảnh này</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AvatarPickerModal(props: AvatarPickerModalProps) {
  if (!props.isOpen) return null;
  return (
    <AvatarPickerModalContent
      key={props.currentAvatar || 'default'}
      onClose={props.onClose}
      currentAvatar={props.currentAvatar}
      onSuccess={props.onSuccess}
    />
  );
}

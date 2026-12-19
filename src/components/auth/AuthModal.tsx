'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Lock, Mail, User, Play, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL, getOAuthProvidersApi, type OAuthProviderItem } from '@/lib/api';

function ProviderIcon({ id }: { id: OAuthProviderItem['id'] }) {
  if (id === 'google') {
    return (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
        <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
      </svg>
    );
  }
  if (id === 'facebook') {
    return (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export default function AuthModal() {
  const { authModalOpen, authModalTab, closeAuthModal, openAuthModal, login, register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [oauthProviders, setOauthProviders] = useState<OAuthProviderItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authModalOpen) return;
    let active = true;
    getOAuthProvidersApi()
      .then((res) => {
        if (active && Array.isArray(res?.providers)) {
          setOauthProviders(res.providers);
        }
      })
      .catch(() => {
        if (active) setOauthProviders([]);
      });
    return () => {
      active = false;
    };
  }, [authModalOpen]);

  const buildOAuthUrl = (providerId: OAuthProviderItem['id']) => {
    const returnTo =
      typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}` || '/'
        : '/';
    return `${API_BASE_URL}/auth/oauth/${providerId}?returnTo=${encodeURIComponent(returnTo)}`;
  };

  const resetFields = useCallback(() => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setUsername('');
    setError('');
  }, []);

  const handleClose = useCallback(() => {
    resetFields();
    closeAuthModal();
  }, [closeAuthModal, resetFields]);

  const handleSwitchTab = useCallback(
    (tab: 'login' | 'register') => {
      resetFields();
      openAuthModal(tab);
    },
    [openAuthModal, resetFields]
  );

  useEffect(() => {
    if (!authModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, handleClose]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (authModalTab === 'login') {
      if (!email.trim() || !password) {
        setError('Vui lòng nhập đầy đủ email và mật khẩu');
        return;
      }
      setIsSubmitting(true);
      const res = await login(email.trim(), password);
      setIsSubmitting(false);
      if (res.success) {
        resetFields();
      } else {
        setError(res.error || 'Đăng nhập thất bại');
      }
    } else {
      if (!username.trim() || !email.trim() || !password) {
        setError('Vui lòng điền đầy đủ các thông tin');
        return;
      }
      if (password !== confirmPassword) {
        setError('Mật khẩu xác nhận không khớp');
        return;
      }
      if (password.length < 6) {
        setError('Mật khẩu phải từ 6 ký tự trở lên');
        return;
      }
      setIsSubmitting(true);
      const res = await register(username.trim(), email.trim(), password);
      setIsSubmitting(false);
      if (res.success) {
        resetFields();
      } else {
        setError(res.error || 'Đăng ký thất bại');
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-md bg-surface-container-low/95 border border-primary-container/30 rounded-2xl p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow Accent */}
        <div className="absolute -top-20 -right-20 w-44 h-44 rounded-full bg-primary-container/20 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Đóng hộp thoại"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-white flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Logo Header */}
        <div className="flex flex-col items-center text-center gap-1.5 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-container to-secondary flex items-center justify-center shadow-[0_0_20px_rgba(160,120,255,0.4)] mb-1">
            <Play className="w-6 h-6 text-[#0b0f10] fill-current ml-0.5" />
          </div>
          <h2 id="auth-modal-title" className="text-xl font-black text-on-surface">
            {authModalTab === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}
          </h2>
          <p className="text-xs text-outline">
            {authModalTab === 'login'
              ? 'Đăng nhập để lưu tiến độ xem và đồng bộ phim yêu thích'
              : 'Trải nghiệm kho phim rạp chất lượng cao cùng RoPhim'}
          </p>
        </div>

        {/* Tabs: Đăng Nhập / Đăng Ký */}
        <div className="flex rounded-xl bg-surface-container p-1 mb-5">
          <button
            type="button"
            onClick={() => handleSwitchTab('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              authModalTab === 'login'
                ? 'bg-primary-container text-[#0b0f10] shadow-[0_0_12px_rgba(160,120,255,0.3)]'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Đăng Nhập
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('register')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              authModalTab === 'register'
                ? 'bg-primary-container text-[#0b0f10] shadow-[0_0_12px_rgba(160,120,255,0.3)]'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Đăng Ký
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs mb-4">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {authModalTab === 'register' && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-outline" htmlFor="auth-username">
                Tên hiển thị
              </label>
              <div className="flex items-center h-11 px-3.5 rounded-xl bg-surface-container border border-surface-variant/40 focus-within:border-primary-container">
                <User className="w-4 h-4 text-outline mr-2.5" />
                <input
                  id="auth-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên của bạn"
                  className="w-full bg-transparent border-none outline-none text-sm text-on-surface"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-outline" htmlFor="auth-email">
              Email
            </label>
            <div className="flex items-center h-11 px-3.5 rounded-xl bg-surface-container border border-surface-variant/40 focus-within:border-primary-container">
              <Mail className="w-4 h-4 text-outline mr-2.5" />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vidu@gmail.com"
                className="w-full bg-transparent border-none outline-none text-sm text-on-surface"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-outline" htmlFor="auth-password">
              Mật khẩu
            </label>
            <div className="flex items-center h-11 px-3.5 rounded-xl bg-surface-container border border-surface-variant/40 focus-within:border-primary-container">
              <Lock className="w-4 h-4 text-outline mr-2.5" />
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent border-none outline-none text-sm text-on-surface"
              />
            </div>
          </div>

          {authModalTab === 'register' && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-outline" htmlFor="auth-confirm-password">
                Xác nhận mật khẩu
              </label>
              <div className="flex items-center h-11 px-3.5 rounded-xl bg-surface-container border border-surface-variant/40 focus-within:border-primary-container">
                <Lock className="w-4 h-4 text-outline mr-2.5" />
                <input
                  id="auth-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent border-none outline-none text-sm text-on-surface"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 mt-2 rounded-xl bg-gradient-to-r from-primary-container to-inverse-primary text-white font-bold text-sm shadow-[0_0_20px_rgba(160,120,255,0.4)] hover:shadow-[0_0_28px_rgba(160,120,255,0.6)] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang xử lý...</span>
              </>
            ) : (
              <span>{authModalTab === 'login' ? 'Đăng Nhập Ngay' : 'Hoàn Tất Đăng Ký'}</span>
            )}
          </button>
        </form>

        {/* OAuth Social Login */}
        {oauthProviders.length > 0 && (
          <div className="mt-5">
            <div className="relative flex items-center justify-center mb-4">
              <div className="w-full h-px bg-surface-variant/40" />
              <span className="absolute px-3 bg-surface-container-low text-[11px] font-medium text-outline uppercase tracking-wider">
                Hoặc tiếp tục với
              </span>
            </div>

            <div
              className={`grid gap-2.5 ${
                oauthProviders.length === 1
                  ? 'grid-cols-1'
                  : oauthProviders.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-3'
              }`}
            >
              {oauthProviders.map((provider) => (
                <a
                  key={provider.id}
                  href={buildOAuthUrl(provider.id)}
                  className="h-10 px-3 rounded-xl bg-surface-container hover:bg-surface-container-high border border-surface-variant/40 hover:border-primary/40 text-xs font-semibold text-on-surface flex items-center justify-center gap-2 transition-all"
                >
                  <ProviderIcon id={provider.id} />
                  <span>{provider.name}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="text-center mt-5 text-xs text-outline">
          {authModalTab === 'login' ? (
            <p>
              Chưa có tài khoản?{' '}
              <button
                type="button"
                onClick={() => handleSwitchTab('register')}
                className="text-primary font-bold hover:underline"
              >
                Đăng ký miễn phí
              </button>
            </p>
          ) : (
            <p>
              Đã có tài khoản?{' '}
              <button
                type="button"
                onClick={() => handleSwitchTab('login')}
                className="text-primary font-bold hover:underline"
              >
                Đăng nhập
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

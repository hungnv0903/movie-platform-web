'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Lock, Mail, User, Play, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AuthModal() {
  const { authModalOpen, authModalTab, closeAuthModal, openAuthModal, login, register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

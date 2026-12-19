'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const ERROR_MESSAGES: Record<string, string> = {
  access_denied: 'Bạn đã hủy yêu cầu đăng nhập.',
  provider_disabled: 'Phương thức đăng nhập này chưa được cấu hình trên máy chủ.',
  invalid_state: 'Phiên xác thực đã hết hạn hoặc không hợp lệ. Vui lòng thử lại.',
  missing_code_or_state: 'Thiếu thông tin xác thực từ nhà cung cấp.',
  email_required:
    'Tài khoản không cung cấp email (ví dụ Facebook chưa cấp quyền email). Vui lòng cấp quyền email hoặc chọn cách đăng nhập khác.',
  email_unverified:
    'Email này đã tồn tại trên hệ thống nhưng chưa được xác minh bởi nhà cung cấp. Vui lòng đăng nhập bằng mật khẩu hoặc Google/GitHub đã xác minh.',
  account_disabled: 'Tài khoản của bạn đã bị vô hiệu hóa.',
  oauth_failed: 'Đăng nhập bằng mạng xã hội thất bại. Vui lòng thử lại.',
};

function sanitizeNext(raw: string | null): string {
  if (!raw) return '/';
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return '/';
  return raw;
}

function OAuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { completeOAuthLogin, openAuthModal } = useAuth();
  const [runtimeError, setRuntimeError] = useState<string | null>(null);

  const errorCode = searchParams.get('error');
  const errorMsg = errorCode
    ? ERROR_MESSAGES[errorCode] || ERROR_MESSAGES.oauth_failed
    : runtimeError;

  useEffect(() => {
    if (errorCode) return;

    const nextPath = sanitizeNext(searchParams.get('next'));
    let active = true;

    completeOAuthLogin()
      .then((res) => {
        if (!active) return;
        if (res.success) {
          router.replace(nextPath);
        } else {
          setRuntimeError(res.error || ERROR_MESSAGES.oauth_failed);
        }
      })
      .catch(() => {
        if (active) setRuntimeError(ERROR_MESSAGES.oauth_failed);
      });

    return () => {
      active = false;
    };
  }, [errorCode, searchParams, completeOAuthLogin, router]);

  if (errorMsg) {
    return (
      <div className="w-full min-h-[65vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md glass-panel rounded-2xl p-6 sm:p-8 border border-rose-500/30 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-rose-950/60 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-lg font-bold text-white">Không thể đăng nhập</h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{errorMsg}</p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/"
              className="px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-on-surface border border-surface-variant/40"
            >
              Về trang chủ
            </Link>
            <button
              type="button"
              onClick={() => {
                router.push('/');
                openAuthModal('login');
              }}
              className="px-4 py-2.5 rounded-xl bg-primary-container text-[#0b0f10] text-xs font-bold"
            >
              Thử đăng nhập lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[65vh] flex flex-col items-center justify-center gap-3 px-4">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <p className="text-sm font-medium text-slate-300">Đang hoàn tất đăng nhập...</p>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-[65vh] flex flex-col items-center justify-center gap-3 px-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-slate-300">Đang hoàn tất đăng nhập...</p>
        </div>
      }
    >
      <OAuthCallbackInner />
    </Suspense>
  );
}

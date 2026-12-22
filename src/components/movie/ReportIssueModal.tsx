'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Flag,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  VideoOff,
  Layers,
  FileWarning,
  Headphones,
  HelpCircle,
} from 'lucide-react';
import { submitFilmReportApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage } from '@/lib/movie-utils';

interface ReportIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  movieId: string;
  movieSlug: string;
  movieName: string;
  episodeSlug?: string;
  episodeName?: string;
}

const ISSUE_OPTIONS = [
  {
    type: 'link_die',
    label: 'Hỏng link / Video không chạy',
    desc: 'Video bị đứng, màn hình đen hoặc báo lỗi nguồn phát',
    icon: VideoOff,
  },
  {
    type: 'sai_tap',
    label: 'Sai tập / Trùng lặp tập',
    desc: 'Tập phim bị nhảy số, trùng với tập trước hoặc sau',
    icon: Layers,
  },
  {
    type: 'sai_phu_de',
    label: 'Lệch phụ đề / Sai âm thanh',
    desc: 'Vietsub không khớp tiếng, mất tiếng hoặc mất phụ đề',
    icon: Headphones,
  },
  {
    type: 'sai_phim',
    label: 'Sai phim / Sai nội dung',
    desc: 'Nội dung video không đúng với tựa phim này',
    icon: FileWarning,
  },
  {
    type: 'khac',
    label: 'Vấn đề kỹ thuật khác',
    desc: 'Chất lượng hình ảnh mờ, quảng cáo che màn hình, vv.',
    icon: HelpCircle,
  },
];

export default function ReportIssueModal({
  isOpen,
  onClose,
  movieId,
  movieSlug,
  movieName,
  episodeSlug,
  episodeName,
}: ReportIssueModalProps) {
  const { token } = useAuth();
  const [selectedIssue, setSelectedIssue] = useState<string>('link_die');
  const [description, setDescription] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      await submitFilmReportApi(
        {
          movie_id: movieId,
          movie_slug: movieSlug,
          episode_slug: episodeSlug,
          issue_type: selectedIssue,
          description: description.trim() || undefined,
        },
        token || undefined
      );

      setIsSuccess(true);
      window.setTimeout(() => {
        setIsSuccess(false);
        setDescription('');
        onClose();
      }, 2000);
    } catch (err: unknown) {
      setErrorMessage(
        extractErrorMessage(err, 'Không thể gửi báo cáo lúc này. Vui lòng thử lại sau.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl glass-panel border border-red-500/20 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-primary/15 bg-surface-container/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Flag className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h3 id="report-modal-title" className="text-base sm:text-lg font-bold text-white tracking-wide">
                Báo Lỗi Tập Phim
              </h3>
              <p className="text-xs text-outline line-clamp-1">
                {movieName} {episodeName ? `• ${episodeName}` : ''}
              </p>
            </div>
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

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {isSuccess ? (
            <div className="py-8 text-center flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-white">Gửi báo cáo thành công!</h4>
              <p className="text-xs text-slate-400 max-w-sm">
                Cảm ơn bạn đã đóng góp phản hồi. Đội ngũ kỹ thuật của BuPhim sẽ kiểm tra và khắc phục sự cố trong thời gian sớm nhất.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <p className="text-xs text-slate-300 font-medium">
                Vui lòng chọn loại sự cố bạn đang gặp phải:
              </p>

              <div className="space-y-2">
                {ISSUE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = selectedIssue === opt.type;
                  return (
                    <label
                      key={opt.type}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-rose-500/60 bg-rose-500/10 shadow-[0_0_15px_rgba(244,63,94,0.15)]'
                          : 'border-surface-variant/40 bg-surface-container/50 hover:bg-surface-container hover:border-primary/30'
                      }`}
                    >
                      <input
                        type="radio"
                        name="issueType"
                        value={opt.type}
                        checked={isSelected}
                        onChange={() => setSelectedIssue(opt.type)}
                        className="sr-only"
                      />
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected ? 'bg-rose-500 text-white shadow-md' : 'bg-surface-container text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span
                          className={`text-xs sm:text-sm font-bold block ${
                            isSelected ? 'text-rose-300' : 'text-slate-200'
                          }`}
                        >
                          {opt.label}
                        </span>
                        <p className="text-[11px] text-slate-400 mt-0.5">{opt.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="space-y-1.5 pt-2">
                <label className="block text-xs font-semibold text-slate-400" htmlFor="report-desc">
                  Mô tả thêm chi tiết (tùy chọn)
                </label>
                <textarea
                  id="report-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ví dụ: Lỗi đứng hình ở phút thứ 15:30, hoặc phụ đề bị dịch chậm 3 giây..."
                  className="w-full p-3 rounded-xl glass-input text-xs sm:text-sm text-slate-100 placeholder-slate-500 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-primary/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-white bg-surface-container hover:bg-surface-container-highest transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 shadow-[0_0_15px_rgba(244,63,94,0.3)] disabled:opacity-60 transition-all"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang gửi...</span>
                    </>
                  ) : (
                    <>
                      <Flag className="w-4 h-4" />
                      <span>Gửi báo lỗi</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Category } from '@/lib/types';

interface CategoryPillsProps {
  categories?: Category[];
}

const FALLBACK_PILLS = [
  { name: 'Phim Hành Động', slug: 'hanh-dong', href: '/the-loai/hanh-dong' },
  { name: 'Kinh Dị', slug: 'kinh-di', href: '/the-loai/kinh-di' },
  { name: 'Cổ Trang', slug: 'co-trang', href: '/the-loai/co-trang' },
  { name: 'Tình Cảm', slug: 'tinh-cam', href: '/the-loai/tinh-cam' },
  { name: 'Viễn Tưởng', slug: 'vien-tuong', href: '/the-loai/vien-tuong' },
  { name: 'Hoạt Hình', slug: 'hoat-hinh', href: '/the-loai/hoat-hinh' },
];

export default function CategoryPills({ categories = [] }: CategoryPillsProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>('all');

  const dynamicPills =
    categories.length > 0
      ? categories
          .filter((c) => c.slug && c.slug !== 'all' && c.slug !== 'chieu-rap')
          .slice(0, 7)
          .map((c) => ({
            name: c.name,
            slug: c.slug,
            href: `/the-loai/${c.slug}`,
          }))
      : FALLBACK_PILLS;

  const pills = [
    { name: 'Tất Cả', slug: 'all', href: '/danh-sach/phim-moi' },
    { name: 'Chiếu Rạp', slug: 'chieu-rap', href: '/danh-sach/chieu-rap' },
    ...dynamicPills,
  ];

  const moreHref = categories.length > 7 ? `/the-loai/${categories[7].slug}` : '/danh-sach/phim-moi';

  return (
    <section className="w-full px-4 sm:px-8 lg:px-10 py-3.5 bg-surface-container-lowest/60 border-b border-surface-variant/20 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2.5 flex-nowrap shrink-0">
          {pills.map((pill) => {
            const isActive = selectedSlug === pill.slug;
            return (
              <Link
                key={pill.slug}
                href={pill.href}
                onClick={() => setSelectedSlug(pill.slug)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-container text-surface-container-lowest font-bold shadow-[0_0_16px_rgba(160,120,255,0.4)] scale-[1.02]'
                    : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary'
                }`}
              >
                {pill.name}
              </Link>
            );
          })}
        </div>

        <Link
          href={moreHref}
          className="hidden md:flex items-center gap-1.5 text-primary text-xs font-bold hover:underline shrink-0 group transition-all"
        >
          <span>{categories.length > 7 ? `+${categories.length - 7} Chủ Đề` : 'Xem thêm'}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </section>
  );
}

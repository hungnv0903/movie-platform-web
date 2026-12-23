import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { notFound } from 'next/navigation';
import {
  Calendar,
  Film,
  Sparkles,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { getActorBySlug, getMoviesByActor, getMovies } from '@/lib/api';
import MovieCard from '@/components/common/MovieCard';
import ActorDetailActions from '@/components/movie/ActorDetailActions';
import { Movie } from '@/lib/types';

interface ActorDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ActorDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const actor = await getActorBySlug(slug);
    if (!actor) return { title: 'Không tìm thấy diễn viên - BuPhim' };

    const title = `Diễn viên ${actor.name} - Thông Tin & Phim Mới Nhất | BuPhim`;
    const description = actor.bio
      ? actor.bio.slice(0, 160)
      : `Thông tin tiểu sử, hình ảnh và danh sách tất cả các bộ phim của diễn viên ${actor.name} tại BuPhim.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: actor.avatar ? [{ url: actor.avatar }] : [],
        type: 'profile',
      },
    };
  } catch {
    return { title: 'Chi tiết diễn viên - BuPhim' };
  }
}

export default async function ActorDetailPage({ params }: ActorDetailPageProps) {
  const { slug } = await params;

  let actor;
  try {
    actor = await getActorBySlug(slug);
  } catch {
    notFound();
  }

  if (!actor) notFound();

  // Fetch movies by actor relation first, with keyword search fallback
  let movies: Movie[] = [];
  try {
    if (actor._id) {
      movies = await getMoviesByActor(actor._id);
    }
  } catch (err) {
    console.error('Error fetching movies by actor ref:', err);
  }

  // Fallback: If 0 movies found by direct ref, search by actor name in movies
  if (!movies || movies.length === 0) {
    try {
      const searchRes = await getMovies({ actor: actor.name, limit: 24 });
      movies = searchRes.items || [];
    } catch (err) {
      console.error('Error fallback searching movies by actor name:', err);
    }
  }

  const birthDateFormatted = actor.birth_date
    ? new Date(actor.birth_date).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : undefined;

  const initials = actor.name
    ? actor.name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'DV';

  return (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-5 sm:py-8 flex flex-col gap-5 sm:gap-8">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-outline font-medium">
        <Link href="/" className="hover:text-primary transition-colors shrink-0">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link href="/dien-vien" className="hover:text-primary transition-colors shrink-0">
          Diễn viên
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-on-surface font-semibold truncate">{actor.name}</span>
      </div>

      {/* Main 2-Column Layout matching design/actorr-detail.html */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Sidebar: Actor Profile Card (4 Columns) */}
        <aside className="lg:col-span-4 xl:col-span-4 glass-panel rounded-2xl p-5 sm:p-7 flex flex-col gap-5 sm:gap-6 shadow-xl border border-surface-variant/40">
          {/* Avatar Container */}
          <div className="flex flex-col items-center text-center">
            <div className="relative group mb-4">
              <div className="relative w-28 h-28 sm:w-44 sm:h-44 rounded-2xl overflow-hidden ring-4 ring-primary/40 shadow-[0_0_30px_rgba(160,120,255,0.3)] bg-surface-container-highest">
                {actor.avatar ? (
                  <SmartImage
                    src={actor.avatar}
                    alt={actor.name}
                    fill
                    sizes="(min-width: 640px) 176px, 144px"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-surface-container to-surface-container-highest text-4xl font-black text-primary">
                    {initials}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-primary to-secondary text-[11px] font-bold px-2.5 py-1 rounded-full text-[#0b0f10] shadow-md flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                <span>Official</span>
              </div>
            </div>

            {/* Name & Title */}
            <h1 className="text-xl sm:text-2xl font-black text-on-surface tracking-tight">
              {actor.name}
            </h1>
            <p className="text-xs font-semibold text-primary mt-1">
              {actor.nationality || 'Diễn viên điện ảnh'}
            </p>

            {/* Action Buttons */}
            <ActorDetailActions actorSlug={actor.slug || actor._id} actorName={actor.name} />
          </div>

          {/* Actor Detailed Meta Information */}
          <div className="space-y-4 text-xs border-t border-surface-variant/30 pt-5 text-on-surface-variant">
            {actor.bio && (
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-primary mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Tiểu sử & Sự nghiệp:
                </span>
                <p className="leading-relaxed text-on-surface/90 text-justify whitespace-pre-line text-xs font-light">
                  {actor.bio}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-surface-container p-3 rounded-xl border border-surface-variant/30">
                <span className="text-[10px] text-outline font-bold uppercase block">
                  Quốc tịch:
                </span>
                <span className="text-on-surface font-semibold text-xs mt-0.5 block">
                  {actor.nationality || 'Đang cập nhật'}
                </span>
              </div>
              <div className="bg-surface-container p-3 rounded-xl border border-surface-variant/30">
                <span className="text-[10px] text-outline font-bold uppercase block">
                  Nghề nghiệp:
                </span>
                <span className="text-on-surface font-semibold text-xs mt-0.5 block">
                  Diễn viên, Nghệ sĩ
                </span>
              </div>
            </div>

            {birthDateFormatted && (
              <div className="bg-surface-container p-3 rounded-xl border border-surface-variant/30 flex items-center gap-3">
                <Calendar className="w-4 h-4 text-secondary shrink-0" />
                <div>
                  <span className="text-[10px] text-outline font-bold uppercase block">
                    Ngày sinh:
                  </span>
                  <span className="text-on-surface font-semibold text-xs">
                    {birthDateFormatted}
                  </span>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right Section: Filmography (8 Columns) */}
        <section className="lg:col-span-8 xl:col-span-8 flex flex-col gap-6">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-surface-variant/30">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-on-surface flex items-center gap-2.5">
                <span className="w-2.5 h-6 bg-primary-container rounded-full inline-block" />
                Các phim đã tham gia
                <span className="text-xs font-bold bg-primary-container/20 border border-primary-container/30 text-primary px-2.5 py-0.5 rounded-full ml-1">
                  {movies.length}
                </span>
              </h2>
              <p className="text-xs text-outline mt-1 pl-5">
                Toàn bộ tác phẩm điện ảnh và truyền hình có sự góp mặt của {actor.name}
              </p>
            </div>
          </div>

          {/* Filmography Movie Grid */}
          {movies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
              {movies.map((movie) => (
                <MovieCard key={movie._id || movie.slug} movie={movie} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 glass-panel rounded-2xl border border-surface-variant/30 flex flex-col items-center justify-center gap-3">
              <Film className="w-12 h-12 text-outline opacity-40" />
              <p className="text-sm text-outline">
                Chưa có dữ liệu phim của diễn viên này trên hệ thống.
              </p>
              <Link
                href="/dien-vien"
                className="mt-2 px-4 py-2 rounded-xl bg-primary-container text-[#0b0f10] text-xs font-bold"
              >
                Khám phá diễn viên khác
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

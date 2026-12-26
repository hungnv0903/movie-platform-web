'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import SmartImage from '@/components/common/SmartImage';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  TrendingUp,
  Play,
  User,
  Heart,
  History,
  Menu,
  X,
  Crown,
  LogOut,
  LogIn,
  Bell,
  ChevronDown,
  Layers,
  Globe2,
  ListVideo,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  getCategories,
  getCountries,
  getImageUrl,
  getUnreadNotificationCountApi,
  searchMovies,
} from '@/lib/api';
import { Category, Country, Movie } from '@/lib/types';

const POPULAR_SEARCHES = [
  'Dune: Part Two',
  'Solo Leveling',
  'Mai',
  'Exhuma',
  'Deadpool 3',
  'Lật Mặt 7',
];

const DEFAULT_CATEGORIES: Category[] = [
  { _id: '1', name: 'Hành Động', slug: 'hanh-dong' },
  { _id: '2', name: 'Tình Cảm', slug: 'tinh-cam' },
  { _id: '3', name: 'Hài Hước', slug: 'hai-huoc' },
  { _id: '4', name: 'Cổ Trang', slug: 'co-trang' },
  { _id: '5', name: 'Tâm Lý', slug: 'tam-ly' },
  { _id: '6', name: 'Hình Sự', slug: 'hinh-su' },
  { _id: '7', name: 'Chiến Tranh', slug: 'chien-tranh' },
  { _id: '8', name: 'Thể Thao', slug: 'the-thao' },
  { _id: '9', name: 'Võ Thuật', slug: 'vo-thuat' },
  { _id: '10', name: 'Viễn Tưởng', slug: 'vien-tuong' },
  { _id: '11', name: 'Phiêu Lưu', slug: 'phieu-luu' },
  { _id: '12', name: 'Khoa Học', slug: 'khoa-hoc' },
  { _id: '13', name: 'Kinh Dị', slug: 'kinh-di' },
  { _id: '14', name: 'Âm Nhạc', slug: 'am-nhac' },
  { _id: '15', name: 'Thần Thoại', slug: 'than-thoai' },
  { _id: '16', name: 'Tài Liệu', slug: 'tai-lieu' },
  { _id: '17', name: 'Gia Đình', slug: 'gia-dinh' },
  { _id: '18', name: 'Chính Kịch', slug: 'chinh-kich' },
  { _id: '19', name: 'Bí Ẩn', slug: 'bi-an' },
  { _id: '20', name: 'Học Đường', slug: 'hoc-duong' },
  { _id: '21', name: 'Hoạt Hình', slug: 'hoat-hinh' },
  { _id: '22', name: 'Chiếu Rạp', slug: 'chieu-rap' },
];

const DEFAULT_COUNTRIES: Country[] = [
  { _id: '1', name: 'Hàn Quốc', slug: 'han-quoc' },
  { _id: '2', name: 'Trung Quốc', slug: 'trung-quoc' },
  { _id: '3', name: 'Âu Mỹ', slug: 'au-my' },
  { _id: '4', name: 'Nhật Bản', slug: 'nhat-ban' },
  { _id: '5', name: 'Thái Lan', slug: 'thai-lan' },
  { _id: '6', name: 'Việt Nam', slug: 'viet-nam' },
  { _id: '7', name: 'Đài Loan', slug: 'dai-loan' },
  { _id: '8', name: 'Ấn Độ', slug: 'an-do' },
  { _id: '9', name: 'Hồng Kông', slug: 'hong-kong' },
  { _id: '10', name: 'Pháp', slug: 'phap' },
  { _id: '11', name: 'Anh', slug: 'anh' },
  { _id: '12', name: 'Đức', slug: 'duc' },
  { _id: '13', name: 'Canada', slug: 'canada' },
  { _id: '14', name: 'Nga', slug: 'nga' },
  { _id: '15', name: 'Tây Ban Nha', slug: 'tay-ban-nha' },
  { _id: '16', name: 'Hà Lan', slug: 'ha-lan' },
  { _id: '17', name: 'Indonesia', slug: 'indonesia' },
  { _id: '18', name: 'Philippines', slug: 'philippines' },
  { _id: '19', name: 'Úc', slug: 'uc' },
  { _id: '20', name: 'Khác', slug: 'khac' },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, logout, openAuthModal } = useAuth();

  const [searchFocused, setSearchFocused] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState<Movie[]>([]);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const [mobileCountryOpen, setMobileCountryOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [countries, setCountries] = useState<Country[]>(DEFAULT_COUNTRIES);

  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const categoryMenuRef = useRef<HTMLDivElement>(null);
  const countryMenuRef = useRef<HTMLDivElement>(null);

  const isTransparentHeader = pathname === '/' || pathname.startsWith('/phim');
  const [isScrolled, setIsScrolled] = useState(false);

  // Fetch dynamic taxonomies on mount
  useEffect(() => {
    getCategories()
      .then((data) => {
        if (Array.isArray(data)) {
          const visible = data.filter((c) => c.is_public !== false);
          if (visible.length > 0) setCategories(visible);
        }
      })
      .catch(() => {});

    getCountries()
      .then((data) => {
        if (Array.isArray(data)) {
          const visible = data.filter((c) => c.is_public !== false);
          if (visible.length > 0) setCountries(visible);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserDropdownOpen(false);
      }
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(target)) {
        setCategoryDropdownOpen(false);
      }
      if (countryMenuRef.current && !countryMenuRef.current.contains(target)) {
        setCountryDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isTransparentHeader) {
      return;
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isTransparentHeader]);

  // Debounced live search autocomplete suggestions
  useEffect(() => {
    const trimmed = searchKeyword.trim();
    if (!searchFocused || trimmed.length < 2) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setIsSearchingSuggestions(true);
      searchMovies(trimmed, 1, 6)
        .then((res) => {
          if (!cancelled) {
            setSearchSuggestions(Array.isArray(res?.items) ? res.items : []);
          }
        })
        .catch(() => {
          if (!cancelled) setSearchSuggestions([]);
        })
        .finally(() => {
          if (!cancelled) setIsSearchingSuggestions(false);
        });
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchKeyword, searchFocused]);

  // Fetch unread notification count when logged in
  useEffect(() => {
    if (!token || !user) {
      return;
    }
    let cancelled = false;
    const loadUnread = () => {
      getUnreadNotificationCountApi(token)
        .then((res) => {
          if (!cancelled && typeof res?.unreadCount === 'number') {
            setUnreadCount(res.unreadCount);
          }
        })
        .catch(() => {});
    };
    loadUnread();
    const handleUpdated = () => loadUnread();
    window.addEventListener('notifications-updated', handleUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener('notifications-updated', handleUpdated);
    };
  }, [token, user, pathname]);

  const effectiveUnreadCount = token && user ? unreadCount : 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      setSearchFocused(false);
      router.push(`/tim-kiem?keyword=${encodeURIComponent(searchKeyword.trim())}`);
    }
  };

  const navLinks = [
    { label: 'Phim Lẻ', href: '/danh-sach/phim-le' },
    { label: 'Phim Bộ', href: '/danh-sach/phim-bo' },
    { label: 'Chiếu Rạp', href: '/danh-sach/chieu-rap' },
    { label: 'Hoạt Hình', href: '/danh-sach/hoat-hinh' },
  ];

  const headerClass = isTransparentHeader
    ? isScrolled
      ? 'fixed top-0 left-0 right-0 z-50 bg-[#0b0f10]/95 backdrop-blur-2xl border-0 shadow-lg shadow-black/40 transition-[background-color,box-shadow] duration-300'
      : 'fixed top-0 left-0 right-0 z-50 bg-transparent border-0 shadow-none transition-[background-color,box-shadow] duration-300'
    : 'sticky top-0 z-50 w-full glass-nav border-0 shadow-lg shadow-black/40 transition-[background-color,box-shadow] duration-200';

  return (
    <header className={headerClass}>
      <div className="w-full px-3.5 sm:px-8 lg:px-10 h-14 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo & Main Navigation */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-tr from-primary-container to-secondary flex items-center justify-center shadow-[0_0_20px_rgba(160,120,255,0.4)] transition-transform duration-300 group-hover:scale-105 shrink-0">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 text-[#0b0f10] fill-current ml-0.5" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-base sm:text-xl font-extrabold tracking-tight text-on-surface flex items-center gap-0.5 leading-none">
                Bu<span className="text-primary">Phim</span>
              </span>
              <span className="text-[9px] sm:text-[10px] text-outline tracking-wider uppercase font-semibold mt-0.5">
                Bú phim cả ngày
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-4 2xl:gap-5 shrink-0">
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-1 py-2 border-b-2 text-[13px] 2xl:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-primary border-primary'
                      : 'text-on-surface-variant border-transparent hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Thể Loại Mega Dropdown */}
            <div
              ref={categoryMenuRef}
              className="relative"
              onMouseEnter={() => setCategoryDropdownOpen(true)}
              onMouseLeave={() => setCategoryDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                className={`px-1 py-2 border-b-2 text-[13px] 2xl:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 flex items-center gap-1 ${
                  pathname.startsWith('/the-loai') || categoryDropdownOpen
                    ? 'text-primary border-primary'
                    : 'text-on-surface-variant border-transparent hover:text-on-surface'
                }`}
              >
                <span>Thể Loại</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    categoryDropdownOpen ? 'rotate-180 text-primary' : ''
                  }`}
                />
              </button>

              {categoryDropdownOpen && (
                <div className="absolute left-0 top-full pt-2 z-50 animate-fade-in w-[440px]">
                  <div className="p-4 rounded-2xl bg-surface-container-high/95 backdrop-blur-2xl border border-surface-variant/40 shadow-[0_16px_40px_rgba(0,0,0,0.85)] flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs font-bold text-outline uppercase tracking-wider pb-2 border-b border-surface-variant/30">
                      <span className="flex items-center gap-1.5 text-primary">
                        <Layers className="w-3.5 h-3.5" />
                        Tất Cả Thể Loại
                      </span>
                      <span>{categories.length} thể loại</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 max-h-80 overflow-y-auto pr-1">
                      {categories.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={cat.slug === 'chieu-rap' ? '/danh-sach/chieu-rap' : `/the-loai/${cat.slug}`}
                          onClick={() => setCategoryDropdownOpen(false)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-primary-container/20 hover:text-primary transition-colors truncate"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quốc Gia Mega Dropdown */}
            <div
              ref={countryMenuRef}
              className="relative"
              onMouseEnter={() => setCountryDropdownOpen(true)}
              onMouseLeave={() => setCountryDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
                className={`px-1 py-2 border-b-2 text-[13px] 2xl:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 flex items-center gap-1 ${
                  pathname.startsWith('/quoc-gia') || countryDropdownOpen
                    ? 'text-primary border-primary'
                    : 'text-on-surface-variant border-transparent hover:text-on-surface'
                }`}
              >
                <span>Quốc Gia</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    countryDropdownOpen ? 'rotate-180 text-primary' : ''
                  }`}
                />
              </button>

              {countryDropdownOpen && (
                <div className="absolute left-0 top-full pt-2 z-50 animate-fade-in w-[360px]">
                  <div className="p-4 rounded-2xl bg-surface-container-high/95 backdrop-blur-2xl border border-surface-variant/40 shadow-[0_16px_40px_rgba(0,0,0,0.85)] flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs font-bold text-outline uppercase tracking-wider pb-2 border-b border-surface-variant/30">
                      <span className="flex items-center gap-1.5 text-secondary">
                        <Globe2 className="w-3.5 h-3.5" />
                        Quốc Gia Điện Ảnh
                      </span>
                      <span>{countries.length} quốc gia</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 max-h-80 overflow-y-auto pr-1">
                      {countries.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/quoc-gia/${c.slug}`}
                          onClick={() => setCountryDropdownOpen(false)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-primary-container/20 hover:text-secondary transition-colors truncate"
                        >
                          {c.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Search, VIP Badge, User Menu */}
        <div className="flex items-center gap-3 md:gap-4">
          {/* Search Box */}
          <div ref={searchRef} className="relative hidden md:block w-52 lg:w-60 2xl:w-72 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className={`flex items-center w-full h-11 px-3.5 rounded-xl bg-surface-container-high/90 transition-all duration-200 border ${
                searchFocused
                  ? 'border-primary-container shadow-[0_0_20px_rgba(160,120,255,0.25)]'
                  : 'border-transparent hover:border-surface-variant'
              }`}
            >
              <Search
                className={`w-4 h-4 mr-2.5 transition-colors ${
                  searchFocused ? 'text-primary' : 'text-outline'
                }`}
              />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchKeyword(val);
                  if (val.trim().length < 2) {
                    setSearchSuggestions([]);
                    setIsSearchingSuggestions(false);
                  }
                }}
                onFocus={() => setSearchFocused(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchFocused(false);
                }}
                placeholder="Tìm phim, diễn viên..."
                className="w-full bg-transparent border-none outline-none text-sm text-on-surface placeholder:text-outline"
              />
            </form>

            {/* Autocomplete / Popular Searches Dropdown */}
            {searchFocused && (
              <div className="absolute left-0 right-0 top-12 mt-1.5 p-3.5 rounded-xl bg-surface-container-high/95 backdrop-blur-xl border border-surface-variant flex flex-col gap-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.85)] z-50 min-w-[300px]">
                {searchKeyword.trim().length >= 2 ? (
                  <>
                    <div className="flex items-center justify-between text-[11px] text-outline font-semibold px-1">
                      <span>Gợi ý tìm kiếm</span>
                      {isSearchingSuggestions && <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />}
                    </div>
                    {isSearchingSuggestions && searchSuggestions.length === 0 ? (
                      <div className="py-4 text-center text-xs text-outline">Đang tìm phim...</div>
                    ) : searchSuggestions.length > 0 ? (
                      <div className="flex flex-col gap-1 max-h-80 overflow-y-auto">
                        {searchSuggestions.map((item) => (
                          <Link
                            key={item._id || item.slug}
                            href={`/phim/${item.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-surface-container transition-colors group"
                          >
                            <div className="relative w-10 h-14 shrink-0 rounded overflow-hidden bg-surface-container-highest">
                              <SmartImage
                                src={getImageUrl(item.poster_url || item.thumb_url)}
                                alt={item.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-white group-hover:text-primary truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-outline truncate">
                                {item.origin_name ? `${item.origin_name} • ` : ''}
                                {item.year || 'N/A'} • {item.quality || 'HD'}
                              </p>
                            </div>
                          </Link>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            router.push(`/tim-kiem?keyword=${encodeURIComponent(searchKeyword.trim())}`);
                          }}
                          className="mt-1 py-2 text-center text-xs font-semibold text-primary hover:text-white bg-surface-container/60 hover:bg-primary-container/20 rounded-lg transition-colors"
                        >
                          Xem tất cả kết quả cho &quot;{searchKeyword.trim()}&quot;
                        </button>
                      </div>
                    ) : (
                      <div className="py-4 text-center text-xs text-outline">
                        Không tìm thấy phim phù hợp
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-xs text-outline font-semibold">
                      <span>Tìm Kiếm Phổ Biến</span>
                      <TrendingUp className="w-4 h-4 text-tertiary" />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setSearchKeyword(term);
                            setSearchFocused(false);
                            router.push(`/tim-kiem?keyword=${encodeURIComponent(term)}`);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-surface-container text-xs text-on-surface-variant hover:text-primary hover:bg-surface-container-highest transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* VIP PRO Badge */}
          <Link
            href="/vip"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 hover:brightness-110 shadow-[0_0_16px_rgba(251,191,36,0.35)] transition-all"
          >
            <Crown className="w-3.5 h-3.5 fill-current" />
            <span>VIP PRO</span>
          </Link>

          {/* User Menu & Notification Controls */}
          {user ? (
            <div className="flex items-center gap-3">
              {/* Notification Icon */}
              <Link
                href="/tai-khoan?tab=notifications"
                aria-label="Thông báo"
                className="flex items-center justify-center px-3 py-1.5 text-slate-300 hover:text-white transition-colors relative"
              >
                <Bell className="w-5 h-5" />
                {effectiveUnreadCount > 0 && (
                  <span className="absolute top-0.5 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_8px_rgba(244,63,94,0.7)]">
                    {effectiveUnreadCount > 99 ? '99+' : effectiveUnreadCount}
                  </span>
                )}
              </Link>

              {/* Current User Avatar Capsule */}
              <div ref={userMenuRef} className="relative flex items-center">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1.5 p-0.5 rounded-full hover:opacity-90 transition-opacity focus:outline-none"
                  aria-label="Tài khoản cá nhân"
                >
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full ring-2 ring-primary-container/60 overflow-hidden bg-slate-700 flex items-center justify-center text-sm font-bold text-white shadow-inner">
                      {user.avatar ? (
                        <SmartImage
                          src={getImageUrl(user.avatar)}
                          alt={user.name || user.username}
                          width={36}
                          height={36}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-slate-300" />
                      )}
                    </div>
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#101415] rounded-full" />
                  </div>

                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform hidden sm:block ${
                      userDropdownOpen ? 'rotate-180 text-primary' : ''
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 top-12 mt-1 w-60 p-2 rounded-2xl bg-surface-container-high/95 backdrop-blur-2xl border border-surface-variant flex flex-col gap-1 shadow-[0_16px_40px_rgba(0,0,0,0.8)] z-50 animate-fade-in">
                    <div className="px-3.5 py-2.5 bg-surface-container rounded-xl mb-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-white truncate">{user.name || user.username}</p>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-amber-300 bg-amber-400/15 border border-amber-400/30">
                          {user.role === 'admin' ? 'Admin' : 'Thành viên'}
                        </span>
                      </div>
                      <p className="text-xs text-outline truncate mt-0.5">{user.email}</p>
                    </div>

                    <Link
                      href="/tai-khoan"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-surface-container transition-colors"
                    >
                      <User className="w-4 h-4 text-primary" />
                      <span>Hồ sơ cá nhân</span>
                    </Link>

                    <Link
                      href="/tai-khoan?tab=favorites"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-surface-container transition-colors"
                    >
                      <Heart className="w-4 h-4 text-rose-400" />
                      <span>Phim yêu thích</span>
                    </Link>

                    <Link
                      href="/tai-khoan?tab=playlists"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-surface-container transition-colors"
                    >
                      <ListVideo className="w-4 h-4 text-secondary" />
                      <span>Danh sách phát</span>
                    </Link>

                    <Link
                      href="/tai-khoan?tab=resume"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-surface-container transition-colors"
                    >
                      <History className="w-4 h-4 text-amber-400" />
                      <span>Lịch sử xem</span>
                    </Link>

                    <div className="h-px bg-surface-variant/40 my-1" />

                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-rose-300 hover:text-white hover:bg-rose-950/30 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-xs font-bold text-on-surface hover:text-primary transition-all border border-surface-variant/40"
            >
              <LogIn className="w-4 h-4 text-primary" />
              <span>Đăng Nhập</span>
            </button>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            className="xl:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-surface-container flex items-center justify-center text-on-surface"
          >
            {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-surface-container-lowest/95 backdrop-blur-2xl border-t border-surface-variant px-4 py-4 flex flex-col gap-2 max-h-[85vh] overflow-y-auto">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="flex items-center h-10 px-3 rounded-lg bg-surface-container mb-2">
            <Search className="w-4 h-4 mr-2 text-outline" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Tìm phim, diễn viên..."
              className="w-full bg-transparent border-none outline-none text-sm text-on-surface"
            />
          </form>

          {navLinks.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-primary underline decoration-primary decoration-2 underline-offset-8'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* Mobile Thể Loại Accordion */}
          <div className="border-t border-surface-variant/30 pt-2">
            <button
              type="button"
              onClick={() => setMobileCatOpen(!mobileCatOpen)}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold text-on-surface hover:bg-surface-container rounded-lg"
            >
              <span className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                Thể Loại
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileCatOpen ? 'rotate-180' : ''}`} />
            </button>
            {mobileCatOpen && (
              <div className="grid grid-cols-2 gap-1.5 p-2 bg-surface-container/40 rounded-xl mt-1">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    href={c.slug === 'chieu-rap' ? '/danh-sach/chieu-rap' : `/the-loai/${c.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-2.5 py-1 text-xs text-slate-300 hover:text-primary truncate"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Quốc Gia Accordion */}
          <div className="border-t border-surface-variant/30 pt-2">
            <button
              type="button"
              onClick={() => setMobileCountryOpen(!mobileCountryOpen)}
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold text-on-surface hover:bg-surface-container rounded-lg"
            >
              <span className="flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-secondary" />
                Quốc Gia
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileCountryOpen ? 'rotate-180' : ''}`} />
            </button>
            {mobileCountryOpen && (
              <div className="grid grid-cols-2 gap-1.5 p-2 bg-surface-container/40 rounded-xl mt-1">
                {countries.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/quoc-gia/${c.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-2.5 py-1 text-xs text-slate-300 hover:text-secondary truncate"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {!user && (
            <div className="sm:hidden border-t border-surface-variant/30 pt-3 mt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('login');
                }}
                className="w-full h-10 rounded-xl bg-gradient-to-r from-primary-container to-inverse-primary text-[#0b0f10] text-sm font-bold flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(160,120,255,0.3)]"
              >
                <LogIn className="w-4 h-4" />
                <span>Đăng Nhập</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

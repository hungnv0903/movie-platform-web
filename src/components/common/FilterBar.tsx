import React from 'react';
import { Filter, Search, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { Category, Country } from '@/lib/types';

interface FilterBarProps {
  actionPath: string;
  categories?: Category[];
  countries?: Country[];
  selectedCategory?: string;
  selectedCountry?: string;
  selectedYear?: string;
  selectedSort?: string;
  keyword?: string;
  showSearch?: boolean;
  hideCategory?: boolean;
  hideCountry?: boolean;
}

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 18 }, (_, i) => CURRENT_YEAR - i);

const SORT_OPTIONS = [
  { value: '-year', label: 'Năm mới nhất' },
  { value: '-updatedAt', label: 'Mới cập nhật' },
  { value: '-view', label: 'Xem nhiều nhất' },
  { value: 'year', label: 'Năm cũ nhất' },
];

export default function FilterBar({
  actionPath,
  categories = [],
  countries = [],
  selectedCategory = '',
  selectedCountry = '',
  selectedYear = '',
  selectedSort = '-year',
  keyword = '',
  showSearch = false,
  hideCategory = false,
  hideCountry = false,
}: FilterBarProps) {
  const hasActiveFilters = Boolean(
    selectedCategory || selectedCountry || selectedYear || (selectedSort && selectedSort !== '-year')
  );

  return (
    <form
      action={actionPath}
      method="GET"
      className="glass-panel rounded-2xl p-3 sm:p-4 grid grid-cols-2 sm:flex sm:flex-wrap sm:items-end gap-2.5 sm:gap-3 border border-surface-variant/30"
    >
      {showSearch && (
        <div className="col-span-2 sm:flex-1 flex flex-col gap-1 sm:min-w-[200px]">
          <label htmlFor="filter-keyword" className="text-[11px] font-bold uppercase tracking-wider text-outline">
            Từ khóa
          </label>
          <div className="flex items-center h-10 px-3 rounded-xl bg-surface-container border border-surface-variant/40 focus-within:border-primary-container">
            <Search className="w-4 h-4 text-outline mr-2 shrink-0" />
            <input
              id="filter-keyword"
              type="text"
              name="keyword"
              defaultValue={keyword}
              placeholder="Nhập tên phim, diễn viên..."
              className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-on-surface placeholder:text-outline"
            />
          </div>
        </div>
      )}

      {!hideCategory && categories.length > 0 && (
        <div className="flex flex-col gap-1 min-w-0 sm:min-w-[150px]">
          <label htmlFor="filter-category" className="text-[11px] font-bold uppercase tracking-wider text-outline">
            Thể loại
          </label>
          <select
            id="filter-category"
            name="category"
            defaultValue={selectedCategory}
            className="w-full h-10 px-2.5 sm:px-3 rounded-xl bg-surface-container border border-surface-variant/40 text-xs text-on-surface outline-none focus:border-primary-container"
          >
            <option value="">Tất cả thể loại</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {!hideCountry && countries.length > 0 && (
        <div className="flex flex-col gap-1 min-w-0 sm:min-w-[150px]">
          <label htmlFor="filter-country" className="text-[11px] font-bold uppercase tracking-wider text-outline">
            Quốc gia
          </label>
          <select
            id="filter-country"
            name="country"
            defaultValue={selectedCountry}
            className="w-full h-10 px-2.5 sm:px-3 rounded-xl bg-surface-container border border-surface-variant/40 text-xs text-on-surface outline-none focus:border-primary-container"
          >
            <option value="">Tất cả quốc gia</option>
            {countries.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-col gap-1 min-w-0 sm:min-w-[120px]">
        <label htmlFor="filter-year" className="text-[11px] font-bold uppercase tracking-wider text-outline">
          Năm phát hành
        </label>
        <select
          id="filter-year"
          name="year"
          defaultValue={selectedYear}
          className="w-full h-10 px-2.5 sm:px-3 rounded-xl bg-surface-container border border-surface-variant/40 text-xs text-on-surface outline-none focus:border-primary-container"
        >
          <option value="">Tất cả năm</option>
          {YEAR_OPTIONS.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1 min-w-0 sm:min-w-[140px]">
        <label htmlFor="filter-sort" className="text-[11px] font-bold uppercase tracking-wider text-outline">
          Sắp xếp
        </label>
        <select
          id="filter-sort"
          name="sort"
          defaultValue={selectedSort}
          className="w-full h-10 px-2.5 sm:px-3 rounded-xl bg-surface-container border border-surface-variant/40 text-xs text-on-surface outline-none focus:border-primary-container"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="col-span-2 sm:col-span-1 flex items-center gap-2">
        <button
          type="submit"
          className="flex-1 sm:flex-none justify-center h-10 px-4 rounded-xl bg-primary-container text-[#0b0f10] text-xs font-bold hover:brightness-110 transition-all inline-flex items-center gap-1.5 shadow-[0_0_12px_rgba(160,120,255,0.25)]"
        >
          <Filter className="w-3.5 h-3.5" />
          <span>Lọc phim</span>
        </button>

        {hasActiveFilters && (
          <Link
            href={showSearch && keyword ? `${actionPath}?keyword=${encodeURIComponent(keyword)}` : actionPath}
            className="h-10 px-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface text-xs font-semibold border border-surface-variant/40 inline-flex items-center gap-1.5 transition-colors shrink-0"
            title="Đặt lại bộ lọc"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Đặt lại</span>
          </Link>
        )}
      </div>
    </form>
  );
}

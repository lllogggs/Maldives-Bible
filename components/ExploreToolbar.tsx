import React from 'react';
import {
  TransportationType,
  type Filters,
  type PreferredConditions,
  type SortOption,
} from '../types';
import { ChevronDownIcon, FilterIcon, SearchIcon, XIcon } from './icons/Icons';
import {
  REFERENCE_EXCHANGE_RATE_KRW,
  buildCriteriaBadges,
} from '../utils/resortInsights';

interface ExploreToolbarProps {
  filters: Filters;
  preferred: PreferredConditions;
  sortOption: SortOption;
  resultCount: number;
  totalCount: number;
  isImageEditMode: boolean;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  filterTriggerRef: React.RefObject<HTMLButtonElement | null>;
  onSearchChange: (value: string) => void;
  onFilterChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  onBatchFilterChange: (patch: Partial<Filters>) => void;
  onSortChange: (sort: SortOption) => void;
  onOpenFilterDrawer: () => void;
  onResetAll: () => void;
}

const getBudgetPresetValue = (filters: Filters): string => {
  if (filters.minPrice === 0 && filters.maxPrice === 4500) return 'under-4500';
  if (filters.minPrice === 4500 && filters.maxPrice === 7500) return '4500-7500';
  if (filters.minPrice === 7500 && filters.maxPrice === 50000) return 'over-7500';
  if (filters.minPrice === 0 && filters.maxPrice === 50000) return 'any';
  return 'custom';
};

const getTransportPresetValue = (filters: Filters): string => {
  if (filters.transportation.length === 0) return 'any';
  if (filters.transportation.length === 1) return filters.transportation[0];
  return 'custom';
};

const getExperiencePresetValue = (filters: Filters): string => {
  if ((filters.minSnorkeling ?? 0) >= 4.5 && !filters.hasPrivatePool && filters.roomTypes.length === 0) {
    return 'snorkeling';
  }
  if (filters.hasPrivatePool && filters.roomTypes.includes('water') && (filters.minSnorkeling ?? 0) === 0) {
    return 'water-pool';
  }
  if (filters.minRestaurants >= 4 && !filters.hasPrivatePool && (filters.minSnorkeling ?? 0) === 0) {
    return 'dining';
  }
  if ((filters.minSnorkeling ?? 0) === 0 && !filters.hasPrivatePool && filters.roomTypes.length === 0 && filters.minRestaurants === 0) {
    return 'any';
  }
  return 'custom';
};

const ExploreToolbar: React.FC<ExploreToolbarProps> = ({
  filters,
  preferred,
  sortOption,
  resultCount,
  totalCount,
  isImageEditMode,
  searchInputRef,
  filterTriggerRef,
  onSearchChange,
  onFilterChange,
  onBatchFilterChange,
  onSortChange,
  onOpenFilterDrawer,
  onResetAll,
}) => {
  const budgetPreset = getBudgetPresetValue(filters);
  const transportPreset = getTransportPresetValue(filters);
  const experiencePreset = getExperiencePresetValue(filters);

  const activeBadges = buildCriteriaBadges(filters, preferred);
  const preferredCount = Object.values(preferred).filter(Boolean).length;
  const activeConditionCount = activeBadges.length;

  const handleBudgetSelect = (value: string) => {
    if (value === 'under-4500') onBatchFilterChange({ minPrice: 0, maxPrice: 4500 });
    else if (value === '4500-7500') onBatchFilterChange({ minPrice: 4500, maxPrice: 7500 });
    else if (value === 'over-7500') onBatchFilterChange({ minPrice: 7500, maxPrice: 50000 });
    else onBatchFilterChange({ minPrice: 0, maxPrice: 50000 });
  };

  const handleTransportSelect = (value: string) => {
    if (value === 'any') onFilterChange('transportation', []);
    else if (
      value === TransportationType.Boat ||
      value === TransportationType.Seaplane ||
      value === TransportationType.Domestic
    ) {
      onFilterChange('transportation', [value]);
    }
  };

  const handleExperienceSelect = (value: string) => {
    if (value === 'snorkeling') {
      onBatchFilterChange({ minSnorkeling: 4.5, hasPrivatePool: false, roomTypes: [], minRestaurants: 0 });
    } else if (value === 'water-pool') {
      onBatchFilterChange({ minSnorkeling: 0, hasPrivatePool: true, roomTypes: ['water'], minRestaurants: 0 });
    } else if (value === 'dining') {
      onBatchFilterChange({ minSnorkeling: 0, hasPrivatePool: false, roomTypes: [], minRestaurants: 4 });
    } else {
      onBatchFilterChange({ minSnorkeling: 0, hasPrivatePool: false, roomTypes: [], minRestaurants: 0 });
    }
  };

  return (
    <div className="space-y-3">
      {/* Sticky Top Bar (No left sidebar, no endless horizontal chips) */}
      <div className="sticky top-[57px] z-30 -mx-4 border-y border-[#E5E2DA] bg-[#FAF9F6]/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-2xl lg:border lg:bg-white/95 lg:px-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          {/* Search Input */}
          <div className="relative min-w-0 flex-1 lg:max-w-[280px]">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#7A8A99]">
              <SearchIcon />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              aria-label="리조트 이름 또는 아톨 검색"
              placeholder="리조트명·영문명·아톨 검색"
              value={filters.searchTerm}
              onChange={event => onSearchChange(event.target.value)}
              className="h-10 w-full rounded-xl border border-[#E2DDD2] bg-white pl-9 pr-8 text-sm text-[#0B253A] placeholder:text-[#8896A4] focus:border-[#0A6C74] focus:outline-none focus:ring-2 focus:ring-[#0A6C74]/15"
            />
            {filters.searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="검색어 지우기"
                className="absolute inset-y-0 right-1.5 inline-flex items-center px-1 text-[#7A8A99] hover:text-[#0B253A]"
              >
                <XIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* 3 Core Conditions + All Conditions Drawer Button */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-1 lg:items-center">
            {/* 1. Budget */}
            <div className="relative min-w-0 lg:w-[155px]">
              <select
                aria-label="4박 리조트 참고 예산"
                value={budgetPreset}
                onChange={event => handleBudgetSelect(event.target.value)}
                className={`h-10 w-full appearance-none rounded-xl border pl-3 pr-8 text-xs font-semibold focus:border-[#0A6C74] focus:outline-none sm:text-sm ${
                  budgetPreset !== 'any'
                    ? 'border-[#0A6C74] bg-[#EDF6F6] text-[#0A5A61]'
                    : 'border-[#E2DDD2] bg-white text-[#415466]'
                }`}
              >
                <option value="any">리조트 예산: 전체</option>
                <option value="under-4500">$4,500 이하</option>
                <option value="4500-7500">$4,500~$7,500</option>
                <option value="over-7500">$7,500 이상</option>
                {budgetPreset === 'custom' && <option value="custom">예산 직접 설정됨</option>}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[#607182]">
                <ChevronDownIcon className="h-4 w-4" />
              </div>
            </div>

            {/* 2. Transfer */}
            <div className="relative min-w-0 lg:w-[148px]">
              <select
                aria-label="말레 공항 이동 부담"
                value={transportPreset}
                onChange={event => handleTransportSelect(event.target.value)}
                className={`h-10 w-full appearance-none rounded-xl border pl-3 pr-8 text-xs font-semibold focus:border-[#0A6C74] focus:outline-none sm:text-sm ${
                  transportPreset !== 'any'
                    ? 'border-[#0A6C74] bg-[#EDF6F6] text-[#0A5A61]'
                    : 'border-[#E2DDD2] bg-white text-[#415466]'
                }`}
              >
                <option value="any">이동 부담: 전체</option>
                <option value={TransportationType.Boat}>보트 (피로 적음)</option>
                <option value={TransportationType.Seaplane}>수상비행기</option>
                <option value={TransportationType.Domestic}>국내선 (+보트)</option>
                {transportPreset === 'custom' && <option value="custom">이동 복수 선택</option>}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[#607182]">
                <ChevronDownIcon className="h-4 w-4" />
              </div>
            </div>

            {/* 3. Experience */}
            <div className="relative min-w-0 lg:w-[162px]">
              <select
                aria-label="중요한 경험 조건"
                value={experiencePreset}
                onChange={event => handleExperienceSelect(event.target.value)}
                className={`h-10 w-full appearance-none rounded-xl border pl-3 pr-8 text-xs font-semibold focus:border-[#0A6C74] focus:outline-none sm:text-sm ${
                  experiencePreset !== 'any'
                    ? 'border-[#0A6C74] bg-[#EDF6F6] text-[#0A5A61]'
                    : 'border-[#E2DDD2] bg-white text-[#415466]'
                }`}
              >
                <option value="any">중요한 경험: 전체</option>
                <option value="snorkeling">스노클링 4.5+</option>
                <option value="water-pool">워터빌라·개인풀</option>
                <option value="dining">레스토랑 4곳+</option>
                {experiencePreset === 'custom' && <option value="custom">경험 상세 설정됨</option>}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[#607182]">
                <ChevronDownIcon className="h-4 w-4" />
              </div>
            </div>

            {/* All Conditions Drawer Trigger */}
            <button
              ref={filterTriggerRef}
              type="button"
              onClick={onOpenFilterDrawer}
              className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors sm:text-sm ${
                activeConditionCount > 0 || preferredCount > 0
                  ? 'border-[#0B253A] bg-[#0B253A] text-white hover:bg-[#163A57]'
                  : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#0B253A] hover:border-[#0B253A]'
              }`}
            >
              <FilterIcon className="h-4 w-4" />
              <span>전체 조건</span>
              {activeConditionCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1 text-[11px] tabular-nums">
                  {activeConditionCount}
                </span>
              )}
            </button>
          </div>

          {/* Sort + Count */}
          <div className="flex items-center justify-between gap-2 lg:ml-auto lg:justify-end">
            <span className="text-xs font-semibold tabular-nums text-[#5A6B7B]">
              {resultCount === totalCount ? `총 ${resultCount}곳` : `${totalCount}곳 중 ${resultCount}곳`}
            </span>
            <div className="relative min-w-[148px]">
              <select
                id="sort-options"
                aria-label="리조트 정렬 기준"
                value={sortOption}
                onChange={event => onSortChange(event.target.value as SortOption)}
                disabled={isImageEditMode}
                className="h-10 w-full appearance-none rounded-xl border border-[#E2DDD2] bg-white pl-3 pr-8 text-xs font-semibold text-[#0B253A] focus:border-[#0A6C74] focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 sm:text-sm"
              >
                <option value="popularity">인기순</option>
                <option value="reviews-desc">실후기 많은 순</option>
                <option value="price-asc">참고가 낮은 순</option>
                <option value="price-desc">참고가 높은 순</option>
                <option value="travelTime-asc">이동시간 짧은 순</option>
                <option value="snorkeling-desc">수중환경순</option>
                <option value="rating-desc">평점 높은 순</option>
                <option value="likes-desc">관심도순</option>
                {isImageEditMode && <option value="custom">사용자 지정순</option>}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[#607182]">
                <ChevronDownIcon className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Active Criteria Summary */}
        {activeBadges.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#EFECE4] pt-2.5">
            {activeBadges.map(badge => (
              <span
                key={badge}
                className="inline-flex items-center rounded-full border border-[#0A6C74]/25 bg-[#EDF6F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#0A5A61]"
              >
                {badge}
              </span>
            ))}
            <button
              type="button"
              onClick={onResetAll}
              className="ml-1 text-xs font-bold text-[#607182] underline underline-offset-2 hover:text-[#0B253A]"
            >
              조건 초기화
            </button>
          </div>
        )}
      </div>

      {/* Price Scope & Data Honesty Bar */}
      <p className="rounded-xl border border-[#E5E2DA] bg-white px-4 py-2.5 text-xs leading-5 text-[#5A6B7B]">
        <strong className="font-bold text-[#0B253A]">가격 기준 안내</strong> · 표시된 금액은{' '}
        <strong className="text-[#0B253A]">4박·성인 2인·올인클루시브 리조트 참고가</strong>이며 항공권과 공항 이동비(1인 왕복 별도)는 포함되지 않아요.
        원화는 1 USD = {REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원 참고 환율입니다.
      </p>
    </div>
  );
};

export default ExploreToolbar;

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

const getFeaturePresetValue = (filters: Filters): string => {
  if (filters.familyFriendly && !filters.hasPrivatePool && (filters.minSnorkeling ?? 0) === 0) return 'family';
  if ((filters.minSnorkeling ?? 0) >= 4.5 && !filters.hasPrivatePool && !filters.familyFriendly) return 'snorkeling';
  if (filters.hasPrivatePool && filters.roomTypes.includes('water') && !filters.familyFriendly) return 'water-pool';
  if (filters.minRestaurants >= 4 && !filters.hasPrivatePool && !filters.familyFriendly) return 'dining';
  if (!filters.familyFriendly && (filters.minSnorkeling ?? 0) === 0 && !filters.hasPrivatePool && filters.roomTypes.length === 0 && filters.minRestaurants === 0) {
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
  const featurePreset = getFeaturePresetValue(filters);

  const activeBadges = buildCriteriaBadges(filters, preferred);
  const activeCount = activeBadges.length;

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

  const handleFeatureSelect = (value: string) => {
    if (value === 'family') {
      onBatchFilterChange({ familyFriendly: true, minSnorkeling: 0, hasPrivatePool: false, roomTypes: [], minRestaurants: 0 });
    } else if (value === 'snorkeling') {
      onBatchFilterChange({ familyFriendly: false, minSnorkeling: 4.5, hasPrivatePool: false, roomTypes: [], minRestaurants: 0 });
    } else if (value === 'water-pool') {
      onBatchFilterChange({ familyFriendly: false, minSnorkeling: 0, hasPrivatePool: true, roomTypes: ['water'], minRestaurants: 0 });
    } else if (value === 'dining') {
      onBatchFilterChange({ familyFriendly: false, minSnorkeling: 0, hasPrivatePool: false, roomTypes: [], minRestaurants: 4 });
    } else {
      onBatchFilterChange({ familyFriendly: false, minSnorkeling: 0, hasPrivatePool: false, roomTypes: [], minRestaurants: 0 });
    }
  };

  return (
    <div className="space-y-3">
      <div className="sticky top-14 z-30 -mx-4 border-y border-gray-200 bg-white/95 px-4 py-3 backdrop-blur sm:top-16 sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-xl lg:border lg:px-3.5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          {/* Search */}
          <div className="relative min-w-0 flex-1 lg:max-w-[260px]">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <SearchIcon />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              aria-label="리조트 이름 또는 아톨 검색"
              placeholder="리조트명·브랜드·아톨 검색"
              value={filters.searchTerm}
              onChange={event => onSearchChange(event.target.value)}
              className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-8 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none"
            />
            {filters.searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="검색어 지우기"
                className="absolute inset-y-0 right-1.5 inline-flex items-center px-1 text-gray-400 hover:text-gray-900"
              >
                <XIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* 3 Quick Selects + All Filters */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-1 lg:items-center">
            <div className="relative min-w-0 lg:w-[148px]">
              <select
                aria-label="4박 참고 예산"
                value={budgetPreset}
                onChange={event => handleBudgetSelect(event.target.value)}
                className={`h-10 w-full appearance-none rounded-lg border pl-3 pr-7 text-xs font-semibold focus:border-gray-900 focus:outline-none sm:text-sm ${
                  budgetPreset !== 'any'
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : 'border-gray-200 bg-white text-gray-700'
                }`}
              >
                <option value="any" className="bg-white text-gray-900">예산 전체</option>
                <option value="under-4500" className="bg-white text-gray-900">$4,500 이하</option>
                <option value="4500-7500" className="bg-white text-gray-900">$4,500~$7,500</option>
                <option value="over-7500" className="bg-white text-gray-900">$7,500 이상</option>
                {budgetPreset === 'custom' && <option value="custom" className="bg-white text-gray-900">예산 설정됨</option>}
              </select>
              <div className={`pointer-events-none absolute inset-y-0 right-2 flex items-center ${budgetPreset !== 'any' ? 'text-white' : 'text-gray-500'}`}>
                <ChevronDownIcon className="h-4 w-4" />
              </div>
            </div>

            <div className="relative min-w-0 lg:w-[132px]">
              <select
                aria-label="이동수단"
                value={transportPreset}
                onChange={event => handleTransportSelect(event.target.value)}
                className={`h-10 w-full appearance-none rounded-lg border pl-3 pr-7 text-xs font-semibold focus:border-gray-900 focus:outline-none sm:text-sm ${
                  transportPreset !== 'any'
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : 'border-gray-200 bg-white text-gray-700'
                }`}
              >
                <option value="any" className="bg-white text-gray-900">이동 전체</option>
                <option value={TransportationType.Boat} className="bg-white text-gray-900">보트</option>
                <option value={TransportationType.Seaplane} className="bg-white text-gray-900">수상비행기</option>
                <option value={TransportationType.Domestic} className="bg-white text-gray-900">국내선</option>
                {transportPreset === 'custom' && <option value="custom" className="bg-white text-gray-900">이동 복수</option>}
              </select>
              <div className={`pointer-events-none absolute inset-y-0 right-2 flex items-center ${transportPreset !== 'any' ? 'text-white' : 'text-gray-500'}`}>
                <ChevronDownIcon className="h-4 w-4" />
              </div>
            </div>

            <div className="relative min-w-0 lg:w-[162px]">
              <select
                aria-label="여행 스타일 및 시설"
                value={featurePreset}
                onChange={event => handleFeatureSelect(event.target.value)}
                className={`h-10 w-full appearance-none rounded-lg border pl-3 pr-7 text-xs font-semibold focus:border-gray-900 focus:outline-none sm:text-sm ${
                  featurePreset !== 'any'
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : 'border-gray-200 bg-white text-gray-700'
                }`}
              >
                <option value="any" className="bg-white text-gray-900">시설·테마 전체</option>
                <option value="family" className="bg-white text-gray-900">가족·키즈클럽</option>
                <option value="snorkeling" className="bg-white text-gray-900">스노클링 4.5+</option>
                <option value="water-pool" className="bg-white text-gray-900">워터빌라·개인풀</option>
                <option value="dining" className="bg-white text-gray-900">레스토랑 4곳+</option>
                {featurePreset === 'custom' && <option value="custom" className="bg-white text-gray-900">상세 설정됨</option>}
              </select>
              <div className={`pointer-events-none absolute inset-y-0 right-2 flex items-center ${featurePreset !== 'any' ? 'text-white' : 'text-gray-500'}`}>
                <ChevronDownIcon className="h-4 w-4" />
              </div>
            </div>

            <button
              ref={filterTriggerRef}
              type="button"
              onClick={onOpenFilterDrawer}
              className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors sm:text-sm ${
                activeCount > 0
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 bg-white text-gray-800 hover:border-gray-900'
              }`}
            >
              <FilterIcon className="h-4 w-4" />
              <span>필터</span>
              {activeCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1 text-[11px] tabular-nums">
                  {activeCount}
                </span>
              )}
            </button>
          </div>

          {/* Sort + Count */}
          <div className="flex items-center justify-between gap-2 lg:ml-auto lg:justify-end">
            <span className="text-xs font-semibold tabular-nums text-gray-500">
              {resultCount === totalCount ? `${resultCount}곳` : `${totalCount}곳 중 ${resultCount}곳`}
            </span>
            <div className="relative min-w-[138px]">
              <select
                id="sort-options"
                aria-label="리조트 정렬 기준"
                value={sortOption}
                onChange={event => onSortChange(event.target.value as SortOption)}
                disabled={isImageEditMode}
                className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-7 text-xs font-semibold text-gray-800 focus:border-gray-900 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 sm:text-sm"
              >
                <option value="popularity">인기순</option>
                <option value="reviews-desc">후기 많은 순</option>
                <option value="price-asc">가격 낮은 순</option>
                <option value="price-desc">가격 높은 순</option>
                <option value="travelTime-asc">이동 짧은 순</option>
                <option value="snorkeling-desc">수중환경순</option>
                <option value="rating-desc">평점 높은 순</option>
                <option value="likes-desc">관심도순</option>
                {isImageEditMode && <option value="custom">사용자 지정순</option>}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-gray-500">
                <ChevronDownIcon className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        {activeBadges.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-gray-100 pt-2.5">
            {activeBadges.map(badge => (
              <span
                key={badge}
                className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800"
              >
                {badge}
              </span>
            ))}
            <button
              type="button"
              onClick={onResetAll}
              className="ml-1 text-xs font-semibold text-gray-500 underline underline-offset-2 hover:text-gray-900"
            >
              초기화
            </button>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500">
        4박·성인 2인·올인클루시브 기준 참고가 (항공·이동비 별도 · 1 USD = {REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원 기준)
      </p>
    </div>
  );
};

export default ExploreToolbar;

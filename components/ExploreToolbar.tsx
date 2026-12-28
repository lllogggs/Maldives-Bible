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

type CategoryKey =
  | 'all'
  | 'boat'
  | 'seaplane'
  | 'snorkeling'
  | 'water-pool'
  | 'family'
  | 'value'
  | 'reviews';

const CategoryIcon: React.FC<{ id: CategoryKey }> = ({ id }) => {
  const cls = 'h-5 w-5 stroke-[1.5]';
  switch (id) {
    case 'all':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={cls} aria-hidden="true">
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'boat':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={cls} aria-hidden="true">
          <path d="M3 16l2.5 3h13L21 16l-9-3-9 3z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 13V8h6l3 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'seaplane':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={cls} aria-hidden="true">
          <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5L21 16z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'snorkeling':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={cls} aria-hidden="true">
          <path d="M2 12c2.5-3 5.5-4.5 9-4.5 4.2 0 7.3 2 11 4.5-3.7 2.5-6.8 4.5-11 4.5-3.5 0-6.5-1.5-9-4.5z" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="15" cy="12" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'water-pool':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={cls} aria-hidden="true">
          <path d="M3 11l9-7 9 7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 10v6h12v-6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M3 20c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0" strokeLinecap="round" />
        </svg>
      );
    case 'family':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={cls} aria-hidden="true">
          <circle cx="8" cy="7" r="2.5" />
          <circle cx="16.5" cy="8.5" r="2" />
          <path d="M3.5 19v-1.5a4.5 4.5 0 0 1 9 0V19" strokeLinecap="round" />
          <path d="M13.5 19v-1a3.5 3.5 0 0 1 7 0v1" strokeLinecap="round" />
        </svg>
      );
    case 'value':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5v9M14.5 9.8c0-1-1.1-1.8-2.5-1.8s-2.5.7-2.5 1.7c0 2.2 5 1.3 5 3.8 0 1-1.1 1.8-2.5 1.8s-2.5-.8-2.5-1.8" strokeLinecap="round" />
        </svg>
      );
    case 'reviews':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={cls} aria-hidden="true">
          <path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3v-3H5A1.5 1.5 0 0 1 3.5 16V8A1.5 1.5 0 0 1 5 6.5z" strokeLinejoin="round" />
        </svg>
      );
  }
};

const CATEGORIES: Array<{ id: CategoryKey; label: string }> = [
  { id: 'all', label: '전체' },
  { id: 'boat', label: '보트 이동' },
  { id: 'seaplane', label: '수상비행기' },
  { id: 'snorkeling', label: '스노클링' },
  { id: 'water-pool', label: '워터빌라·풀' },
  { id: 'family', label: '가족·키즈' },
  { id: 'value', label: '$4,500 이하' },
  { id: 'reviews', label: '후기 많음' },
];

const detectActiveCategory = (filters: Filters, sortOption: SortOption): CategoryKey | null => {
  const noRoomOrDining = filters.roomTypes.length === 0 && filters.minRestaurants === 0;
  const fullBudget = filters.minPrice === 0 && filters.maxPrice === 50000;

  if (
    filters.transportation.length === 1 &&
    filters.transportation[0] === TransportationType.Boat &&
    !filters.familyFriendly &&
    !filters.hasPrivatePool &&
    (filters.minSnorkeling ?? 0) === 0 &&
    fullBudget &&
    noRoomOrDining
  ) {
    return 'boat';
  }
  if (
    filters.transportation.length === 1 &&
    filters.transportation[0] === TransportationType.Seaplane &&
    !filters.familyFriendly &&
    !filters.hasPrivatePool &&
    (filters.minSnorkeling ?? 0) === 0 &&
    fullBudget &&
    noRoomOrDining
  ) {
    return 'seaplane';
  }
  if (
    (filters.minSnorkeling ?? 0) >= 4.5 &&
    filters.transportation.length === 0 &&
    !filters.familyFriendly &&
    !filters.hasPrivatePool &&
    fullBudget &&
    noRoomOrDining
  ) {
    return 'snorkeling';
  }
  if (
    filters.hasPrivatePool &&
    filters.roomTypes.includes('water') &&
    filters.transportation.length === 0 &&
    !filters.familyFriendly &&
    fullBudget
  ) {
    return 'water-pool';
  }
  if (
    filters.familyFriendly &&
    filters.transportation.length === 0 &&
    !filters.hasPrivatePool &&
    fullBudget &&
    noRoomOrDining
  ) {
    return 'family';
  }
  if (
    filters.minPrice === 0 &&
    filters.maxPrice === 4500 &&
    filters.transportation.length === 0 &&
    !filters.familyFriendly &&
    !filters.hasPrivatePool &&
    (filters.minSnorkeling ?? 0) === 0 &&
    noRoomOrDining
  ) {
    return 'value';
  }
  if (
    sortOption === 'reviews-desc' &&
    filters.transportation.length === 0 &&
    fullBudget &&
    !filters.familyFriendly &&
    !filters.hasPrivatePool &&
    (filters.minSnorkeling ?? 0) === 0 &&
    noRoomOrDining
  ) {
    return 'reviews';
  }
  if (
    filters.transportation.length === 0 &&
    fullBudget &&
    !filters.familyFriendly &&
    !filters.hasPrivatePool &&
    noRoomOrDining &&
    (filters.minSnorkeling ?? 0) === 0
  ) {
    return 'all';
  }
  return null;
};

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
  const activeCategory = detectActiveCategory(filters, sortOption);
  const budgetPreset = getBudgetPresetValue(filters);
  const transportPreset = getTransportPresetValue(filters);
  const activeBadges = buildCriteriaBadges(filters, preferred);
  const activeCount = activeBadges.length;

  const removableFilterChips: Array<{ id: string; label: string; onRemove: () => void }> = [];
  if (filters.transportation.length > 0) {
    const labelMap: Record<TransportationType, string> = {
      [TransportationType.Boat]: '보트',
      [TransportationType.Seaplane]: '수상비행기',
      [TransportationType.Domestic]: '국내선',
    };
    filters.transportation.forEach(type => {
      removableFilterChips.push({
        id: `t-${type}`,
        label: labelMap[type],
        onRemove: () => onFilterChange('transportation', filters.transportation.filter(t => t !== type)),
      });
    });
  }
  if (filters.minPrice > 0 || filters.maxPrice < 50000) {
    const budgetLabel =
      filters.minPrice > 0 && filters.maxPrice < 50000
        ? `$${filters.minPrice.toLocaleString()}~$${filters.maxPrice.toLocaleString()}`
        : filters.maxPrice < 50000
          ? `$${filters.maxPrice.toLocaleString()} 이하`
          : `$${filters.minPrice.toLocaleString()} 이상`;
    removableFilterChips.push({
      id: 'budget',
      label: budgetLabel,
      onRemove: () => onBatchFilterChange({ minPrice: 0, maxPrice: 50000 }),
    });
  }
  if (filters.familyFriendly) {
    removableFilterChips.push({
      id: 'family',
      label: '가족·키즈클럽',
      onRemove: () => onFilterChange('familyFriendly', false),
    });
  }
  if (filters.roomTypes.includes('water')) {
    removableFilterChips.push({
      id: 'room-water',
      label: '워터빌라',
      onRemove: () => onFilterChange('roomTypes', filters.roomTypes.filter(r => r !== 'water')),
    });
  }
  if (filters.roomTypes.includes('beach')) {
    removableFilterChips.push({
      id: 'room-beach',
      label: '비치빌라',
      onRemove: () => onFilterChange('roomTypes', filters.roomTypes.filter(r => r !== 'beach')),
    });
  }
  if (filters.hasPrivatePool) {
    removableFilterChips.push({
      id: 'pool',
      label: '개인풀',
      onRemove: () => onFilterChange('hasPrivatePool', false),
    });
  }
  if ((filters.minSnorkeling ?? 0) > 0) {
    removableFilterChips.push({
      id: 'snorkel',
      label: `수중 ${filters.minSnorkeling}+`,
      onRemove: () => onFilterChange('minSnorkeling', 0),
    });
  }
  if (filters.minRestaurants > 0) {
    removableFilterChips.push({
      id: 'dining',
      label: `레스토랑 ${filters.minRestaurants}곳+`,
      onRemove: () => onFilterChange('minRestaurants', 0),
    });
  }

  const handleCategoryClick = (id: CategoryKey) => {
    const cleanPatch: Partial<Filters> = {
      transportation: [],
      minPrice: 0,
      maxPrice: 50000,
      roomTypes: [],
      hasPrivatePool: false,
      minSnorkeling: 0,
      minRestaurants: 0,
      familyFriendly: false,
    };
    if (id === 'all') {
      onBatchFilterChange(cleanPatch);
      onSortChange('popularity');
    } else if (id === 'boat') {
      onBatchFilterChange({ ...cleanPatch, transportation: [TransportationType.Boat] });
      onSortChange('travelTime-asc');
    } else if (id === 'seaplane') {
      onBatchFilterChange({ ...cleanPatch, transportation: [TransportationType.Seaplane] });
      onSortChange('popularity');
    } else if (id === 'snorkeling') {
      onBatchFilterChange({ ...cleanPatch, minSnorkeling: 4.5 });
      onSortChange('snorkeling-desc');
    } else if (id === 'water-pool') {
      onBatchFilterChange({ ...cleanPatch, roomTypes: ['water'], hasPrivatePool: true });
      onSortChange('popularity');
    } else if (id === 'family') {
      onBatchFilterChange({ ...cleanPatch, familyFriendly: true });
      onSortChange('popularity');
    } else if (id === 'value') {
      onBatchFilterChange({ ...cleanPatch, minPrice: 0, maxPrice: 4500 });
      onSortChange('reviews-desc');
    } else if (id === 'reviews') {
      onBatchFilterChange(cleanPatch);
      onSortChange('reviews-desc');
    }
  };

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

  return (
    <div className="space-y-4">
      {/* Row 1: Stayfolio / Airbnb Unified Pill Search Bar + Filter Button */}
      <div className="mx-auto flex max-w-3xl items-center gap-2.5">
        <div className="flex h-12 min-w-0 flex-1 items-center divide-x divide-gray-200 rounded-full border border-gray-200 bg-white px-2 shadow-[0_2px_10px_rgba(0,0,0,0.05)] transition-shadow focus-within:border-gray-400 focus-within:shadow-[0_4px_14px_rgba(0,0,0,0.08)]">
          {/* Search Field */}
          <div className="relative flex min-w-0 flex-1 items-center pl-2.5 pr-2">
            <span className="pointer-events-none mr-2 text-gray-500">
              <SearchIcon />
            </span>
            <input
              ref={searchInputRef}
              type="text"
              aria-label="리조트 이름 또는 아톨 검색"
              placeholder="어디로 떠날까요? (리조트명·아톨)"
              value={filters.searchTerm}
              onChange={event => onSearchChange(event.target.value)}
              className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
            {filters.searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="검색어 지우기"
                className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-900"
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Desktop Budget Segment */}
          <div className="relative hidden w-[150px] shrink-0 items-center md:flex">
            <select
              aria-label="4박 참고 예산"
              value={budgetPreset}
              onChange={event => handleBudgetSelect(event.target.value)}
              className="h-10 w-full cursor-pointer appearance-none bg-transparent pl-3.5 pr-7 text-xs font-semibold text-gray-800 focus:outline-none"
            >
              <option value="any">예산 전체</option>
              <option value="under-4500">$4,500 이하</option>
              <option value="4500-7500">$4,500~$7,500</option>
              <option value="over-7500">$7,500 이상</option>
              {budgetPreset === 'custom' && <option value="custom">예산 설정됨</option>}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-gray-400" />
          </div>

          {/* Desktop Transfer Segment */}
          <div className="relative hidden w-[130px] shrink-0 items-center md:flex">
            <select
              aria-label="이동수단"
              value={transportPreset}
              onChange={event => handleTransportSelect(event.target.value)}
              className="h-10 w-full cursor-pointer appearance-none bg-transparent pl-3.5 pr-7 text-xs font-semibold text-gray-800 focus:outline-none"
            >
              <option value="any">이동 전체</option>
              <option value={TransportationType.Boat}>보트</option>
              <option value={TransportationType.Seaplane}>수상비행기</option>
              <option value={TransportationType.Domestic}>국내선</option>
              {transportPreset === 'custom' && <option value="custom">이동 복수</option>}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-gray-400" />
          </div>
        </div>

        {/* Circular / Pill Filter Trigger */}
        <button
          ref={filterTriggerRef}
          type="button"
          onClick={onOpenFilterDrawer}
          aria-label="상세 필터 열기"
          className={`relative inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors md:px-4 ${
            activeCount > 0
              ? 'border-gray-950 bg-gray-950 text-white'
              : 'border-gray-200 bg-white text-gray-800 hover:border-gray-900'
          }`}
        >
          <FilterIcon className="h-4 w-4" />
          <span className="hidden sm:inline">필터</span>
          {activeCount > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white/25 px-1 text-[10px] font-bold tabular-nums">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Row 2: Stayfolio-style Minimal Icon Category Strip */}
      <div className="-mx-4 border-b border-gray-100 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        <div className="flex items-center justify-start gap-6 overflow-x-auto pb-0.5 md:justify-center md:gap-9">
          {CATEGORIES.map(cat => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`group relative flex shrink-0 flex-col items-center gap-1.5 pb-2.5 pt-1 text-xs transition-colors ${
                  isActive
                    ? 'font-bold text-gray-950 after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-gray-950'
                    : 'font-medium text-gray-500 hover:text-gray-950'
                }`}
              >
                <CategoryIcon id={cat.id} />
                <span className="whitespace-nowrap text-[11px] sm:text-xs">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Removable Active Filter Chips (when any filter is active) */}
      {removableFilterChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {removableFilterChips.map(chip => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex h-7 items-center gap-1 rounded-full bg-gray-100 pl-2.5 pr-2 text-xs font-semibold text-gray-800 hover:bg-gray-200"
            >
              <span>{chip.label}</span>
              <XIcon className="h-3 w-3 text-gray-500" />
            </button>
          ))}
          <button
            type="button"
            onClick={onResetAll}
            className="ml-1 text-xs font-semibold text-gray-500 underline underline-offset-2 hover:text-gray-950"
          >
            전체 해제
          </button>
        </div>
      )}

      {/* Row 3: Minimal Utility Line (Count + Borderless Sort) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span className="font-semibold tabular-nums text-gray-900">
            {resultCount === totalCount ? `${resultCount}곳` : `${totalCount}곳 중 ${resultCount}곳`}
          </span>
          <span className="hidden text-gray-300 sm:inline">|</span>
          <span className="hidden sm:inline">
            4박 2인 참고가 · 이동 포함 합산가 병기 (항공 별도 · 1 USD={REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원)
          </span>
          {activeCount > 0 && removableFilterChips.length === 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="ml-1 font-semibold text-gray-600 underline underline-offset-2 hover:text-gray-950"
            >
              필터 초기화
            </button>
          )}
        </div>

        <div className="relative flex items-center">
          <select
            id="sort-options"
            aria-label="리조트 정렬 기준"
            value={sortOption}
            onChange={event => onSortChange(event.target.value as SortOption)}
            disabled={isImageEditMode}
            className="cursor-pointer appearance-none bg-transparent py-1 pl-2 pr-6 text-right text-xs font-semibold text-gray-800 focus:outline-none disabled:text-gray-400 sm:text-sm"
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
          <ChevronDownIcon className="pointer-events-none absolute right-0.5 h-4 w-4 text-gray-600" />
        </div>
      </div>
    </div>
  );
};

export default ExploreToolbar;

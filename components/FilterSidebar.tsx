import React from 'react';
import type { Filters, PreferredConditions, RoomTypeFilter } from '../types';
import { TransportationType } from '../types';
import { BoatIcon, DomesticFlightIcon, SeaplaneIcon, XIcon } from './icons/Icons';
import { getTransportationLabel } from './transportationLabels';
import { formatKrwApprox } from '../utils/resortInsights';

interface FilterSidebarProps {
  filters: Filters;
  preferred: PreferredConditions;
  resultCount: number;
  isSortModified: boolean;
  onFilterChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  onPreferredChange: <K extends keyof PreferredConditions>(key: K, value: PreferredConditions[K]) => void;
  onReset: () => void;
  onClose?: () => void;
}

const MIN_BUDGET = 0;
const MAX_BUDGET = 50000;
const BUDGET_STEP = 500;
const MIN_DINING = 0;
const MAX_DINING = 15;

const FilterSection: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <div className="border-b border-gray-100 py-4 last:border-b-0">
    <h3 className="text-sm font-bold text-gray-900">{title}</h3>
    {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
    <div className="mt-3">{children}</div>
  </div>
);

const getBudgetPercent = (value: number) =>
  ((Math.min(Math.max(value, MIN_BUDGET), MAX_BUDGET) - MIN_BUDGET) / (MAX_BUDGET - MIN_BUDGET)) * 100;

const formatBudget = (value: number) => `$${value.toLocaleString()}`;

const CheckboxRow: React.FC<{
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}> = ({ checked, onChange, children }) => (
  <label
    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
      checked
        ? 'border-gray-900 bg-gray-50 font-semibold text-gray-900'
        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
    }`}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="h-4 w-4 shrink-0 rounded border-gray-300 accent-gray-900"
    />
    <span className="min-w-0 flex-1">{children}</span>
  </label>
);

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  preferred,
  resultCount,
  isSortModified,
  onFilterChange,
  onPreferredChange,
  onReset,
  onClose,
}) => {
  const budgetRangeRef = React.useRef<HTMLDivElement>(null);
  const diningRangeRef = React.useRef<HTMLDivElement>(null);
  const minimumRestaurantsId = React.useId();
  const activeDragCleanupRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => () => {
    activeDragCleanupRef.current?.();
    activeDragCleanupRef.current = null;
  }, []);

  const beginPointerDrag = (pointerId: number, initialClientX: number, onMove: (clientX: number) => void) => {
    activeDragCleanupRef.current?.();
    onMove(initialClientX);
    function handlePointerMove(event: PointerEvent) {
      if (event.pointerId !== pointerId) return;
      event.preventDefault();
      onMove(event.clientX);
    }
    function handlePointerEnd(event: PointerEvent) {
      if (event.pointerId === pointerId) cleanup();
    }
    function cleanup() {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
      if (activeDragCleanupRef.current === cleanup) activeDragCleanupRef.current = null;
    }
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    activeDragCleanupRef.current = cleanup;
  };

  const handleTransportationChange = (transportType: TransportationType) => {
    const next = filters.transportation.includes(transportType)
      ? filters.transportation.filter(t => t !== transportType)
      : [...filters.transportation, transportType];
    onFilterChange('transportation', next);
  };

  const handleMinPriceChange = (value: number) =>
    onFilterChange('minPrice', Math.min(Math.max(MIN_BUDGET, value), filters.maxPrice));
  const handleMaxPriceChange = (value: number) =>
    onFilterChange('maxPrice', Math.max(Math.min(MAX_BUDGET, value), filters.minPrice));

  const roomTypes: { label: string; value: RoomTypeFilter }[] = [
    { label: '워터빌라', value: 'water' },
    { label: '비치빌라', value: 'beach' },
  ];

  const handleRoomTypeChange = (roomType: RoomTypeFilter) => {
    const next = filters.roomTypes.includes(roomType)
      ? filters.roomTypes.filter(rt => rt !== roomType)
      : [...filters.roomTypes, roomType];
    onFilterChange('roomTypes', next);
  };

  const getBudgetValueFromClientX = (clientX: number) => {
    const rect = budgetRangeRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return MIN_BUDGET;
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    return Math.round((MIN_BUDGET + ratio * (MAX_BUDGET - MIN_BUDGET)) / BUDGET_STEP) * BUDGET_STEP;
  };

  const getDiningValueFromClientX = (clientX: number) => {
    const rect = diningRangeRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return MIN_DINING;
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    return Math.round(MIN_DINING + ratio * (MAX_DINING - MIN_DINING));
  };

  const budgetMinPercent = getBudgetPercent(filters.minPrice);
  const budgetMaxPercent = getBudgetPercent(filters.maxPrice);
  const diningPercent = ((Math.min(Math.max(filters.minRestaurants, MIN_DINING), MAX_DINING) - MIN_DINING) / (MAX_DINING - MIN_DINING)) * 100;

  const preferredCount = Object.values(preferred).filter(Boolean).length;
  const activeMustCount = [
    filters.searchTerm.trim().length > 0,
    filters.transportation.length > 0,
    filters.minPrice !== MIN_BUDGET || filters.maxPrice !== MAX_BUDGET,
    filters.hasPrivatePool,
    filters.roomTypes.length > 0,
    filters.minRestaurants !== MIN_DINING,
    (filters.minSnorkeling ?? 0) > 0,
    Boolean(filters.familyFriendly),
  ].filter(Boolean).length;
  const canResetAll = activeMustCount > 0 || preferredCount > 0 || isSortModified;

  return (
    <aside className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <h2 className="font-brand-heading text-base text-gray-900">필터</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={!canResetAll}
            className="text-xs font-semibold text-gray-600 underline underline-offset-2 hover:text-gray-900 disabled:text-gray-300 disabled:no-underline"
          >
            초기화
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              aria-label="필터 닫기"
            >
              <XIcon className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        <FilterSection title="4박 리조트 참고가 (2인 · AI)" subtitle="항공권·이동비 별도">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '전체', min: MIN_BUDGET, max: MAX_BUDGET },
                { label: '$4,500 이하', min: 0, max: 4500 },
                { label: '$4,500~$7,500', min: 4500, max: 7500 },
                { label: '$7,500~$12,000', min: 7500, max: 12000 },
                { label: '$12,000+', min: 12000, max: MAX_BUDGET },
              ].map(preset => {
                const isSelected = filters.minPrice === preset.min && filters.maxPrice === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      onFilterChange('minPrice', preset.min);
                      onFilterChange('maxPrice', preset.max);
                    }}
                    className={`h-8 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'border-gray-900 bg-gray-900 text-white'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold tabular-nums text-gray-700">
              <span>
                {filters.minPrice > MIN_BUDGET
                  ? `${formatBudget(filters.minPrice)} (${formatKrwApprox(filters.minPrice)})`
                  : '최소 없음'}
              </span>
              <span>
                {filters.maxPrice < MAX_BUDGET
                  ? `${formatBudget(filters.maxPrice)} (${formatKrwApprox(filters.maxPrice)})`
                  : '최대 없음'}
              </span>
            </div>
            <div
              ref={budgetRangeRef}
              className="budget-range"
              aria-label="4박 예산 범위"
              onPointerDown={event => {
                event.preventDefault();
                const nextValue = getBudgetValueFromClientX(event.clientX);
                const handle = Math.abs(nextValue - filters.minPrice) <= Math.abs(nextValue - filters.maxPrice) ? 'min' : 'max';
                beginPointerDrag(event.pointerId, event.clientX, x => {
                  const v = getBudgetValueFromClientX(x);
                  if (handle === 'min') handleMinPriceChange(v);
                  else handleMaxPriceChange(v);
                });
              }}
            >
              <div className="budget-range__track" />
              <div className="budget-range__fill" style={{ left: `${budgetMinPercent}%`, right: `${100 - budgetMaxPercent}%` }} />
              <button
                aria-label="최소 예산"
                className="budget-range__handle"
                onPointerDown={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  beginPointerDrag(event.pointerId, event.clientX, x => handleMinPriceChange(getBudgetValueFromClientX(x)));
                }}
                role="slider"
                style={{ left: `${budgetMinPercent}%`, zIndex: 3 }}
                type="button"
              />
              <button
                aria-label="최대 예산"
                className="budget-range__handle"
                onPointerDown={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  beginPointerDrag(event.pointerId, event.clientX, x => handleMaxPriceChange(getBudgetValueFromClientX(x)));
                }}
                role="slider"
                style={{ left: `${budgetMaxPercent}%`, zIndex: 4 }}
                type="button"
              />
            </div>
          </div>
        </FilterSection>

        <FilterSection title="이동수단">
          <div className="grid gap-2">
            {[TransportationType.Boat, TransportationType.Seaplane, TransportationType.Domestic].map(type => (
              <CheckboxRow
                key={type}
                checked={filters.transportation.includes(type)}
                onChange={() => handleTransportationChange(type)}
              >
                <span className="flex items-center gap-2">
                  {type === TransportationType.Boat && <BoatIcon className="h-4 w-4 text-gray-500" />}
                  {type === TransportationType.Seaplane && <SeaplaneIcon className="h-4 w-4 text-gray-500" />}
                  {type === TransportationType.Domestic && <DomesticFlightIcon className="h-4 w-4 text-gray-500" />}
                  {getTransportationLabel(type)}
                </span>
              </CheckboxRow>
            ))}
          </div>
        </FilterSection>

        <FilterSection title="객실 · 가족 시설">
          <div className="grid gap-2">
            <CheckboxRow
              checked={Boolean(filters.familyFriendly)}
              onChange={() => onFilterChange('familyFriendly', !filters.familyFriendly)}
            >
              패밀리룸 · 키즈클럽 있음
            </CheckboxRow>
            {roomTypes.map(type => (
              <CheckboxRow
                key={type.value}
                checked={filters.roomTypes.includes(type.value)}
                onChange={() => handleRoomTypeChange(type.value)}
              >
                {type.label}
              </CheckboxRow>
            ))}
            <CheckboxRow
              checked={filters.hasPrivatePool}
              onChange={() => onFilterChange('hasPrivatePool', !filters.hasPrivatePool)}
            >
              개인풀 객실 보유
            </CheckboxRow>
          </div>
        </FilterSection>

        <FilterSection title="수중환경 점수" subtitle="스노클링·산호 접근성 기준">
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { value: 0, label: '전체' },
              { value: 4, label: '4.0+' },
              { value: 4.5, label: '4.5+' },
              { value: 4.7, label: '4.7+' },
            ].map(option => {
              const active = (filters.minSnorkeling ?? 0) === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onFilterChange('minSnorkeling', option.value)}
                  className={`h-9 rounded-lg border text-xs font-semibold transition-colors ${
                    active
                      ? 'border-gray-900 bg-gray-900 text-white'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </FilterSection>

        <FilterSection title="레스토랑 최소 개수">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
              <span>{filters.minRestaurants > 0 ? `최소 ${filters.minRestaurants}곳` : '제한 없음'}</span>
              <span className="text-gray-400">최대 {MAX_DINING}곳</span>
            </div>
            <div
              ref={diningRangeRef}
              className="budget-range"
              aria-label="레스토랑 최소 개수"
              onPointerDown={event => {
                event.preventDefault();
                beginPointerDrag(event.pointerId, event.clientX, x => onFilterChange('minRestaurants', getDiningValueFromClientX(x)));
              }}
            >
              <div className="budget-range__track" />
              <div className="budget-range__fill" style={{ left: '0%', right: `${100 - diningPercent}%` }} />
              <button
                id={minimumRestaurantsId}
                aria-label="레스토랑 최소 개수"
                className="budget-range__handle"
                onPointerDown={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  beginPointerDrag(event.pointerId, event.clientX, x => onFilterChange('minRestaurants', getDiningValueFromClientX(x)));
                }}
                role="slider"
                style={{ left: `${diningPercent}%`, zIndex: 4 }}
                type="button"
              />
            </div>
          </div>
        </FilterSection>

        <FilterSection title="우선 정렬 조건 (제외하지 않고 상단 노출)">
          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'familyFriendly' as const, label: '가족·키즈클럽' },
              { key: 'lowFatigue' as const, label: '보트 45분 이내' },
              { key: 'highSnorkeling' as const, label: '수중환경 4.5+' },
              { key: 'waterVilla' as const, label: '워터빌라' },
              { key: 'privatePool' as const, label: '개인풀' },
              { key: 'richDining' as const, label: '레스토랑 4곳+' },
            ].map(item => {
              const active = preferred[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onPreferredChange(item.key, !active)}
                  aria-pressed={active}
                  className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-gray-900 bg-gray-900 text-white'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </FilterSection>
      </div>

      {onClose && (
        <div className="border-t border-gray-200 bg-white px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-gray-900 px-4 text-sm font-bold text-white hover:bg-gray-800"
          >
            {resultCount}개 리조트 보기
          </button>
        </div>
      )}
    </aside>
  );
};

export default FilterSidebar;

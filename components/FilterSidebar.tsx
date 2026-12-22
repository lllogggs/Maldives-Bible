import React from 'react';
import type { Filters, PreferredConditions, RoomTypeFilter } from '../types';
import { TransportationType } from '../types';
import { BoatIcon, DomesticFlightIcon, SeaplaneIcon, FilterIcon, XIcon } from './icons/Icons';
import { getTransportationLabel } from './transportationLabels';
import { formatKrwApprox, REFERENCE_EXCHANGE_RATE_KRW } from '../utils/resortInsights';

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
  <div className="border-b border-[#EFECE4] py-4 last:border-b-0">
    <h3 className="text-sm font-bold text-[#0B253A]">{title}</h3>
    {subtitle && <p className="mt-0.5 text-xs leading-4 text-[#607182]">{subtitle}</p>}
    <div className="mt-3">{children}</div>
  </div>
);

const getBudgetPercent = (value: number) => {
  const boundedValue = Math.min(Math.max(value, MIN_BUDGET), MAX_BUDGET);
  return ((boundedValue - MIN_BUDGET) / (MAX_BUDGET - MIN_BUDGET)) * 100;
};

const formatBudget = (value: number) => `$${value.toLocaleString()}`;

const TRANSPORT_HELPERS: Record<TransportationType, string> = {
  [TransportationType.Boat]: '도착 첫날 피로 적음 · 야간 도착 유리',
  [TransportationType.Seaplane]: '상공 뷰 경험 · 주간 운항(대기 별도)',
  [TransportationType.Domestic]: '먼 환초 리조트 · 환승 대기 확인',
};

const CheckboxRow: React.FC<{
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}> = ({ checked, onChange, children }) => (
  <label
    className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors ${
      checked
        ? 'border-[#0A6C74]/40 bg-[#EDF6F6]'
        : 'border-[#EFECE4] bg-[#FAF9F6] hover:border-[#D8D3C8] hover:bg-white'
    }`}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#0A6C74] accent-[#0A6C74] focus:ring-[#0A6C74]"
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

  const beginPointerDrag = (
    pointerId: number,
    initialClientX: number,
    onMove: (clientX: number) => void,
  ) => {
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

  const handleMinPriceChange = (value: number) => {
    const nextMin = Math.min(Math.max(MIN_BUDGET, value), filters.maxPrice);
    onFilterChange('minPrice', nextMin);
  };

  const handleMaxPriceChange = (value: number) => {
    const nextMax = Math.max(Math.min(MAX_BUDGET, value), filters.minPrice);
    onFilterChange('maxPrice', nextMax);
  };

  const roomTypes: { label: string; value: RoomTypeFilter }[] = [
    { label: '워터빌라 보유', value: 'water' },
    { label: '비치빌라 보유', value: 'beach' },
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

  const updateBudgetHandle = (handle: 'min' | 'max', clientX: number) => {
    const nextValue = getBudgetValueFromClientX(clientX);
    if (handle === 'min') handleMinPriceChange(nextValue);
    else handleMaxPriceChange(nextValue);
  };

  const handleBudgetKeyDown = (handle: 'min' | 'max', event: React.KeyboardEvent<HTMLButtonElement>) => {
    const currentValue = handle === 'min' ? filters.minPrice : filters.maxPrice;
    let nextValue: number | null = null;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') nextValue = currentValue - BUDGET_STEP;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') nextValue = currentValue + BUDGET_STEP;
    else if (event.key === 'Home') nextValue = MIN_BUDGET;
    else if (event.key === 'End') nextValue = MAX_BUDGET;
    if (nextValue === null) return;
    event.preventDefault();
    if (handle === 'min') handleMinPriceChange(nextValue);
    else handleMaxPriceChange(nextValue);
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
  ].filter(Boolean).length;

  const canResetAll = activeMustCount > 0 || preferredCount > 0 || isSortModified;

  return (
    <aside className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-[#E5E2DA] px-5 py-4">
        <div>
          <h2 className="font-brand-heading flex items-center gap-2 text-base text-[#0B253A]">
            <FilterIcon className="h-4 w-4 text-[#0A6C74]" />
            전체 조건 설정
          </h2>
          <p className="mt-0.5 text-xs text-[#607182]">
            필수 {activeMustCount}개 · 선호 {preferredCount}개
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            disabled={!canResetAll}
            className="inline-flex min-h-10 items-center rounded-lg px-2.5 text-xs font-semibold text-[#0A6C74] hover:bg-[#EDF6F6] disabled:cursor-not-allowed disabled:text-slate-400"
          >
            전체 초기화
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#5A6B7B] hover:bg-[#FAF9F6] hover:text-[#0B253A]"
              aria-label="전체 조건 닫기"
            >
              <XIcon className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        {/* Preferred (Soft ranking boost) */}
        <div className="mt-4 rounded-xl border border-[#0A6C74]/20 bg-[#EDF6F6]/60 p-4">
          <p className="text-xs font-bold text-[#0A6C74]">있으면 좋은 조건 (선호 · 상단 우선)</p>
          <p className="mt-1 text-xs leading-4 text-[#4D5E6F]">
            후보를 탈락시키지 않고, 조건에 맞는 리조트를 위쪽으로 먼저 보여줘요.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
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
                  className={`inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#0A6C74] bg-[#0A6C74] text-white'
                      : 'border-[#D5E3E3] bg-white text-[#394D5E] hover:border-[#0A6C74]'
                  }`}
                >
                  {active ? `✓ ${item.label}` : `+ ${item.label}`}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#607182]">
          반드시 필요한 조건 (필수 · 미만 후보 제외)
        </p>

        <FilterSection
          title="4박 리조트 참고 예산 (2인 · 올인클루시브)"
          subtitle={`항공권·이동비 제외 참고가 · 원화 환산 1 USD = ${REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원`}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-lg bg-[#FAF9F6] px-2.5 py-1 text-xs font-bold tabular-nums text-[#0B253A] ring-1 ring-[#E5E2DA]">
                {filters.minPrice > MIN_BUDGET
                  ? `${formatBudget(filters.minPrice)} (${formatKrwApprox(filters.minPrice)})`
                  : '최소 제한 없음'}
              </span>
              <span className="rounded-lg bg-[#EDF6F6] px-2.5 py-1 text-xs font-bold tabular-nums text-[#0A5A61] ring-1 ring-[#0A6C74]/20">
                {filters.maxPrice < MAX_BUDGET
                  ? `${formatBudget(filters.maxPrice)} (${formatKrwApprox(filters.maxPrice)})`
                  : '최대 제한 없음'}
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
                beginPointerDrag(event.pointerId, event.clientX, x => updateBudgetHandle(handle, x));
              }}
            >
              <div className="budget-range__track" />
              <div
                className="budget-range__fill"
                style={{ left: `${budgetMinPercent}%`, right: `${100 - budgetMaxPercent}%` }}
              />
              <button
                aria-label="최소 예산"
                aria-valuemax={filters.maxPrice}
                aria-valuemin={MIN_BUDGET}
                aria-valuenow={filters.minPrice}
                aria-valuetext={formatBudget(filters.minPrice)}
                className="budget-range__handle"
                onKeyDown={event => handleBudgetKeyDown('min', event)}
                onPointerDown={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  beginPointerDrag(event.pointerId, event.clientX, x => updateBudgetHandle('min', x));
                }}
                role="slider"
                style={{ left: `${budgetMinPercent}%`, zIndex: filters.minPrice > MAX_BUDGET - BUDGET_STEP * 4 ? 5 : 3 }}
                type="button"
              />
              <button
                aria-label="최대 예산"
                aria-valuemax={MAX_BUDGET}
                aria-valuemin={filters.minPrice}
                aria-valuenow={filters.maxPrice}
                aria-valuetext={formatBudget(filters.maxPrice)}
                className="budget-range__handle"
                onKeyDown={event => handleBudgetKeyDown('max', event)}
                onPointerDown={event => {
                  event.preventDefault();
                  event.stopPropagation();
                  beginPointerDrag(event.pointerId, event.clientX, x => updateBudgetHandle('max', x));
                }}
                role="slider"
                style={{ left: `${budgetMaxPercent}%`, zIndex: 4 }}
                type="button"
              />
            </div>
          </div>
        </FilterSection>

        <FilterSection
          title="이동수단"
          subtitle="말레 공항 도착 후 이동 방식 (대기·환승 시간 별도)"
        >
          <div className="grid gap-2">
            {[TransportationType.Boat, TransportationType.Seaplane, TransportationType.Domestic].map(type => (
              <CheckboxRow
                key={type}
                checked={filters.transportation.includes(type)}
                onChange={() => handleTransportationChange(type)}
              >
                <span className="flex items-center gap-1.5 font-semibold text-[#0B253A]">
                  {type === TransportationType.Boat && <BoatIcon className="h-4 w-4 text-[#0A6C74]" />}
                  {type === TransportationType.Seaplane && <SeaplaneIcon className="h-4 w-4 text-[#0A6C74]" />}
                  {type === TransportationType.Domestic && <DomesticFlightIcon className="h-4 w-4 text-[#0A6C74]" />}
                  {getTransportationLabel(type)}
                </span>
                <span className="mt-0.5 block text-xs text-[#607182]">{TRANSPORT_HELPERS[type]}</span>
              </CheckboxRow>
            ))}
          </div>
        </FilterSection>

        <FilterSection
          title="수중환경 참고점수"
          subtitle="스노클링·산호 접근성 기준 (밝은 라군 색감과는 별도)"
        >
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
                  className={`min-h-10 rounded-xl border text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#0A6C74] bg-[#0A6C74] text-white'
                      : 'border-[#E5E2DA] bg-[#FAF9F6] text-[#415466] hover:border-[#0A6C74]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </FilterSection>

        <FilterSection
          title="객실 및 개인풀 보유"
          subtitle="리조트 보유 여부 기준이며, 참고가 객실 포함 여부는 견적에서 확인 필요"
        >
          <div className="grid gap-2">
            {roomTypes.map(type => (
              <CheckboxRow
                key={type.value}
                checked={filters.roomTypes.includes(type.value)}
                onChange={() => handleRoomTypeChange(type.value)}
              >
                <span className="font-semibold text-[#0B253A]">{type.label}</span>
              </CheckboxRow>
            ))}
            <CheckboxRow
              checked={filters.hasPrivatePool}
              onChange={() => onFilterChange('hasPrivatePool', !filters.hasPrivatePool)}
            >
              <span className="font-semibold text-[#0B253A]">개인풀 객실 보유</span>
            </CheckboxRow>
          </div>
        </FilterSection>

        <FilterSection
          title="레스토랑 최소 개수"
          subtitle="전체 보유 수 기준 (올인클루시브 포함 레스토랑 범위는 리조트별 상이)"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#0B253A]">
                {filters.minRestaurants > 0 ? `최소 ${filters.minRestaurants}곳` : '전체 보기'}
              </span>
              <span className="text-[#607182]">최대 {MAX_DINING}곳</span>
            </div>
            <div
              ref={diningRangeRef}
              className="budget-range"
              aria-label="다이닝 최소 개수"
              onPointerDown={event => {
                event.preventDefault();
                beginPointerDrag(event.pointerId, event.clientX, x => onFilterChange('minRestaurants', getDiningValueFromClientX(x)));
              }}
            >
              <div className="budget-range__track" />
              <div className="budget-range__fill" style={{ left: '0%', right: `${100 - diningPercent}%` }} />
              <button
                id={minimumRestaurantsId}
                aria-label="다이닝 최소 개수"
                aria-valuemax={MAX_DINING}
                aria-valuemin={MIN_DINING}
                aria-valuenow={filters.minRestaurants}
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
      </div>

      {onClose && (
        <div className="border-t border-[#E5E2DA] bg-[#FAF9F6] px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#0A6C74] px-4 text-sm font-bold text-white transition-colors hover:bg-[#085960]"
          >
            조건에 맞는 {resultCount}곳 보기
          </button>
        </div>
      )}
    </aside>
  );
};

export default FilterSidebar;

import React, { useMemo, useRef, useState } from 'react';
import {
  TransportationType,
  type BudgetTier,
  type ExperiencePriority,
  type Filters,
  type PreferredConditions,
  type Resort,
  type SortOption,
  type TransferPreference,
} from '../types';
import {
  BoatIcon,
  SeaplaneIcon,
  DomesticFlightIcon,
  SearchIcon,
  ChevronRightIcon,
} from './icons/Icons';
import {
  DEFAULT_PREFERRED_CONDITIONS,
  REFERENCE_EXCHANGE_RATE_KRW,
  formatKrwApprox,
  formatUsd,
  getTransferPathInfo,
} from '../utils/resortInsights';

export interface GuidedExplorePreset {
  filters?: Partial<Filters>;
  preferred?: Partial<PreferredConditions>;
  sortOption?: SortOption;
}

interface ResortSelectionTipsProps {
  onShowResorts: (preset?: GuidedExplorePreset) => void;
  onViewResortDetail?: (resortId: number) => void;
  onOpenShortlist?: () => void;
  shortlistResorts?: Resort[];
  resorts?: Resort[];
  variant?: 'home' | 'start';
}

const heroImageUrl = '/images/seo/maldives-resort-aerial.jpg';

const serviceLinks = [
  ['/start/', '시작하기', '예산·이동·객실·바다 기준을 처음부터 정리'],
  ['/maldives-resort-comparison/', '몰디브 리조트 비교', '171개 리조트를 조건과 근거로 비교'],
  ['/quote-comparison/', '몰디브 여행사 견적 비교', '같은 조건 요청문으로 총액·포함 항목 확인'],
  ['/flight-guide/', '몰디브 항공 가이드', '말레 도착 시간과 이동편 연결 확인'],
] as const;

const BUDGET_OPTIONS: Array<{
  value: BudgetTier;
  label: string;
  helper: string;
  minPrice: number;
  maxPrice: number;
}> = [
  { value: 'under-4500', label: '$4,500 이하', helper: '4박 리조트 참고가 약 630만원 이하', minPrice: 0, maxPrice: 4500 },
  { value: '4500-7500', label: '$4,500 ~ $7,500', helper: '가장 후보가 많은 중간대 (약 630~1,050만원)', minPrice: 4500, maxPrice: 7500 },
  { value: 'over-7500', label: '$7,500 이상', helper: '하이엔드·럭셔리 중심 (약 1,050만원 이상)', minPrice: 7500, maxPrice: 50000 },
  { value: 'any', label: '아직 모르겠어요', helper: '전체 리조트 예산대를 함께 보며 감 잡기', minPrice: 0, maxPrice: 50000 },
];

const TRANSFER_OPTIONS: Array<{
  value: TransferPreference;
  label: string;
  helper: string;
}> = [
  { value: 'low-fatigue', label: '도착 첫날 덜 피곤하게', helper: '말레 공항에서 보트로 이동 (밤 도착에도 유리)' },
  { value: 'seaplane', label: '수상비행기 풍경도 중요', helper: '몰디브 상공 뷰 경험 · 주간 운항 확인 필요' },
  { value: 'any', label: '아직 모르겠어요', helper: '보트·수상비행기·국내선 차이를 보며 고르기' },
];

const EXPERIENCE_OPTIONS: Array<{
  value: ExperiencePriority;
  label: string;
  helper: string;
}> = [
  { value: 'snorkeling', label: '숙소 앞 스노클링', helper: '수중환경 참고점수 4.5+ 리조트 우선 보기' },
  { value: 'water-pool', label: '워터빌라 · 개인풀', helper: '워터빌라·개인풀 보유 리조트 중심 (객실 견적 별도)' },
  { value: 'dining', label: '식사 선택지가 넉넉하게', helper: '레스토랑 4곳 이상 보유 리조트 우선 보기' },
  { value: 'any', label: '아직 모르겠어요', helper: '인기·후기 순으로 넓게 살펴보기' },
];

const startSteps = [
  {
    step: '01',
    title: '전체 여행 예산과 리조트 참고가를 나눠 보세요',
    body: '몰디브 비용은 ① 4박 리조트 숙박·식사 ② 말레 공항 왕복 이동비(1인 단위) ③ 국제선 항공권 세 덩어리로 나뉩니다. 숙박 참고가만 보고 예산을 잡으면 이동비(2인 $400~$1,600+)에서 차이가 크게 납니다.',
    actionLabel: '참고가 $4,500~$7,500 후보 보기',
    preset: { filters: { minPrice: 4500, maxPrice: 7500 } } as GuidedExplorePreset,
  },
  {
    step: '02',
    title: '일정이 짧을수록 이동수단 피로도가 먼저입니다',
    body: '4박 6일 일정이나 말레 밤 도착 항공편이라면 보트 이동이 첫날 컨디션과 비용 면에서 유리합니다. 수상비행기는 몰디브다운 풍경이 강점이지만 주간 운항·대기 시간을 함께 확인해야 합니다.',
    actionLabel: '보트 이동 리조트 바로 보기',
    preset: { filters: { transportation: [TransportationType.Boat] }, sortOption: 'travelTime-asc' } as GuidedExplorePreset,
  },
  {
    step: '03',
    title: '라군 색감과 스노클링(수중환경)은 다른 기준입니다',
    body: '에메랄드빛 밝은 라군이 예쁜 섬과, 숙소 앞에서 산호·물고기를 보기 좋은 하우스리프 섬은 다를 수 있습니다. 물놀이가 우선이라면 수중환경 점수를 먼저 보세요.',
    actionLabel: '수중환경 4.5+ 후보 보기',
    preset: { filters: { minSnorkeling: 4.5 }, sortOption: 'snorkeling-desc' } as GuidedExplorePreset,
  },
  {
    step: '04',
    title: '객실 보유 여부와 견적 객실 조건은 별개로 확인하세요',
    body: '리조트에 워터빌라와 개인풀이 있어도 기본 참고가 객실에는 개인풀이 없을 수 있습니다. 2~3곳을 후보로 남긴 뒤 같은 객실·식사 조건으로 여행사 견적을 받아야 정확히 비교됩니다.',
    actionLabel: '워터빌라·개인풀 보유 후보 보기',
    preset: { filters: { roomTypes: ['water'], hasPrivatePool: true } } as GuidedExplorePreset,
  },
];

const ResortSelectionTips: React.FC<ResortSelectionTipsProps> = ({
  onShowResorts,
  onViewResortDetail,
  onOpenShortlist,
  shortlistResorts = [],
  resorts = [],
  variant = 'start',
}) => {
  const isHome = variant === 'home';
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('any');
  const [transferPref, setTransferPref] = useState<TransferPreference>('any');
  const [experiencePriority, setExperiencePriority] = useState<ExperiencePriority>('any');
  const [quickSearch, setQuickSearch] = useState('');
  const guidedRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedBudget = BUDGET_OPTIONS.find(option => option.value === budgetTier) ?? BUDGET_OPTIONS[3];

  const matchingCount = useMemo(() => {
    if (resorts.length === 0) return null;
    return resorts.filter(resort => {
      if (resort.price < selectedBudget.minPrice || resort.price > selectedBudget.maxPrice) {
        return false;
      }
      if (transferPref === 'low-fatigue' && resort.transportation !== TransportationType.Boat) {
        return false;
      }
      if (transferPref === 'seaplane' && resort.transportation !== TransportationType.Seaplane) {
        return false;
      }
      if (experiencePriority === 'snorkeling' && resort.snorkelingQuality < 4.5) {
        return false;
      }
      if (experiencePriority === 'water-pool' && (!resort.hasWaterVilla || !resort.hasPrivatePool)) {
        return false;
      }
      if (experiencePriority === 'dining' && resort.restaurants < 4) {
        return false;
      }
      return true;
    }).length;
  }, [experiencePriority, resorts, selectedBudget.maxPrice, selectedBudget.minPrice, transferPref]);

  const alternativeSets = useMemo(() => {
    if (resorts.length === 0) return [];
    const withImages = resorts.filter(r => r.imageUrls.length > 0);
    const pool = withImages.length >= 6 ? withImages : resorts;

    const lowFatigue = [...pool]
      .filter(r => r.transportation === TransportationType.Boat)
      .sort((a, b) => a.travelTime - b.travelTime || b.rating - a.rating)
      .slice(0, 2);

    const snorkeling = [...pool]
      .filter(r => r.snorkelingQuality >= 4.7)
      .sort((a, b) => b.snorkelingQuality - a.snorkelingQuality || (b.reviewSummary?.sourceCount ?? 0) - (a.reviewSummary?.sourceCount ?? 0))
      .slice(0, 2);

    const value = [...pool]
      .filter(r => r.price > 0 && r.price <= 4500)
      .sort((a, b) => (b.reviewSummary?.sourceCount ?? 0) - (a.reviewSummary?.sourceCount ?? 0) || a.price - b.price)
      .slice(0, 2);

    return [
      {
        id: 'boat',
        eyebrow: '이동 부담이 적은 선택',
        title: '보트로 빠르게 닿는 리조트',
        summary: '말레 공항 도착 후 환승·대기 부담을 줄이고 싶은 커플에게 살펴볼 만한 후보예요.',
        resorts: lowFatigue,
        preset: {
          filters: { transportation: [TransportationType.Boat] },
          sortOption: 'travelTime-asc' as SortOption,
        },
      },
      {
        id: 'snorkel',
        eyebrow: '수중환경을 우선한 선택',
        title: '스노클링 참고점수가 높은 리조트',
        summary: '산호·어종 접근성을 중시할 때 참고하세요. 밝은 라군 색감은 사진·후기를 따로 확인해야 해요.',
        resorts: snorkeling,
        preset: {
          filters: { minSnorkeling: 4.7 },
          sortOption: 'snorkeling-desc' as SortOption,
        },
      },
      {
        id: 'value',
        eyebrow: '4박 참고가가 낮은 선택',
        title: '$4,500 이하 실후기 보유 후보',
        summary: '4박 2인 올인클루시브 참고가 기준입니다. 이동비와 항공권, 객실 업그레이드 비용은 별도예요.',
        resorts: value,
        preset: {
          filters: { minPrice: 0, maxPrice: 4500 },
          sortOption: 'reviews-desc' as SortOption,
        },
      },
    ];
  }, [resorts]);

  const handleApplyGuided = () => {
    const nextFilters: Partial<Filters> = {
      minPrice: selectedBudget.minPrice,
      maxPrice: selectedBudget.maxPrice,
      transportation:
        transferPref === 'low-fatigue'
          ? [TransportationType.Boat]
          : transferPref === 'seaplane'
            ? [TransportationType.Seaplane]
            : [],
      roomTypes: experiencePriority === 'water-pool' ? ['water'] : [],
      hasPrivatePool: experiencePriority === 'water-pool',
      minRestaurants: experiencePriority === 'dining' ? 4 : 0,
      minSnorkeling: experiencePriority === 'snorkeling' ? 4.5 : 0,
    };

    const nextPreferred: Partial<PreferredConditions> = {
      ...DEFAULT_PREFERRED_CONDITIONS,
      lowFatigue: transferPref === 'low-fatigue',
      highSnorkeling: experiencePriority === 'snorkeling',
      waterVilla: experiencePriority === 'water-pool',
      privatePool: experiencePriority === 'water-pool',
      richDining: experiencePriority === 'dining',
    };

    const nextSort: SortOption =
      experiencePriority === 'snorkeling'
        ? 'snorkeling-desc'
        : transferPref === 'low-fatigue'
          ? 'travelTime-asc'
          : 'popularity';

    onShowResorts({
      filters: nextFilters,
      preferred: nextPreferred,
      sortOption: nextSort,
    });
  };

  const handleQuickSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onShowResorts({
      filters: { searchTerm: quickSearch.trim() },
    });
  };

  return (
    <div className="animate-fade-in space-y-10 pb-12">
      {/* Revisit Shortlist Banner */}
      {isHome && shortlistResorts.length > 0 && (
        <section
          aria-label="최근 담아둔 후보 이어보기"
          className="rounded-2xl border border-[#0A6C74]/25 bg-[#EDF6F6] p-4 sm:flex sm:items-center sm:justify-between sm:gap-5 sm:p-5"
        >
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0A6C74]">내 선택 노트 이어보기</p>
            <h2 className="font-brand-heading mt-1 text-base text-[#0B253A] sm:text-lg">
              지난번에 담아둔 후보 {shortlistResorts.length}곳이 있어요
            </h2>
            <p className="mt-1 truncate text-xs text-[#415466] sm:text-sm">
              {shortlistResorts.map(r => r.name).join(' · ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenShortlist}
            className="mt-3 inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0A6C74] px-5 text-sm font-bold text-white transition-colors hover:bg-[#085960] sm:mt-0 sm:w-auto"
          >
            {shortlistResorts.length >= 2 ? '후보 비교·공유하기' : '후보함 열어보기'}
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* Editorial Hero */}
      <section className="overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
            <div>
              <p className="font-editorial-serif text-sm italic tracking-[0.08em] text-[#0A6C74]">
                {isHome ? 'Maldives Selection Note' : 'Maldives Starter Guide'}
              </p>
              <h1 className="font-brand-heading mt-2 text-2xl leading-[1.28] text-[#0B253A] sm:text-4xl">
                {isHome ? (
                  <>
                    우리 둘에게 맞는 몰디브,
                    <span className="block text-[#0A6C74]">몇 곳부터 추려볼까요?</span>
                  </>
                ) : (
                  '몰디브 여행 시작하기'
                )}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#4D5E6F] sm:text-base sm:leading-7">
                {isHome
                  ? '171개 리조트를 혼자 다 비교할 필요 없어요. 기준을 세워 2~3곳을 후보로 남기고, 이유와 차이까지 정리된 노트를 상대에게 카톡으로 공유해 보세요.'
                  : '리조트 이름을 외우기 전에 예산 구조, 이동 피로도, 바다 취향, 객실 조건 네 가지만 잡으면 후보가 훨씬 빠르게 정리됩니다.'}
              </p>
            </div>

            {isHome ? (
              <div className="mt-6 space-y-3">
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => guidedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0A6C74] px-5 text-sm font-bold text-white transition-colors hover:bg-[#085960]"
                  >
                    처음 알아봐요 · 조건으로 좁히기
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => searchInputRef.current?.focus()}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-5 text-sm font-bold text-[#0B253A] transition-colors hover:border-[#0B253A]"
                  >
                    찾는 리조트가 있어요
                  </button>
                </div>

                <form onSubmit={handleQuickSearchSubmit} className="relative pt-1">
                  <label htmlFor="home-resort-quick-search" className="sr-only">
                    리조트명 또는 영문명 검색
                  </label>
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 pt-1 text-[#7A8A99]">
                    <SearchIcon />
                  </div>
                  <input
                    ref={searchInputRef}
                    id="home-resort-quick-search"
                    type="text"
                    value={quickSearch}
                    onChange={event => setQuickSearch(event.target.value)}
                    placeholder="예: 아야다, 두짓타니, 소네바, W 몰디브..."
                    className="h-11 w-full rounded-xl border border-[#E2DDD2] bg-[#FAF9F6] pl-10 pr-24 text-sm text-[#0B253A] placeholder:text-[#8896A4] focus:border-[#0A6C74] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A6C74]/15"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-2 inline-flex h-9 items-center rounded-lg bg-[#0B253A] px-3.5 text-xs font-bold text-white hover:bg-[#163A57]"
                  >
                    바로 찾기
                  </button>
                </form>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onShowResorts()}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0A6C74] px-5 text-sm font-bold text-white transition-colors hover:bg-[#085960]"
                >
                  171개 리조트 탐색하기
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
                <a
                  href="/flight-guide/"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-5 text-sm font-bold text-[#0B253A] hover:border-[#0B253A]"
                >
                  말레 도착 항공 일정 보기
                </a>
              </div>
            )}
          </div>

          <div className="relative min-h-[210px] sm:min-h-[260px] lg:min-h-full">
            <img
              src={heroImageUrl}
              alt="몰디브 워터빌라와 바다"
              width={1200}
              height={630}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B253A]/80 via-[#0B253A]/35 to-transparent p-4 text-white sm:p-5">
              <p className="text-xs font-medium text-white/90">
                171개 리조트 참고 데이터 · 네이버 실후기 요약 · 여행사 공통 견적 요청문
              </p>
            </div>
          </div>
        </div>
      </section>

      {isHome ? (
        <>
          {/* Optional Experience-based 3-step selector */}
          <section
            ref={guidedRef}
            aria-labelledby="guided-start-heading"
            className="rounded-2xl border border-[#E5E2DA] bg-white p-5 sm:p-8"
          >
            <div className="flex flex-col gap-2 border-b border-[#EFECE4] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold tracking-[0.12em] text-[#0A6C74]">선택 진입 · 강제 아님</p>
                <h2 id="guided-start-heading" className="font-brand-heading mt-1 text-xl text-[#0B253A] sm:text-2xl">
                  경험 기준으로 가볍게 후보를 좁혀보세요
                </h2>
                <p className="mt-1 text-xs leading-5 text-[#5A6B7B] sm:text-sm">
                  아직 기준이 없다면 ‘아직 모르겠어요’로 두고 전체를 보셔도 됩니다.
                </p>
              </div>
              <p className="text-xs font-medium text-[#607182]">
                원화 환산: 1 USD = {REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원 참고
              </p>
            </div>

            <div className="mt-6 space-y-6">
              {/* Q1 Budget */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0B253A] sm:text-base">
                    1. 4박 리조트 참고 예산 (성인 2인 · 올인클루시브 기준)
                  </h3>
                  <span className="text-xs text-[#607182]">항공권·공항 이동비 제외, 리조트만 기준</span>
                </div>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {BUDGET_OPTIONS.map(option => {
                    const active = budgetTier === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setBudgetTier(option.value)}
                        aria-pressed={active}
                        className={`rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-[#0A6C74] bg-[#EDF6F6] text-[#0B253A]'
                            : 'border-[#E5E2DA] bg-[#FAF9F6] text-[#415466] hover:border-[#CFC9BC] hover:bg-white'
                        }`}
                      >
                        <span className="block text-sm font-bold text-[#0B253A]">{option.label}</span>
                        <span className="mt-1 block text-xs leading-4 text-[#5A6B7B]">{option.helper}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Q2 Transfer */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0B253A] sm:text-base">
                    2. 말레 공항 도착 후 이동 부담
                  </h3>
                  <span className="text-xs text-[#607182]">이동시간은 대기·환승 제외 순수 기준</span>
                </div>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                  {TRANSFER_OPTIONS.map(option => {
                    const active = transferPref === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setTransferPref(option.value)}
                        aria-pressed={active}
                        className={`rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-[#0A6C74] bg-[#EDF6F6] text-[#0B253A]'
                            : 'border-[#E5E2DA] bg-[#FAF9F6] text-[#415466] hover:border-[#CFC9BC] hover:bg-white'
                        }`}
                      >
                        <span className="block text-sm font-bold text-[#0B253A]">{option.label}</span>
                        <span className="mt-1 block text-xs leading-4 text-[#5A6B7B]">{option.helper}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Q3 Experience */}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0B253A] sm:text-base">
                    3. 이번 여행에서 가장 기대하는 경험
                  </h3>
                  <span className="text-xs text-[#607182]">탐색 화면에서 언제든 바꿀 수 있어요</span>
                </div>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {EXPERIENCE_OPTIONS.map(option => {
                    const active = experiencePriority === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setExperiencePriority(option.value)}
                        aria-pressed={active}
                        className={`rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-[#0A6C74] bg-[#EDF6F6] text-[#0B253A]'
                            : 'border-[#E5E2DA] bg-[#FAF9F6] text-[#415466] hover:border-[#CFC9BC] hover:bg-white'
                        }`}
                      >
                        <span className="block text-sm font-bold text-[#0B253A]">{option.label}</span>
                        <span className="mt-1 block text-xs leading-4 text-[#5A6B7B]">{option.helper}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-[#EFECE4] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-[#5A6B7B]">
                {matchingCount === null
                  ? '171개 리조트 데이터를 불러오는 중입니다.'
                  : matchingCount > 0
                    ? `현재 고른 조건에 맞는 후보가 ${matchingCount}곳 있어요. (이동비·항공권 별도 참고가)`
                    : '모든 조건을 동시에 만족하는 곳이 없어요. 탐색 화면에서 완화할 조건을 바로 안내해 드릴게요.'}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onShowResorts()}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D8D3C8] bg-white px-4 text-sm font-semibold text-[#415466] hover:border-[#0B253A] hover:text-[#0B253A]"
                >
                  전체 보기
                </button>
                <button
                  type="button"
                  onClick={handleApplyGuided}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#0A6C74] px-5 text-sm font-bold text-white transition-colors hover:bg-[#085960]"
                >
                  {matchingCount !== null ? `조건에 맞는 ${matchingCount}곳 보기` : '조건 적용해 보기'}
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Alternative-explanation Curations */}
          {alternativeSets.length > 0 && (
            <section aria-labelledby="alternatives-heading" className="space-y-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold tracking-[0.12em] text-[#0A6C74]">우선순위별 대안 살펴보기</p>
                  <h2 id="alternatives-heading" className="font-brand-heading mt-1 text-xl text-[#0B253A] sm:text-2xl">
                    임의 순위 대신, 기준이 다른 세 가지 방향
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onShowResorts()}
                  className="w-fit text-xs font-semibold text-[#0A6C74] underline underline-offset-4 hover:text-[#0B253A]"
                >
                  171곳 전체 탐색 →
                </button>
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                {alternativeSets.map(group => (
                  <article
                    key={group.id}
                    className="flex flex-col rounded-2xl border border-[#E5E2DA] bg-white p-5"
                  >
                    <p className="text-xs font-bold text-[#0A6C74]">{group.eyebrow}</p>
                    <h3 className="font-brand-heading mt-1 text-lg text-[#0B253A]">{group.title}</h3>
                    <p className="mt-1.5 text-xs leading-5 text-[#5A6B7B]">{group.summary}</p>

                    <div className="mt-4 space-y-2.5">
                      {group.resorts.map(resort => {
                        const transfer = getTransferPathInfo(resort);
                        return (
                          <button
                            key={resort.id}
                            type="button"
                            onClick={() => onViewResortDetail?.(resort.id)}
                            className="flex w-full items-center gap-3 rounded-xl border border-[#EFECE4] bg-[#FAF9F6] p-2.5 text-left transition-colors hover:border-[#0A6C74]/40 hover:bg-white"
                          >
                            {resort.imageUrls[0] ? (
                              <img
                                src={resort.imageUrls[0]}
                                alt={resort.name}
                                loading="lazy"
                                className="h-14 w-16 shrink-0 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg bg-[#E9F2F2] text-[10px] font-bold text-[#0A6C74]">
                                {resort.name.slice(0, 4)}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-bold text-[#0B253A]">{resort.name}</p>
                              <p className="mt-0.5 truncate text-xs text-[#5A6B7B]">
                                {transfer.modeLabel} {transfer.minutes}분 · 수중 {resort.snorkelingQuality}/5
                              </p>
                              <p className="mt-0.5 text-xs font-bold tabular-nums text-[#0A6C74]">
                                {formatUsd(resort.price)} ({formatKrwApprox(resort.price)})
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => onShowResorts(group.preset)}
                      className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-1 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] text-xs font-bold text-[#0B253A] transition-colors hover:border-[#0A6C74] hover:text-[#0A6C74]"
                    >
                      이 기준 후보 더 보기
                      <ChevronRightIcon className="h-4 w-4" />
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Service Directory */}
          <section aria-labelledby="home-services-heading">
            <h2 id="home-services-heading" className="font-brand-heading mb-3 text-lg text-[#0B253A]">
              준비 단계별 바로가기
            </h2>
            <nav aria-label="주요 서비스" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {serviceLinks.map(([href, label, description]) => (
                <a
                  key={href}
                  href={href}
                  className="group rounded-xl border border-[#E5E2DA] bg-white p-4 transition-colors hover:border-[#0A6C74]"
                >
                  <strong className="block text-sm font-bold text-[#0B253A] group-hover:text-[#0A6C74]">
                    {label}
                  </strong>
                  <span className="mt-1.5 block text-xs leading-5 text-[#5A6B7B]">{description}</span>
                </a>
              ))}
            </nav>
          </section>
        </>
      ) : (
        /* Start Guide (/start/): Question-complete beginner guide with contextual jumps */
        <section id="tips-guide" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {startSteps.map(item => (
              <article
                key={item.step}
                className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-5 sm:p-6"
              >
                <div>
                  <span className="font-editorial-serif text-lg font-semibold italic text-[#0A6C74]">
                    Step {item.step}
                  </span>
                  <h2 className="font-brand-heading mt-1 text-lg text-[#0B253A]">{item.title}</h2>
                  <p className="mt-2.5 text-sm leading-6 text-[#4D5E6F]">{item.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onShowResorts(item.preset)}
                  className="mt-5 inline-flex min-h-11 w-fit items-center gap-1.5 rounded-xl border border-[#0A6C74]/30 bg-[#EDF6F6] px-4 text-xs font-bold text-[#0A5A61] transition-colors hover:bg-[#0A6C74] hover:text-white"
                >
                  {item.actionLabel}
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </article>
            ))}
          </div>

          <section className="rounded-2xl border border-[#E5E2DA] bg-white p-5 sm:p-6">
            <h2 className="font-brand-heading text-lg text-[#0B253A]">
              이동수단 3가지, 말레 도착 후 어떻게 다른가요?
            </h2>
            <p className="mt-1 text-xs leading-5 text-[#5A6B7B]">
              표시되는 이동시간은 대기·환승을 제외한 순수 이동 기준이며, 왕복 이동비는 1인 단위로 별도 청구되는 경우가 많습니다.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  label: '보트 (스피드보트)',
                  icon: BoatIcon,
                  fit: '짧은 4박 일정 · 밤 도착 편',
                  note: '공항 도착 후 상대적으로 빠르게 출발할 수 있어 첫날 피로가 적습니다.',
                  type: TransportationType.Boat,
                },
                {
                  label: '수상비행기',
                  icon: SeaplaneIcon,
                  fit: '몰디브 상공 뷰 · 낮 도착 편',
                  note: '주간에만 운항하므로 오후 늦은 도착 시 말레 1박 가능성을 확인해야 합니다.',
                  type: TransportationType.Seaplane,
                },
                {
                  label: '국내선 (+보트)',
                  icon: DomesticFlightIcon,
                  fit: '먼 환초 리조트 · 여유 일정',
                  note: '환승 대기와 보트 연계 시간이 추가되므로 귀국편 시간 여유를 함께 보세요.',
                  type: TransportationType.Domestic,
                },
              ].map(row => {
                const Icon = row.icon;
                return (
                  <div key={row.label} className="flex flex-col rounded-xl border border-[#EFECE4] bg-[#FAF9F6] p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0B253A]">
                      <Icon className="h-4 w-4 text-[#0A6C74]" />
                      {row.label}
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-[#0A6C74]">{row.fit}</p>
                    <p className="mt-1.5 text-xs leading-5 text-[#5A6B7B]">{row.note}</p>
                    <button
                      type="button"
                      onClick={() => onShowResorts({ filters: { transportation: [row.type] } })}
                      className="mt-auto pt-3 text-left text-xs font-bold text-[#0B253A] underline underline-offset-4 hover:text-[#0A6C74]"
                    >
                      {row.label.split(' ')[0]} 후보 보기 →
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </section>
      )}
    </div>
  );
};

export default ResortSelectionTips;

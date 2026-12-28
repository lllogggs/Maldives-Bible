import React, { useMemo, useState } from 'react';
import {
  TransportationType,
  type Filters,
  type PreferredConditions,
  type Resort,
  type SortOption,
} from '../types';
import {
  BoatIcon,
  SeaplaneIcon,
  DomesticFlightIcon,
  SearchIcon,
  ChevronRightIcon,
} from './icons/Icons';
import {
  formatKrwApprox,
  formatUsd,
  getEstimatedTotalCouple,
  getProxiedImageUrl,
  isFamilyFriendlyResort,
} from '../utils/resortInsights';
import { getTransportationLabel } from './transportationLabels';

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

const QUICK_PRESETS: Array<{
  label: string;
  preset: GuidedExplorePreset;
}> = [
  {
    label: '보트 이동 (짧은 이동)',
    preset: { filters: { transportation: [TransportationType.Boat] }, sortOption: 'travelTime-asc' },
  },
  {
    label: '수상비행기',
    preset: { filters: { transportation: [TransportationType.Seaplane] }, sortOption: 'popularity' },
  },
  {
    label: '스노클링 4.5+',
    preset: { filters: { minSnorkeling: 4.5 }, sortOption: 'snorkeling-desc' },
  },
  {
    label: '워터빌라 · 개인풀',
    preset: { filters: { roomTypes: ['water'], hasPrivatePool: true } },
  },
  {
    label: '아이와 함께 (패밀리룸·키즈클럽)',
    preset: { filters: { familyFriendly: true }, sortOption: 'popularity' },
  },
  {
    label: '4박 참고가 $4,500 이하',
    preset: { filters: { minPrice: 0, maxPrice: 4500 }, sortOption: 'reviews-desc' },
  },
];

const serviceLinks = [
  ['/start/', '시작하기', '예산·이동·객실·식사 기준 정리'],
  ['/maldives-resort-comparison/', '리조트 비교', '171개 리조트 필터·후기 비교'],
  ['/quote-comparison/', '견적 비교', '같은 조건 요청문으로 여행사 비교'],
  ['/flight-guide/', '항공 가이드', '말레 도착 시간·경유 일정 확인'],
] as const;

const startSteps = [
  {
    step: '1',
    title: '리조트 비용 · 이동비 · 항공권을 나눠 보세요',
    body: '몰디브 예산은 4박 숙박·식사, 말레 공항 왕복 이동비(1인 단위), 국제선 항공권 세 가지로 나뉩니다. 인원(아동 포함)과 이동수단에 따라 총액 차이가 큽니다.',
    actionLabel: '참고가 $4,500~$7,500 보기',
    preset: { filters: { minPrice: 4500, maxPrice: 7500 } } as GuidedExplorePreset,
  },
  {
    step: '2',
    title: '일정과 동행에 맞춰 이동수단을 먼저 고르세요',
    body: '짧은 일정이거나 밤 도착 항공편, 어린 아이·부모님과 함께하는 여행이라면 보트 이동이 체력 부담이 적습니다. 수상비행기는 주간 운항과 대기시간을 함께 확인해야 합니다.',
    actionLabel: '보트 이동 리조트 보기',
    preset: { filters: { transportation: [TransportationType.Boat] }, sortOption: 'travelTime-asc' } as GuidedExplorePreset,
  },
  {
    step: '3',
    title: '라군 풍경과 스노클링(수중환경)은 다릅니다',
    body: '밝고 넓은 에메랄드 라군이 예쁜 섬과, 숙소 앞에서 산호와 물고기를 보기 좋은 하우스리프 섬은 다를 수 있습니다. 물놀이가 목적이라면 수중환경 점수를 따로 확인하세요.',
    actionLabel: '수중환경 4.5+ 리조트 보기',
    preset: { filters: { minSnorkeling: 4.5 }, sortOption: 'snorkeling-desc' } as GuidedExplorePreset,
  },
  {
    step: '4',
    title: '객실 조건과 가족 편의시설을 확인하세요',
    body: '워터빌라·비치빌라·개인풀 여부뿐 아니라 가족 여행이라면 패밀리룸과 키즈클럽 유무를 먼저 걸러내면 후보가 훨씬 빨리 정리됩니다.',
    actionLabel: '패밀리룸·키즈클럽 리조트 보기',
    preset: { filters: { familyFriendly: true } } as GuidedExplorePreset,
  },
];

const ResortThumb: React.FC<{ resort: Resort; eager?: boolean }> = ({ resort, eager = false }) => {
  const [proxiedUrls, setProxiedUrls] = useState<Set<string>>(new Set());
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const validUrls = (Array.isArray(resort.imageUrls) ? resort.imageUrls : []).filter(
    url => typeof url === 'string' && url.trim().length > 0 && !failedUrls.has(url),
  );
  const rawSrc = validUrls[0];
  const src = rawSrc && proxiedUrls.has(rawSrc) ? (getProxiedImageUrl(rawSrc) ?? rawSrc) : rawSrc;

  if (!src || !rawSrc) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-100 px-3 text-center text-xs font-semibold text-gray-400">
        {resort.name}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={resort.name}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        const proxied = getProxiedImageUrl(rawSrc);
        if (proxied && !proxiedUrls.has(rawSrc)) {
          setProxiedUrls(prev => {
            const next = new Set(prev);
            next.add(rawSrc);
            return next;
          });
          return;
        }
        setFailedUrls(prev => {
          const next = new Set(prev);
          next.add(rawSrc);
          return next;
        });
      }}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
};

const ResortSelectionTips: React.FC<ResortSelectionTipsProps> = ({
  onShowResorts,
  onViewResortDetail,
  onOpenShortlist,
  shortlistResorts = [],
  resorts = [],
  variant = 'start',
}) => {
  const isHome = variant === 'home';
  const [quickSearch, setQuickSearch] = useState('');

  const featuredCollections = useMemo(() => {
    if (resorts.length === 0) return [];
    const withImages = resorts.filter(r => r.imageUrls.length >= 2);
    const pool = withImages.length >= 12 ? withImages : resorts.filter(r => r.imageUrls.length > 0);

    const boatTop = [...pool]
      .filter(r => r.transportation === TransportationType.Boat)
      .sort((a, b) => (b.reviewSummary?.sourceCount ?? 0) - (a.reviewSummary?.sourceCount ?? 0) || a.travelTime - b.travelTime)
      .slice(0, 4);

    const familyTop = [...pool]
      .filter(r => isFamilyFriendlyResort(r) && r.hasKidsClub)
      .sort((a, b) => (b.reviewSummary?.sourceCount ?? 0) - (a.reviewSummary?.sourceCount ?? 0) || b.rating - a.rating)
      .slice(0, 4);

    const snorkelTop = [...pool]
      .filter(r => r.snorkelingQuality >= 4.7)
      .sort((a, b) => b.snorkelingQuality - a.snorkelingQuality || (b.reviewSummary?.sourceCount ?? 0) - (a.reviewSummary?.sourceCount ?? 0))
      .slice(0, 4);

    return [
      {
        id: 'boat',
        title: '보트로 빠르게 닿는 리조트',
        subtitle: '말레 공항 도착 후 이동 부담이 적은 곳',
        resorts: boatTop,
        preset: { filters: { transportation: [TransportationType.Boat] }, sortOption: 'travelTime-asc' as SortOption },
      },
      {
        id: 'family',
        title: '가족 여행 · 키즈클럽 리조트',
        subtitle: '패밀리룸과 키즈클럽을 함께 갖춘 곳',
        resorts: familyTop,
        preset: { filters: { familyFriendly: true }, sortOption: 'reviews-desc' as SortOption },
      },
      {
        id: 'snorkel',
        title: '스노클링 좋은 리조트',
        subtitle: '수중환경 참고점수 4.7 이상',
        resorts: snorkelTop,
        preset: { filters: { minSnorkeling: 4.7 }, sortOption: 'snorkeling-desc' as SortOption },
      },
    ];
  }, [resorts]);

  const handleQuickSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onShowResorts({ filters: { searchTerm: quickSearch.trim() } });
  };

  return (
    <div className="animate-fade-in space-y-10 pb-12">
      {/* Saved Shortlist Bar (if returning user has candidates) */}
      {isHome && shortlistResorts.length > 0 && (
        <section className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-900">
              담아둔 리조트 {shortlistResorts.length}곳
            </p>
            <p className="mt-0.5 truncate text-xs text-gray-600">
              {shortlistResorts.map(r => r.name).join(' · ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenShortlist}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-lg bg-gray-900 px-4 text-xs font-bold text-white hover:bg-gray-800"
          >
            {shortlistResorts.length >= 2 ? '바로 비교하기' : '비교함 열기'}
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* Photo-first Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gray-950 text-white">
        <img
          src={heroImageUrl}
          alt="몰디브 워터빌라와 바다"
          width={1200}
          height={630}
          fetchPriority="high"
          className="h-[296px] w-full object-cover opacity-75 sm:h-[380px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/15" />

        <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 lg:p-10">
          <div className="max-w-2xl">
            <h1 className="font-brand-heading text-2xl leading-tight text-white sm:text-4xl">
              {isHome
                ? '171개 몰디브 리조트, 한눈에 비교하기'
                : '몰디브 여행 시작하기'}
            </h1>
            <p className="mt-2 text-sm leading-6 text-white/85 sm:text-base">
              {isHome
                ? '예산, 이동수단, 객실, 수중환경, 가족 시설까지 조건별로 좁혀보고 실제 후기와 견적을 비교하세요.'
                : '허니문부터 가족 여행까지, 리조트를 고르기 전에 꼭 봐야 할 기준만 정리했습니다.'}
            </p>

            {isHome ? (
              <form onSubmit={handleQuickSearchSubmit} className="mt-5 flex max-w-xl gap-2">
                <div className="relative min-w-0 flex-1">
                  <label htmlFor="home-resort-search" className="sr-only">리조트명 또는 아톨 검색</label>
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                    <SearchIcon />
                  </div>
                  <input
                    id="home-resort-search"
                    type="text"
                    value={quickSearch}
                    onChange={event => setQuickSearch(event.target.value)}
                    placeholder="리조트명 또는 아톨 검색"
                    className="h-12 w-full rounded-xl bg-white pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-white/80"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-gray-900 px-5 text-sm font-bold text-white ring-1 ring-white/25 transition-colors hover:bg-black"
                >
                  검색
                </button>
              </form>
            ) : (
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onShowResorts()}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-white px-5 text-sm font-bold text-gray-900 hover:bg-gray-100"
                >
                  리조트 비교 보기
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {isHome ? (
        <>
          {/* Direct 1-tap Traveler Filters (Single scrollable row on mobile) */}
          <section aria-label="조건별 바로가기">
            <div className="-mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              {QUICK_PRESETS.map(item => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onShowResorts(item.preset)}
                  className="inline-flex h-10 shrink-0 whitespace-nowrap items-center rounded-full border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-800 transition-colors hover:border-gray-900 hover:bg-gray-900 hover:text-white sm:text-sm"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onShowResorts()}
                className="inline-flex h-10 shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-gray-100 px-4 text-xs font-bold text-gray-900 hover:bg-gray-200 sm:text-sm"
              >
                전체 171곳 보기
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          {/* Clean Photo Resort Strips (Airbnb/Stayfolio style) */}
          {featuredCollections.map(section => (
            <section key={section.id} className="space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-brand-heading text-lg text-gray-900 sm:text-xl">
                    {section.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">{section.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onShowResorts(section.preset)}
                  className="shrink-0 text-xs font-semibold text-gray-700 underline underline-offset-4 hover:text-gray-950 sm:text-sm"
                >
                  전체 보기
                </button>
              </div>

              <div className="-mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
                {section.resorts.map((resort, resortIdx) => {
                  const totalEst = getEstimatedTotalCouple(resort);
                  return (
                    <button
                      key={resort.id}
                      type="button"
                      onClick={() => onViewResortDetail?.(resort.id)}
                      className="group w-[78vw] max-w-[300px] shrink-0 snap-start text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 sm:w-auto sm:max-w-none"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-gray-100">
                        <ResortThumb resort={resort} eager={section.id === 'boat' && resortIdx < 2} />
                      </div>
                      <div className="mt-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="truncate text-sm font-bold text-gray-900 group-hover:underline">
                            {resort.name}
                          </h3>
                          <span className="shrink-0 text-xs font-semibold text-gray-700">
                            ★ {resort.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-gray-500">
                          {getTransportationLabel(resort.transportation)} {resort.travelTime}분 · 수중 {resort.snorkelingQuality}/5
                          {resort.hasKidsClub ? ' · 키즈클럽' : ''}
                        </p>
                        <p className="mt-1 text-sm font-bold tabular-nums text-gray-900">
                          {formatUsd(totalEst.totalCouple)}{' '}
                          <span className="text-xs font-normal text-gray-500">
                            {totalEst.hasTransferCost
                              ? `(${formatKrwApprox(totalEst.totalCouple)} · 이동 포함)`
                              : `(${formatKrwApprox(resort.price)} · 4박 참고)`}
                          </span>
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Service Directory */}
          <section aria-labelledby="home-services-heading" className="border-t border-gray-200 pt-8">
            <h2 id="home-services-heading" className="font-brand-heading mb-4 text-lg text-gray-900">
              몰디브 준비 메뉴
            </h2>
            <nav aria-label="주요 서비스" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {serviceLinks.map(([href, label, description]) => (
                <a
                  key={href}
                  href={href}
                  className="rounded-xl border border-gray-200 p-4 transition-colors hover:border-gray-900"
                >
                  <strong className="block text-sm font-bold text-gray-900">{label}</strong>
                  <span className="mt-1 block text-xs leading-5 text-gray-500">{description}</span>
                </a>
              ))}
            </nav>
          </section>
        </>
      ) : (
        <section id="tips-guide" className="space-y-8">
          <div className="grid gap-4 md:grid-cols-2">
            {startSteps.map(item => (
              <article
                key={item.step}
                className="flex flex-col justify-between rounded-xl border border-gray-200 p-5"
              >
                <div>
                  <span className="text-xs font-bold text-gray-400">0{item.step}</span>
                  <h2 className="font-brand-heading mt-1 text-lg text-gray-900">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-gray-600">{item.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onShowResorts(item.preset)}
                  className="mt-5 inline-flex w-fit items-center gap-1 text-xs font-bold text-gray-900 underline underline-offset-4 hover:text-sky-700"
                >
                  {item.actionLabel}
                  <ChevronRightIcon className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>

          <section className="rounded-xl border border-gray-200 p-5">
            <h2 className="font-brand-heading text-lg text-gray-900">이동수단별 차이</h2>
            <p className="mt-1 text-xs text-gray-500">
              표시 이동시간은 대기·환승 제외 기준이며, 공항 왕복 이동비는 1인 단위로 별도 청구됩니다.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  label: '보트 (스피드보트)',
                  icon: BoatIcon,
                  fit: '짧은 일정 · 가족 여행 · 밤 도착',
                  note: '공항 도착 후 대기 시간이 짧아 첫날 이동 피로가 적습니다.',
                  type: TransportationType.Boat,
                },
                {
                  label: '수상비행기',
                  icon: SeaplaneIcon,
                  fit: '몰디브 상공 뷰 · 낮 도착',
                  note: '주간 운항 전용이라 오후 늦게 도착하면 말레 1박이 필요할 수 있습니다.',
                  type: TransportationType.Seaplane,
                },
                {
                  label: '국내선 (+보트)',
                  icon: DomesticFlightIcon,
                  fit: '먼 환초 리조트 · 여유 일정',
                  note: '환승 대기와 보트 연계 시간을 포함해 귀국편 일정을 넉넉히 잡아야 합니다.',
                  type: TransportationType.Domestic,
                },
              ].map(row => {
                const Icon = row.icon;
                return (
                  <div key={row.label} className="flex flex-col rounded-xl bg-gray-50 p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                      <Icon className="h-4 w-4 text-gray-700" />
                      {row.label}
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-sky-700">{row.fit}</p>
                    <p className="mt-1 text-xs leading-5 text-gray-600">{row.note}</p>
                    <button
                      type="button"
                      onClick={() => onShowResorts({ filters: { transportation: [row.type] } })}
                      className="mt-auto pt-3 text-left text-xs font-bold text-gray-900 underline underline-offset-4"
                    >
                      해당 리조트 보기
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

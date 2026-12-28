import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Resort } from '../types';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  XCircleIcon,
  XIcon,
  ShareIcon,
} from './icons/Icons';
import { getTransportationLabel } from './transportationLabels';
import { trackEvent } from '../utils/analytics';
import {
  REFERENCE_EXCHANGE_RATE_KRW,
  buildComparisonHighlights,
  buildShareSummary,
  formatKrwApprox,
  formatUsd,
  getEstimatedTotalCouple,
  getEvidenceMeta,
  getProxiedImageUrl,
} from '../utils/resortInsights';

interface CompareViewProps {
  resorts: Resort[];
  criteriaLabels: string[];
  isSharedReadOnly: boolean;
  onDuplicateSharedNote: () => void;
  onBack: () => void;
  onRemove: (resortId: number) => void;
  onShare: () => void;
  onViewDetail: (resortId: number) => void;
  isSharePending: boolean;
}

const BooleanBadge: React.FC<{ value: boolean }> = ({ value }) => (
  <span className={`inline-flex items-center gap-1 text-xs font-semibold sm:text-sm ${value ? 'text-gray-900' : 'text-gray-300'}`}>
    {value ? <CheckCircleIcon className="h-4 w-4" /> : <XCircleIcon className="h-4 w-4" />}
    {value ? '있음' : '없음'}
  </span>
);

const CompareThumb: React.FC<{ resort: Resort }> = ({ resort }) => {
  const [proxiedUrls, setProxiedUrls] = useState<Set<string>>(new Set());
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const validUrls = (Array.isArray(resort.imageUrls) ? resort.imageUrls : []).filter(
    url => typeof url === 'string' && url.trim().length > 0 && !failedUrls.has(url),
  );
  const rawSrc = validUrls[0];
  if (!rawSrc) return null;
  const src = proxiedUrls.has(rawSrc) ? (getProxiedImageUrl(rawSrc) ?? rawSrc) : rawSrc;

  return (
    <img
      src={src}
      alt={resort.name}
      loading="lazy"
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
      className="mt-2 hidden h-28 w-full rounded-lg object-cover sm:block"
    />
  );
};

type CompareRow = {
  id: string;
  section: string;
  label: string;
  helper?: string;
  getCompareValue: (resort: Resort) => string | number | boolean;
  render: (resort: Resort) => React.ReactNode;
  bestSelector?: 'min' | 'max';
};

const COMPARE_ROWS: CompareRow[] = [
  {
    id: 'totalCouple',
    section: '비용 · 이동',
    label: '2인 합산 참고가',
    helper: `4박+이동비 · 항공 별도`,
    getCompareValue: r => getEstimatedTotalCouple(r).totalCouple,
    bestSelector: 'min',
    render: r => {
      const est = getEstimatedTotalCouple(r);
      return (
        <div className="tabular-nums">
          <div className="text-sm font-bold text-gray-900 sm:text-base">{formatUsd(est.totalCouple)}</div>
          <div className="text-[11px] font-medium text-gray-600">{formatKrwApprox(est.totalCouple)}</div>
          <div className="mt-0.5 text-[10px] text-gray-400">
            {est.hasTransferCost
              ? `숙박 ${formatUsd(est.stayPrice)} + 이동 ${formatUsd(est.transferCouple)}`
              : `숙박 ${formatUsd(est.stayPrice)} · 이동 별도`}
          </div>
        </div>
      );
    },
  },
  {
    id: 'price',
    section: '비용 · 이동',
    label: '4박 숙박 참고가',
    helper: `AI 기준 · 1 USD=${REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원`,
    getCompareValue: r => r.price,
    bestSelector: 'min',
    render: r => (
      <div className="tabular-nums">
        <div className="text-sm font-semibold text-gray-900">{formatUsd(r.price)}</div>
        <div className="text-[11px] text-gray-500">{formatKrwApprox(r.price)}</div>
      </div>
    ),
  },
  {
    id: 'transportation',
    section: '비용 · 이동',
    label: '이동수단',
    getCompareValue: r => r.transportation,
    render: r => <span className="font-semibold text-gray-900">{getTransportationLabel(r.transportation)}</span>,
  },
  {
    id: 'travelTime',
    section: '비용 · 이동',
    label: '이동시간',
    helper: '대기·환승 별도',
    getCompareValue: r => r.travelTime,
    bestSelector: 'min',
    render: r => <span className="font-semibold tabular-nums">{r.travelTime}분</span>,
  },
  {
    id: 'travelCost',
    section: '비용 · 이동',
    label: '왕복 이동비',
    helper: '참고가 별도',
    getCompareValue: r => r.travelCost,
    bestSelector: 'min',
    render: r => (
      <div className="tabular-nums">
        <div className="font-semibold text-gray-900">
          {r.travelCost > 0 ? `1인 ${formatUsd(r.travelCost)}` : '견적 확인'}
        </div>
        {r.travelCost > 0 && (
          <div className="text-[11px] text-gray-500">2인 {formatUsd(r.travelCost * 2)}</div>
        )}
      </div>
    ),
  },
  {
    id: 'snorkelingQuality',
    section: '바다 · 후기',
    label: '수중환경',
    getCompareValue: r => r.snorkelingQuality,
    bestSelector: 'max',
    render: r => <span className="font-semibold tabular-nums">{r.snorkelingQuality} / 5</span>,
  },
  {
    id: 'rating',
    section: '바다 · 후기',
    label: '평점',
    getCompareValue: r => r.rating,
    bestSelector: 'max',
    render: r => <span className="font-semibold tabular-nums">★ {r.rating.toFixed(1)}</span>,
  },
  {
    id: 'evidence',
    section: '바다 · 후기',
    label: '실후기',
    getCompareValue: r => getEvidenceMeta(r.reviewSummary).label,
    render: r => {
      const meta = getEvidenceMeta(r.reviewSummary);
      return <span className="text-xs font-medium text-gray-700">{meta.label}</span>;
    },
  },
  {
    id: 'waterVilla',
    section: '객실 · 가족 시설',
    label: '워터빌라',
    getCompareValue: r => r.hasWaterVilla,
    render: r => <BooleanBadge value={r.hasWaterVilla} />,
  },
  {
    id: 'beachVilla',
    section: '객실 · 가족 시설',
    label: '비치빌라',
    getCompareValue: r => r.hasBeachVilla,
    render: r => <BooleanBadge value={r.hasBeachVilla} />,
  },
  {
    id: 'privatePool',
    section: '객실 · 가족 시설',
    label: '개인풀 보유',
    helper: '객실별 포함 여부는 견적 확인',
    getCompareValue: r => r.hasPrivatePool,
    render: r => <BooleanBadge value={r.hasPrivatePool} />,
  },
  {
    id: 'familyRoom',
    section: '객실 · 가족 시설',
    label: '패밀리룸',
    getCompareValue: r => r.hasFamilyRoom,
    render: r => <BooleanBadge value={r.hasFamilyRoom} />,
  },
  {
    id: 'kidsClub',
    section: '객실 · 가족 시설',
    label: '키즈클럽',
    getCompareValue: r => r.hasKidsClub,
    render: r => <BooleanBadge value={r.hasKidsClub} />,
  },
  {
    id: 'restaurants',
    section: '객실 · 가족 시설',
    label: '레스토랑 / 바',
    getCompareValue: r => r.restaurants,
    bestSelector: 'max',
    render: r => <span className="font-semibold tabular-nums">{r.restaurants}곳 / {r.bars}곳</span>,
  },
  {
    id: 'openYear',
    section: '객실 · 가족 시설',
    label: '오픈 / 리노베이션',
    getCompareValue: r => r.renovationYear ?? r.openYear,
    bestSelector: 'max',
    render: r => <span className="tabular-nums">{r.openYear}{r.renovationYear ? ` / ${r.renovationYear}` : ''}</span>,
  },
  {
    id: 'location',
    section: '객실 · 가족 시설',
    label: '위치 · 브랜드',
    getCompareValue: r => `${r.location} ${r.brand}`,
    render: r => (
      <div className="text-xs leading-4">
        <div className="font-medium text-gray-900">{r.location}</div>
        <div className="text-gray-500">{r.brand}</div>
      </div>
    ),
  },
];

const CompareView: React.FC<CompareViewProps> = ({
  resorts,
  criteriaLabels,
  isSharedReadOnly,
  onDuplicateSharedNote,
  onBack,
  onRemove,
  onShare,
  onViewDetail,
  isSharePending,
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [mobilePairIndices, setMobilePairIndices] = useState<[number, number]>([0, 1]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    setMobilePairIndices([0, Math.min(1, Math.max(0, resorts.length - 1))]);
  }, [resorts.length]);

  const summaryLine = useMemo(
    () => buildShareSummary(resorts, criteriaLabels),
    [criteriaLabels, resorts],
  );
  const highlights = useMemo(() => buildComparisonHighlights(resorts), [resorts]);

  const quoteHref = useMemo(() => {
    const params = new URLSearchParams();
    params.set('resorts', resorts.map(r => r.name).join(', '));
    if (criteriaLabels.length > 0) {
      params.set('criteria', criteriaLabels.slice(0, 4).join(', '));
    }
    return `/quote-comparison/?${params.toString()}`;
  }, [criteriaLabels, resorts]);

  const mobileResorts = useMemo(() => {
    if (resorts.length <= 2) return resorts;
    const [a, b] = mobilePairIndices;
    return [resorts[a] ?? resorts[0], resorts[b] ?? resorts[1]];
  }, [mobilePairIndices, resorts]);

  const handleSelectThirdOnMobile = (index: number) => {
    setMobilePairIndices(([first, second]) => {
      if (index === first || index === second) {
        return [first, second];
      }
      // Rotate FIFO so user can compare any pair (0+1 -> 1+2 -> 2+0) in 1 tap.
      return [second, index];
    });
  };

  const renderTable = (targetResorts: Resort[], isMobileCompact: boolean) => {
    const sections = Array.from(new Set(COMPARE_ROWS.map(row => row.section)));
    const gridTemplate = isMobileCompact
      ? `minmax(82px, 0.85fr) repeat(${targetResorts.length}, minmax(0, 1fr))`
      : `minmax(150px, 185px) repeat(${targetResorts.length}, minmax(0, 1fr))`;

    return (
      <div className="rounded-xl border border-gray-200 bg-white">
        <div
          className="sticky top-[85px] z-20 grid rounded-t-xl border-b border-gray-200 bg-gray-50/95 shadow-[0_2px_8px_rgba(0,0,0,0.04)] backdrop-blur md:top-16"
          style={{ gridTemplateColumns: gridTemplate }}
        >
          <div className="flex items-end p-3 text-xs font-semibold text-gray-500">항목</div>
          {targetResorts.map(resort => (
            <div key={resort.id} className="border-l border-gray-200 p-2.5 sm:p-4">
              <div className="flex items-start justify-between gap-1">
                <button type="button" onClick={() => onViewDetail(resort.id)} className="text-left">
                  <h3 className="font-brand-heading line-clamp-2 text-xs leading-4 text-gray-900 hover:underline sm:text-base">
                    {resort.name}
                  </h3>
                </button>
                {!isSharedReadOnly && (
                  <button
                    type="button"
                    onClick={() => onRemove(resort.id)}
                    aria-label={`${resort.name} 비교에서 제거`}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-900"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <CompareThumb resort={resort} />
              <button
                type="button"
                onClick={() => onViewDetail(resort.id)}
                className="mt-1.5 text-[11px] font-semibold text-gray-500 underline underline-offset-2 hover:text-gray-900"
              >
                상세 보기
              </button>
            </div>
          ))}
        </div>

        {sections.map(section => {
          const sectionRows = COMPARE_ROWS.filter(row => {
            if (row.section !== section) return false;
            if (!onlyDifferences) return true;
            return new Set(targetResorts.map(r => String(row.getCompareValue(r)))).size > 1;
          });
          if (sectionRows.length === 0) return null;

          return (
            <div key={section}>
              <div className="border-y border-gray-100 bg-gray-50/70 px-3 py-2 text-xs font-bold text-gray-600 sm:px-4">
                {section}
              </div>
              {sectionRows.map(row => {
                const values = targetResorts.map(r => row.getCompareValue(r));
                const allEqual = new Set(values.map(String)).size <= 1;
                let bestNumeric: number | null = null;
                if (row.bestSelector && !allEqual) {
                  const nums = values.filter((v): v is number => typeof v === 'number' && v > 0);
                  if (nums.length === targetResorts.length) {
                    bestNumeric = row.bestSelector === 'min' ? Math.min(...nums) : Math.max(...nums);
                  }
                }

                return (
                  <div
                    key={row.id}
                    className="grid border-b border-gray-100 last:border-b-0"
                    style={{ gridTemplateColumns: gridTemplate }}
                  >
                    <div className="flex flex-col justify-center px-2.5 py-3 text-[11px] font-semibold text-gray-600 sm:px-4 sm:text-xs">
                      <span>{row.label}</span>
                      {row.helper && <span className="mt-0.5 text-[10px] font-normal text-gray-400">{row.helper}</span>}
                    </div>
                    {targetResorts.map(resort => {
                      const val = row.getCompareValue(resort);
                      const isWinner = bestNumeric !== null && val === bestNumeric;
                      return (
                        <div
                          key={`${row.id}-${resort.id}`}
                          className={`flex items-center justify-center border-l border-gray-100 px-2 py-3 text-center text-xs sm:px-4 sm:text-sm ${
                            isWinner ? 'bg-sky-50/70 text-sky-900' : 'text-gray-900'
                          }`}
                        >
                          {row.render(resort)}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="animate-fade-in space-y-4 pb-12 sm:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          목록으로
        </button>

        <button
          type="button"
          onClick={onShare}
          disabled={isSharePending || resorts.length < 2}
          data-testid="share-comparison"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-gray-900 px-4 text-xs font-bold text-white hover:bg-black disabled:bg-gray-300 sm:text-sm"
        >
          <ShareIcon className="h-4 w-4" />
          <span>일행에게 공유</span>
        </button>
      </div>

      {isSharedReadOnly && (
        <section className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-gray-900">공유받은 비교 목록입니다</p>
            <p className="mt-0.5 text-xs text-gray-600">
              내 비교함으로 복사하면 원본을 바꾸지 않고 후보를 추가하거나 뺄 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onDuplicateSharedNote}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-gray-900 px-4 text-xs font-bold text-white hover:bg-black"
          >
            내 비교함으로 복사
          </button>
        </section>
      )}

      <div>
        <h1 ref={headingRef} tabIndex={-1} className="font-brand-heading text-xl text-gray-900 outline-none sm:text-3xl">
          리조트 {resorts.length}곳 비교
        </h1>
        <p className="mt-1 text-xs leading-5 text-gray-600 sm:text-sm sm:leading-6">{summaryLine}</p>

        {highlights.length > 0 && (
          <div
            className={`mt-3 grid gap-2 sm:mt-4 sm:gap-3 ${
              highlights.length === 1
                ? 'grid-cols-1'
                : highlights.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-3'
            }`}
          >
            {highlights.map((item, idx) => (
              <div
                key={item.id}
                className={`rounded-xl border border-gray-200 p-2.5 sm:p-3.5 ${
                  highlights.length === 3 && idx === 2 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <p className="text-[11px] font-semibold text-sky-700 sm:text-xs">{item.label}</p>
                <p className="font-brand-heading mt-0.5 line-clamp-2 text-sm leading-snug text-gray-900 sm:text-base">{item.resortName}</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-gray-500 sm:text-xs">{item.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        {resorts.length === 3 ? (
          <div className="md:hidden">
            <p className="text-[11px] font-semibold text-gray-500">
              비교할 2곳 선택 · 다른 리조트를 누르면 순서대로 교체됩니다
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {resorts.map((resort, idx) => {
                const isShown = mobilePairIndices.includes(idx);
                return (
                  <button
                    key={resort.id}
                    type="button"
                    onClick={() => handleSelectThirdOnMobile(idx)}
                    aria-pressed={isShown}
                    className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors ${
                      isShown
                        ? 'border-gray-900 bg-gray-900 text-white'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-900'
                    }`}
                  >
                    <span>{isShown ? '✓' : '+'}</span>
                    <span>{resort.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          !isSharedReadOnly && resorts.length === 2 && (
            <button
              type="button"
              onClick={onBack}
              className="w-fit text-xs font-semibold text-gray-600 underline underline-offset-4 hover:text-gray-950"
            >
              + 1곳 더 담아 3곳 비교하기
            </button>
          )
        )}

        <label className="inline-flex cursor-pointer items-center gap-2 self-end text-xs font-semibold text-gray-700 sm:ml-auto">
          <input
            type="checkbox"
            checked={onlyDifferences}
            onChange={event => setOnlyDifferences(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300 accent-gray-900"
          />
          차이 있는 항목만 보기
        </label>
      </div>

      <div className="md:hidden">{renderTable(mobileResorts, true)}</div>
      <div className="hidden md:block">{renderTable(resorts, false)}</div>

      <section className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-brand-heading text-base text-gray-900 sm:text-lg">
            이 {resorts.length}곳으로 같은 조건 견적 요청하기
          </h2>
          <p className="mt-0.5 text-sm text-gray-600">
            후보 리조트가 자동으로 채워진 요청문을 복사해 여행사 2~3곳의 총액을 비교하세요.
          </p>
        </div>
        <a
          href={quoteHref}
          onClick={() => trackEvent('quote_cta_click', {
            cta_placement: 'compare_view',
            selected_count: resorts.length,
            resort_ids: resorts.map(r => r.id).join(','),
          })}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-gray-900 px-5 text-sm font-bold text-white hover:bg-black"
        >
          견적 요청문 만들기 →
        </a>
      </section>
    </div>
  );
};

export default CompareView;

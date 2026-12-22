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
  buildCoupleShareSummary,
  formatKrwApprox,
  formatUsd,
  getEvidenceMeta,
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

const BooleanBadge: React.FC<{ value: boolean; note?: string }> = ({ value, note }) => (
  <div className="inline-flex flex-col items-center gap-0.5">
    <span className={`inline-flex items-center gap-1 text-xs font-bold sm:text-sm ${value ? 'text-[#0A6C74]' : 'text-[#8896A4]'}`}>
      {value ? <CheckCircleIcon className="h-4 w-4" /> : <XCircleIcon className="h-4 w-4" />}
      {value ? '보유' : '미보유'}
    </span>
    {note && <span className="text-[10px] font-normal text-[#7A8A99]">{note}</span>}
  </div>
);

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
    id: 'price',
    section: '비용 · 이동',
    label: '4박 2인 참고가',
    helper: `AI 기준 · 1 USD=${REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원`,
    getCompareValue: r => r.price,
    bestSelector: 'min',
    render: r => (
      <div className="tabular-nums">
        <div className="text-sm font-extrabold text-[#0B253A] sm:text-base">{formatUsd(r.price)}</div>
        <div className="text-[11px] font-semibold text-[#0A6C74]">{formatKrwApprox(r.price)}</div>
      </div>
    ),
  },
  {
    id: 'transportation',
    section: '비용 · 이동',
    label: '이동수단',
    helper: '말레 공항 출발 기준',
    getCompareValue: r => r.transportation,
    render: r => <span className="font-bold text-[#0B253A]">{getTransportationLabel(r.transportation)}</span>,
  },
  {
    id: 'travelTime',
    section: '비용 · 이동',
    label: '이동시간',
    helper: '대기·환승 별도',
    getCompareValue: r => r.travelTime,
    bestSelector: 'min',
    render: r => <span className="font-bold tabular-nums">{r.travelTime}분</span>,
  },
  {
    id: 'travelCost',
    section: '비용 · 이동',
    label: '왕복 이동비',
    helper: '참고가 외 별도',
    getCompareValue: r => r.travelCost,
    bestSelector: 'min',
    render: r => (
      <div className="tabular-nums">
        <div className="font-bold text-[#0B253A]">
          {r.travelCost > 0 ? `1인 ${formatUsd(r.travelCost)}` : '견적 확인'}
        </div>
        {r.travelCost > 0 && (
          <div className="text-[11px] text-[#607182]">2인 {formatUsd(r.travelCost * 2)}</div>
        )}
      </div>
    ),
  },
  {
    id: 'snorkelingQuality',
    section: '바다 · 후기 근거',
    label: '수중환경 참고점수',
    helper: '라군 색감은 별도 확인',
    getCompareValue: r => r.snorkelingQuality,
    bestSelector: 'max',
    render: r => <span className="font-bold tabular-nums">{r.snorkelingQuality} / 5</span>,
  },
  {
    id: 'rating',
    section: '바다 · 후기 근거',
    label: '참고 평점',
    getCompareValue: r => r.rating,
    bestSelector: 'max',
    render: r => <span className="font-bold tabular-nums">{r.rating.toFixed(1)} / 5</span>,
  },
  {
    id: 'evidence',
    section: '바다 · 후기 근거',
    label: '실후기 근거 수준',
    helper: '자료 부족 ≠ 품질 저하',
    getCompareValue: r => getEvidenceMeta(r.reviewSummary).shortLabel,
    render: r => {
      const meta = getEvidenceMeta(r.reviewSummary);
      return (
        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClassName}`}>
          {meta.shortLabel}
        </span>
      );
    },
  },
  {
    id: 'waterVilla',
    section: '객실 · 시설 (리조트 보유 기준)',
    label: '워터빌라',
    getCompareValue: r => r.hasWaterVilla,
    render: r => <BooleanBadge value={r.hasWaterVilla} />,
  },
  {
    id: 'beachVilla',
    section: '객실 · 시설 (리조트 보유 기준)',
    label: '비치빌라',
    getCompareValue: r => r.hasBeachVilla,
    render: r => <BooleanBadge value={r.hasBeachVilla} />,
  },
  {
    id: 'privatePool',
    section: '객실 · 시설 (리조트 보유 기준)',
    label: '개인풀 객실',
    helper: '참고가 포함 여부는 견적 확인',
    getCompareValue: r => r.hasPrivatePool,
    render: r => <BooleanBadge value={r.hasPrivatePool} note={r.hasPrivatePool ? '객실 견적 별도' : undefined} />,
  },
  {
    id: 'restaurants',
    section: '객실 · 시설 (리조트 보유 기준)',
    label: '레스토랑 / 바',
    helper: 'AI 포함 범위 상이',
    getCompareValue: r => r.restaurants,
    bestSelector: 'max',
    render: r => <span className="font-bold tabular-nums">{r.restaurants}곳 / {r.bars}곳</span>,
  },
  {
    id: 'openYear',
    section: '객실 · 시설 (리조트 보유 기준)',
    label: '오픈 / 리노베이션',
    getCompareValue: r => r.renovationYear ?? r.openYear,
    bestSelector: 'max',
    render: r => (
      <span className="tabular-nums">
        {r.openYear}{r.renovationYear ? ` / ${r.renovationYear}` : ''}
      </span>
    ),
  },
  {
    id: 'location',
    section: '객실 · 시설 (리조트 보유 기준)',
    label: '위치 · 브랜드',
    getCompareValue: r => `${r.location} ${r.brand}`,
    render: r => (
      <div className="text-xs leading-4">
        <div className="font-semibold text-[#0B253A]">{r.location}</div>
        <div className="text-[#607182]">{r.brand}</div>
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
  // On mobile, compare 2 resorts side-by-side; swap 3rd via clean pill selector
  const [mobilePairIndices, setMobilePairIndices] = useState<[number, number]>([0, 1]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    setMobilePairIndices([0, Math.min(1, Math.max(0, resorts.length - 1))]);
  }, [resorts.length]);

  const coupleSummary = useMemo(
    () => buildCoupleShareSummary(resorts, criteriaLabels),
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
    const first = resorts[a] ?? resorts[0];
    const second = resorts[b] ?? resorts[1];
    return [first, second];
  }, [mobilePairIndices, resorts]);

  const handleSelectThirdOnMobile = (index: number) => {
    setMobilePairIndices(([first, second]) => {
      if (index === first || index === second) return [first, second];
      return [first, index];
    });
  };

  const renderTableForResorts = (targetResorts: Resort[], isMobileCompact: boolean) => {
    const sections = Array.from(new Set(COMPARE_ROWS.map(row => row.section)));
    const gridTemplate = isMobileCompact
      ? `minmax(84px, 0.9fr) repeat(${targetResorts.length}, minmax(0, 1fr))`
      : `minmax(150px, 190px) repeat(${targetResorts.length}, minmax(0, 1fr))`;

    return (
      <div className="overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white">
        {/* Sticky Resort Column Headers */}
        <div
          className="grid border-b border-[#E5E2DA] bg-[#FAF9F6]"
          style={{ gridTemplateColumns: gridTemplate }}
        >
          <div className="flex items-end p-3 text-xs font-bold text-[#607182]">비교 항목</div>
          {targetResorts.map(resort => (
            <div key={resort.id} className="border-l border-[#EFECE4] p-2.5 sm:p-4">
              <div className="flex items-start justify-between gap-1">
                <button
                  type="button"
                  onClick={() => onViewDetail(resort.id)}
                  className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6C74]"
                >
                  <h3 className="font-brand-heading line-clamp-2 text-xs leading-4 text-[#0B253A] hover:text-[#0A6C74] sm:text-base sm:leading-snug">
                    {resort.name}
                  </h3>
                </button>
                {!isSharedReadOnly && (
                  <button
                    type="button"
                    onClick={() => onRemove(resort.id)}
                    aria-label={`${resort.name} 후보에서 제거`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#7A8A99] hover:bg-white hover:text-[#0B253A]"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {resort.imageUrls[0] && (
                <img
                  src={resort.imageUrls[0]}
                  alt={resort.name}
                  loading="lazy"
                  className="mt-2 hidden h-28 w-full rounded-xl object-cover sm:block"
                />
              )}
              <button
                type="button"
                onClick={() => onViewDetail(resort.id)}
                className="mt-1.5 text-[11px] font-semibold text-[#0A6C74] underline underline-offset-2"
              >
                상세 보기
              </button>
            </div>
          ))}
        </div>

        {/* Comparison Sections */}
        {sections.map(section => {
          const sectionRows = COMPARE_ROWS.filter(row => {
            if (row.section !== section) return false;
            if (!onlyDifferences) return true;
            const values = targetResorts.map(r => String(row.getCompareValue(r)));
            return new Set(values).size > 1;
          });

          if (sectionRows.length === 0) return null;

          return (
            <div key={section}>
              <div className="border-y border-[#EFECE4] bg-[#F4F1EA]/70 px-3 py-2 text-xs font-bold text-[#415466] sm:px-4">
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
                    className="grid border-b border-[#EFECE4] last:border-b-0"
                    style={{ gridTemplateColumns: gridTemplate }}
                  >
                    <div className="flex flex-col justify-center bg-[#FAF9F6]/60 px-2.5 py-3 text-[11px] font-bold text-[#415466] sm:px-4 sm:text-xs">
                      <span>{row.label}</span>
                      {row.helper && (
                        <span className="mt-0.5 text-[10px] font-normal text-[#7A8A99]">{row.helper}</span>
                      )}
                    </div>
                    {targetResorts.map(resort => {
                      const val = row.getCompareValue(resort);
                      const isWinner = bestNumeric !== null && val === bestNumeric;
                      return (
                        <div
                          key={`${row.id}-${resort.id}`}
                          className={`flex items-center justify-center border-l border-[#EFECE4] px-2 py-3 text-center text-xs sm:px-4 sm:text-sm ${
                            isWinner ? 'bg-[#EDF6F6]/70 text-[#0A5A61]' : 'text-[#0B253A]'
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
    <div className="animate-fade-in space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-[#415466] hover:bg-[#EFECE4] hover:text-[#0B253A]"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          리조트 탐색으로
        </button>

        <button
          type="button"
          onClick={onShare}
          disabled={isSharePending || resorts.length < 2}
          data-testid="share-comparison"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#0A6C74] px-4 text-xs font-bold text-white transition-colors hover:bg-[#085960] disabled:bg-slate-300 sm:text-sm"
        >
          <ShareIcon className="h-4 w-4" />
          <span>카톡·링크 공유</span>
        </button>
      </div>

      {/* Shared Read-only Notice Banner */}
      {isSharedReadOnly && (
        <section
          aria-label="공유받은 읽기 전용 노트 안내"
          className="rounded-2xl border border-[#0A6C74]/30 bg-[#EDF6F6] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4"
        >
          <div>
            <p className="text-xs font-bold text-[#0A6C74]">공유받은 읽기 전용 선택 노트</p>
            <p className="mt-1 text-sm text-[#0B253A]">
              상대가 고른 후보와 조건이 그대로 열렸어요. 후보를 바꾸려면 내 기기에 복제해서 수정하세요(원본은 바뀌지 않아요).
            </p>
          </div>
          <button
            type="button"
            onClick={onDuplicateSharedNote}
            className="mt-3 inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl bg-[#0B253A] px-4 text-xs font-bold text-white hover:bg-[#163A57] sm:mt-0 sm:w-auto sm:text-sm"
          >
            내 노트로 복제해 수정하기
          </button>
        </section>
      )}

      {/* Couple Context Summary Card (First thing partner reads) */}
      <section className="rounded-2xl border border-[#E5E2DA] bg-white p-5 sm:p-7">
        <p className="font-editorial-serif text-sm italic tracking-[0.06em] text-[#0A6C74]">
          Maldives Selection Note
        </p>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="font-brand-heading mt-1 text-xl text-[#0B253A] outline-none sm:text-3xl"
        >
          후보 {resorts.length}곳 선택 노트
        </h1>

        <div className="mt-4 rounded-xl border border-[#EFECE4] bg-[#FAF9F6] p-4 text-sm leading-6 text-[#0B253A]">
          <p className="font-bold">{coupleSummary.headline}</p>
          <p className="mt-1 text-[#2E4152]">{coupleSummary.diffLine}</p>
          <p className="mt-2 text-xs leading-5 text-[#607182]">{coupleSummary.caveatLine}</p>
        </div>

        {criteriaLabels.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {criteriaLabels.map(label => (
              <span
                key={label}
                className="rounded-full border border-[#0A6C74]/20 bg-[#EDF6F6] px-2.5 py-0.5 text-xs font-semibold text-[#0A5A61]"
              >
                {label}
              </span>
            ))}
          </div>
        )}

        {/* Priority-based Verdict Summary (RTINGS order: Verdict -> Key diffs -> Full table) */}
        {highlights.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {highlights.map(item => (
              <div key={item.id} className="rounded-xl border border-[#E5E2DA] bg-white p-3.5">
                <p className="text-[11px] font-bold text-[#0A6C74]">{item.label}</p>
                <p className="font-brand-heading mt-1 text-base text-[#0B253A]">{item.resortName}</p>
                <p className="mt-1 text-xs leading-5 text-[#5A6B7B]">{item.detail}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Controls: Mobile 2-up Switcher + Differences Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {resorts.length === 3 && (
          <div className="rounded-xl border border-[#E5E2DA] bg-white p-3 md:hidden">
            <p className="text-xs font-bold text-[#0B253A]">모바일 2곳 나란히 비교 · 3번째 후보 교체</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {resorts.map((resort, idx) => {
                const isShown = mobilePairIndices.includes(idx);
                return (
                  <button
                    key={resort.id}
                    type="button"
                    onClick={() => handleSelectThirdOnMobile(idx)}
                    aria-pressed={isShown}
                    className={`inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-bold transition-colors ${
                      isShown
                        ? 'border-[#0A6C74] bg-[#0A6C74] text-white'
                        : 'border-[#D8D3C8] bg-[#FAF9F6] text-[#415466]'
                    }`}
                  >
                    {isShown ? `표시 중 · ${resort.name}` : `교체해서 보기 · ${resort.name}`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <label className="inline-flex cursor-pointer items-center gap-2 self-end rounded-xl border border-[#E5E2DA] bg-white px-3.5 py-2 text-xs font-bold text-[#0B253A] sm:ml-auto">
          <input
            type="checkbox"
            checked={onlyDifferences}
            onChange={event => setOnlyDifferences(event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[#0A6C74]"
          />
          차이가 있는 항목만 보기
        </label>
      </div>

      {/* Mobile 2-up Table */}
      <div className="md:hidden">
        {renderTableForResorts(mobileResorts, true)}
      </div>

      {/* Desktop 2~3-up Table */}
      <div className="hidden md:block">
        {renderTableForResorts(resorts, false)}
      </div>

      {/* Direct Quote Handoff CTA */}
      <section className="rounded-2xl border border-[#0A6C74]/25 bg-[#EDF6F6] p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#0A6C74]">다음 단계 · 같은 조건으로 실제 총액 확인</p>
          <h2 className="font-brand-heading mt-1 text-lg text-[#0B253A]">
            이 후보 {resorts.length}곳으로 견적 요청문 바로 만들기
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#415466]">
            참고가는 비교용입니다. 후보 이름과 선택한 조건이 자동으로 채워진 요청문을 복사해 여행사 2~3곳에 동일하게 문의하세요.
          </p>
        </div>
        <a
          href={quoteHref}
          onClick={() => trackEvent('quote_cta_click', {
            cta_placement: 'compare_view',
            selected_count: resorts.length,
            resort_ids: resorts.map(r => r.id).join(','),
          })}
          className="mt-4 inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl bg-[#0B253A] px-5 text-sm font-bold text-white transition-colors hover:bg-[#163A57] sm:mt-0 sm:w-auto"
        >
          견적 요청문 만들기 →
        </a>
      </section>
    </div>
  );
};

export default CompareView;

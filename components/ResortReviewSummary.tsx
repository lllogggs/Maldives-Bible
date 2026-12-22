import React, { useEffect, useState } from 'react';
import type { ResortReviewPoint, ResortReviewSummary as ResortReviewSummaryData } from '../types';
import { getEvidenceMeta } from '../utils/resortInsights';

interface ResortReviewSummaryProps {
  resortId: number;
  resortName: string;
  summary?: ResortReviewSummaryData;
  variant: 'compact' | 'detail';
}

type ResortReviewDetailPayload = {
  resortId?: number;
  reviewSummary?: ResortReviewSummaryData;
};

const cleanPoints = (points: ResortReviewPoint[] | undefined) =>
  (Array.isArray(points) ? points : []).filter((point): point is ResortReviewPoint =>
    Boolean(point && typeof point.text === 'string' && point.text.trim())
  );

const formatDate = (value?: string) => {
  if (!value) return null;
  const normalizedValue = /^\d{8}$/.test(value)
    ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
    : value;
  const isoDate = normalizedValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = isoDate
    ? new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]), 12)
    : new Date(normalizedValue);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

const isSafeSourceUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

const ReviewSources: React.FC<{
  sources: ResortReviewSummaryData['sources'];
}> = ({ sources = [] }) => {
  if (sources.length === 0) return null;

  return (
    <details className="mt-4 border-t border-[#EFECE4] pt-3.5">
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold text-[#0A6C74] focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6C74]">
        실제 후기 원문 {sources.length}건 확인하기
      </summary>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {sources.map((source, index) => {
          const publishedAt = formatDate(source.publishedAt);
          return (
            <li
              key={`${source.url}-${index}`}
              className="min-w-0 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5"
            >
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="line-clamp-2 text-sm font-semibold leading-5 text-[#0B253A] underline decoration-[#CFC9BC] underline-offset-2 hover:text-[#0A6C74]"
              >
                {source.title}
              </a>
              {(source.blogName || publishedAt) && (
                <p className="mt-1 text-xs text-[#607182]">
                  {source.blogName}
                  {source.blogName && publishedAt && <span aria-hidden="true"> · </span>}
                  {publishedAt}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
};

const ResortReviewSummary: React.FC<ResortReviewSummaryProps> = ({
  resortId,
  resortName,
  summary,
  variant,
}) => {
  const [detailState, setDetailState] = useState({ resortId, summary });

  useEffect(() => {
    setDetailState({ resortId, summary });
    if (variant !== 'detail' || !summary || summary.sources?.length || !summary.sourceCount) return;

    const controller = new AbortController();
    const basePath = (import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '');
    const detailPath = `${basePath}/api/resort-reviews/${resortId}.json`;
    const detailUrl = detailPath.startsWith('/') ? detailPath : `/${detailPath}`;

    fetch(detailUrl, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) return null;
        return (await response.json()) as ResortReviewDetailPayload;
      })
      .then(payload => {
        if (!payload?.reviewSummary || payload.resortId !== resortId) return;
        setDetailState(current =>
          current.resortId === resortId ? { resortId, summary: { ...summary, ...payload.reviewSummary } } : current
        );
      })
      .catch(error => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        console.warn(`Failed to fetch review sources for resort ${resortId}`, error);
      });

    return () => controller.abort();
  }, [resortId, summary, variant]);

  const activeSummary =
    variant === 'detail' ? (detailState.resortId === resortId ? detailState.summary : summary) : summary;
  const evidence = getEvidenceMeta(activeSummary);

  const pros = cleanPoints(activeSummary?.pros);
  const cons = cleanPoints(activeSummary?.cons);
  const neutral = cleanPoints(activeSummary?.neutral);
  const hasReviewPoints = pros.length > 0 || cons.length > 0 || neutral.length > 0;

  if (variant === 'compact') {
    if (!hasReviewPoints) return null;
    const items = [
      ...(pros[0] ? [{ label: '호평', text: pros[0].text, cls: 'text-[#0A6C74]' }] : []),
      ...(cons[0] ? [{ label: '주의', text: cons[0].text, cls: 'text-[#9A5B13]' }] : []),
    ];
    return (
      <section className="mt-3 rounded-xl bg-[#FAF9F6] p-3 text-xs" aria-label={`${resortName} 실제 후기`}>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-bold text-[#0B253A]">실제 후기</span>
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${evidence.badgeClassName}`}>
            {evidence.shortLabel}
          </span>
        </div>
        <ul className="space-y-1">
          {items.map((item, idx) => (
            <li key={idx} className="line-clamp-2 text-[#415466]">
              <strong className={`mr-1 ${item.cls}`}>{item.label}</strong>
              {item.text}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const sources = (Array.isArray(activeSummary?.sources) ? activeSummary.sources : []).filter(
    source => source && typeof source.title === 'string' && source.title.trim() && isSafeSourceUrl(source.url)
  );
  const reviewedAt = formatDate(activeSummary?.reviewedAt);
  const detailSectionCount = [pros, cons, neutral].filter(points => points.length > 0).length;

  return (
    <section
      className="mb-7 rounded-2xl border border-[#E5E2DA] bg-white p-5 sm:p-6"
      aria-labelledby={`review-summary-title-${resortId}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-bold tracking-[0.08em] text-[#0A6C74]">실제 여행자 후기 근거</p>
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${evidence.badgeClassName}`}>
              {evidence.label}
            </span>
          </div>
          <h2
            id={`review-summary-title-${resortId}`}
            className="font-brand-heading mt-1.5 text-xl text-[#0B253A]"
          >
            {hasReviewPoints ? '실후기에서 반복된 포인트' : '실후기 수집 현황'}
          </h2>
        </div>
        {reviewedAt && (
          <p className="text-xs text-[#607182]">{reviewedAt} 기준</p>
        )}
      </div>

      <p className="mt-2 text-xs leading-5 text-[#5A6B7B]">{evidence.description}</p>

      {hasReviewPoints ? (
        <div className={`mt-4 grid gap-3 ${detailSectionCount > 1 ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
          {pros.length > 0 && (
            <div className="rounded-xl border border-[#0A6C74]/20 bg-[#EDF6F6]/45 p-4">
              <h3 className="text-sm font-bold text-[#0A5A61]">긍정적으로 언급된 점</h3>
              <ul className="mt-2.5 space-y-2 text-sm leading-6 text-[#2E4152]">
                {pros.map((point, index) => (
                  <li key={`pro-${index}`} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0A6C74]" />
                    <span>{point.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {cons.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <h3 className="text-sm font-bold text-amber-900">아쉬움 · 주의점으로 언급된 점</h3>
              <ul className="mt-2.5 space-y-2 text-sm leading-6 text-[#3F4A56]">
                {cons.map((point, index) => (
                  <li key={`con-${index}`} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                    <span>{point.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {neutral.length > 0 && (
            <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-4">
              <h3 className="text-sm font-bold text-[#0B253A]">참고 정보</h3>
              <ul className="mt-2.5 space-y-2 text-sm leading-6 text-[#415466]">
                {neutral.map((point, index) => (
                  <li key={`neutral-${index}`} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#607182]" />
                    <span>{point.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-[#EFECE4] bg-[#FAF9F6] p-4 text-sm leading-6 text-[#5A6B7B]">
          아직 요약할 만큼의 한국어 실후기가 충분히 쌓이지 않았습니다. 후기가 적다고 리조트 품질이 낮다는 뜻은 아니니,
          객실·이동·올인클루시브 포함 범위를 여행사 견적과 공식 홈페이지에서 직접 확인해 주세요.
        </div>
      )}

      {hasReviewPoints && cons.length === 0 && (
        <p className="mt-3 text-xs leading-5 text-[#607182]">
          수집된 후기에서 뚜렷한 단점이 집계되지 않았다고 단점이 없는 것은 아닙니다. 투숙 시즌과 객실 타입에 따라 체감이 달라질 수 있어요.
        </p>
      )}

      <ReviewSources sources={sources} />
    </section>
  );
};

export default ResortReviewSummary;

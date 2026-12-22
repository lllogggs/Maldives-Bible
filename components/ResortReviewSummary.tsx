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
  return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
};

const isSafeSourceUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

const ResortReviewSummary: React.FC<ResortReviewSummaryProps> = ({
  resortId,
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
      .then(async response => (response.ok ? ((await response.json()) as ResortReviewDetailPayload) : null))
      .then(payload => {
        if (!payload?.reviewSummary || payload.resortId !== resortId) return;
        setDetailState(current =>
          current.resortId === resortId ? { resortId, summary: { ...summary, ...payload.reviewSummary } } : current
        );
      })
      .catch(() => {});

    return () => controller.abort();
  }, [resortId, summary, variant]);

  const activeSummary =
    variant === 'detail' ? (detailState.resortId === resortId ? detailState.summary : summary) : summary;
  const evidence = getEvidenceMeta(activeSummary);

  const pros = cleanPoints(activeSummary?.pros);
  const cons = cleanPoints(activeSummary?.cons);
  const neutral = cleanPoints(activeSummary?.neutral);
  const hasReviewPoints = pros.length > 0 || cons.length > 0 || neutral.length > 0;

  if (variant === 'compact') return null;

  const sources = (Array.isArray(activeSummary?.sources) ? activeSummary.sources : []).filter(
    source => source && typeof source.title === 'string' && source.title.trim() && isSafeSourceUrl(source.url)
  );
  const reviewedAt = formatDate(activeSummary?.reviewedAt);
  const isSparseSummary = pros.length + cons.length <= 2;
  const inlineSources = isSparseSummary ? sources.slice(0, 2) : [];
  const collapsedSources = isSparseSummary ? sources.slice(2) : sources;
  const hasTwoColumns = pros.length > 0 && cons.length > 0;

  return (
    <section className="mb-8 border-t border-gray-200 pt-7" aria-labelledby={`review-summary-title-${resortId}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 id={`review-summary-title-${resortId}`} className="font-brand-heading text-lg text-gray-900">
            실제 여행자 후기
          </h2>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${evidence.badgeClassName}`}>
            {evidence.label}
          </span>
        </div>
        {reviewedAt && <span className="text-xs text-gray-400">{reviewedAt} 기준</span>}
      </div>

      {hasReviewPoints ? (
        <div className={`mt-4 grid gap-4 ${hasTwoColumns ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
          {pros.length > 0 && (
            <div className="rounded-xl bg-gray-50 p-4">
              <h3 className="text-sm font-bold text-gray-900">좋았던 점</h3>
              <ul className="mt-2.5 space-y-2 text-sm leading-6 text-gray-700">
                {pros.map((point, index) => (
                  <li key={`pro-${index}`} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
                    <span>{point.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {cons.length > 0 && (
            <div className="rounded-xl bg-gray-50 p-4">
              <h3 className="text-sm font-bold text-gray-900">아쉬웠던 점 · 참고</h3>
              <ul className="mt-2.5 space-y-2 text-sm leading-6 text-gray-700">
                {cons.map((point, index) => (
                  <li key={`con-${index}`} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{point.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {neutral.length > 0 && (
            <div className={`rounded-xl bg-gray-50 p-4 ${hasTwoColumns ? 'md:col-span-2' : ''}`}>
              <h3 className="text-sm font-bold text-gray-900">기타 참고</h3>
              <ul className="mt-2 space-y-1.5 text-sm leading-6 text-gray-600">
                {neutral.map((point, index) => (
                  <li key={`neutral-${index}`}>· {point.text}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-3 text-sm text-gray-500">
          아직 정리된 한국어 후기가 적습니다. 공식 홈페이지와 최근 블로그 후기를 함께 확인해 주세요.
        </p>
      )}

      {inlineSources.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold text-gray-500">참고한 블로그 후기 원문</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {inlineSources.map((source, index) => {
              const publishedAt = formatDate(source.publishedAt);
              return (
                <li key={`inline-${source.url}-${index}`} className="rounded-lg border border-gray-200 px-3.5 py-2.5 transition-colors hover:border-gray-900">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="line-clamp-1 text-sm font-semibold text-gray-900 hover:underline"
                  >
                    {source.title}
                  </a>
                  {(source.blogName || publishedAt) && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      {source.blogName}
                      {source.blogName && publishedAt ? ' · ' : ''}
                      {publishedAt}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {collapsedSources.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer text-xs font-semibold text-gray-600 underline underline-offset-4 hover:text-gray-900">
            {inlineSources.length > 0
              ? `후기 원문 ${collapsedSources.length}건 더 보기`
              : `참고한 후기 원문 ${collapsedSources.length}건 보기`}
          </summary>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {collapsedSources.map((source, index) => {
              const publishedAt = formatDate(source.publishedAt);
              return (
                <li key={`${source.url}-${index}`} className="rounded-lg border border-gray-200 px-3.5 py-2.5">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="line-clamp-1 text-sm font-semibold text-gray-900 hover:underline"
                  >
                    {source.title}
                  </a>
                  {(source.blogName || publishedAt) && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      {source.blogName}
                      {source.blogName && publishedAt ? ' · ' : ''}
                      {publishedAt}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      )}
    </section>
  );
};

export default ResortReviewSummary;

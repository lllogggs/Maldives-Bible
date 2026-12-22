import React from 'react';
import ResortCard from './ResortCard';
import type { PreferredConditions, Resort } from '../types';
import { countPreferredMatches } from '../utils/resortInsights';

export interface RelaxSuggestion {
  id: string;
  label: string;
  resultingCount: number;
  onApply: () => void;
}

interface ResortGridProps {
  resorts: Resort[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  compareList: number[];
  onToggleCompare: (resortId: number) => void;
  isImageEditMode: boolean;
  interestCountMap: Record<number, number>;
  onViewDetails: (resortId: number) => void;
  preferred: PreferredConditions;
  relaxSuggestions?: RelaxSuggestion[];
  onResetFilters?: () => void;
}

const ResortGrid: React.FC<ResortGridProps> = ({
  resorts,
  currentPage,
  totalPages,
  onPageChange,
  compareList,
  onToggleCompare,
  isImageEditMode,
  interestCountMap,
  onViewDetails,
  preferred,
  relaxSuggestions = [],
  onResetFilters,
}) => {
  const pageNumbers = totalPages === 0
    ? []
    : Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div>
      {resorts.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {resorts.map((resort, index) => (
            <ResortCard
              key={resort.id}
              resort={resort}
              compareList={compareList}
              onToggleCompare={onToggleCompare}
              isImageEditMode={isImageEditMode}
              interestCount={interestCountMap[resort.id] ?? 0}
              onViewDetails={onViewDetails}
              imagePriority={index < 3}
              preferredMatchCount={countPreferredMatches(resort, preferred)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-gray-50 px-6 py-12 text-center">
          <h3 className="font-brand-heading text-base text-gray-900">
            조건에 맞는 리조트가 없습니다
          </h3>
          <p className="mt-1.5 text-sm text-gray-500">
            아래 조건 중 하나를 해제하면 바로 결과를 볼 수 있어요.
          </p>

          {relaxSuggestions.length > 0 && (
            <div className="mx-auto mt-5 flex max-w-xl flex-wrap justify-center gap-2">
              {relaxSuggestions.map(suggestion => (
                <button
                  key={suggestion.id}
                  type="button"
                  onClick={suggestion.onApply}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 text-xs font-semibold text-gray-800 hover:border-gray-900"
                >
                  <span>{suggestion.label}</span>
                  <span className="tabular-nums text-gray-500">({suggestion.resultingCount})</span>
                </button>
              ))}
            </div>
          )}

          {onResetFilters && (
            <div className="mt-4">
              <button
                type="button"
                onClick={onResetFilters}
                className="text-xs font-semibold text-gray-600 underline underline-offset-4 hover:text-gray-900"
              >
                전체 필터 초기화
              </button>
            </div>
          )}
        </div>
      )}

      {!isImageEditMode && totalPages > 1 && (
        <nav className="mt-10 flex flex-col items-center gap-3" aria-label="Resort pagination">
          <div className="flex max-w-full flex-wrap items-center justify-center gap-1">
            {pageNumbers.map(page => (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors ${
                  page === currentPage
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
                aria-current={page === currentPage ? 'page' : undefined}
              >
                {page}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="inline-flex h-9 min-w-[68px] items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-800 hover:border-gray-900 disabled:text-gray-300"
              aria-label="이전 페이지"
            >
              이전
            </button>
            <span className="text-xs font-semibold tabular-nums text-gray-500">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="inline-flex h-9 min-w-[68px] items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-800 hover:border-gray-900 disabled:text-gray-300"
              aria-label="다음 페이지"
            >
              다음
            </button>
          </div>
        </nav>
      )}
    </div>
  );
};

export default ResortGrid;

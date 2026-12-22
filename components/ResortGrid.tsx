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
        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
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
        <div className="rounded-2xl border border-[#E5E2DA] bg-white px-6 py-12 text-center">
          <h3 className="font-brand-heading text-lg text-[#0B253A]">
            모든 필수 조건을 동시에 만족하는 리조트가 없어요
          </h3>
          <p className="mt-2 text-sm text-[#5A6B7B]">
            조건을 임의로 바꾸지 않았습니다. 아래에서 한 가지 조건만 완화해 후보를 확인해 보세요.
          </p>

          {relaxSuggestions.length > 0 && (
            <div className="mx-auto mt-5 flex max-w-xl flex-wrap justify-center gap-2">
              {relaxSuggestions.map(suggestion => (
                <button
                  key={suggestion.id}
                  type="button"
                  onClick={suggestion.onApply}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#0A6C74]/30 bg-[#EDF6F6] px-4 text-xs font-bold text-[#0A5A61] transition-colors hover:bg-[#0A6C74] hover:text-white"
                >
                  <span>{suggestion.label}</span>
                  <span className="tabular-nums opacity-85">({suggestion.resultingCount}곳)</span>
                </button>
              ))}
            </div>
          )}

          {onResetFilters && (
            <div className="mt-5">
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-5 text-sm font-bold text-[#0B253A] hover:border-[#0B253A]"
              >
                모든 조건 초기화하기
              </button>
            </div>
          )}
        </div>
      )}

      {!isImageEditMode && totalPages > 1 && (
        <nav
          className="mt-9 flex flex-col items-center gap-3"
          aria-label="Resort pagination"
        >
          <div className="flex max-w-full flex-wrap items-center justify-center gap-1">
            {pageNumbers.map(page => (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors ${
                  page === currentPage
                    ? 'bg-[#0B253A] text-white'
                    : 'text-[#415466] hover:bg-[#EFECE4] hover:text-[#0B253A]'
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
              className="inline-flex h-10 min-w-[76px] items-center justify-center rounded-xl border border-[#E5E2DA] bg-white px-3 text-sm font-semibold text-[#0B253A] hover:border-[#0B253A] disabled:bg-[#F4F1EA] disabled:text-slate-400"
              aria-label="이전 페이지"
            >
              이전
            </button>
            <span className="text-sm font-semibold tabular-nums text-[#607182]">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="inline-flex h-10 min-w-[76px] items-center justify-center rounded-xl border border-[#E5E2DA] bg-white px-3 text-sm font-semibold text-[#0B253A] hover:border-[#0B253A] disabled:bg-[#F4F1EA] disabled:text-slate-400"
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

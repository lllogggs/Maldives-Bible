import React from 'react';
import type { Resort } from '../types';
import { XIcon } from './icons/Icons';

interface CompareTrayProps {
  resorts: Resort[];
  onRemove: (resortId: number) => void;
  onClear: () => void;
  onCompare: () => void;
}

const CompareTray: React.FC<CompareTrayProps> = ({ resorts, onRemove, onClear, onCompare }) => {
  if (resorts.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 animate-fade-in border-t border-[#E5E2DA] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(11,37,58,0.08)] backdrop-blur-md">
      <div className="mx-auto max-w-[1320px] px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#0B253A] sm:text-sm">
                내 선택 노트 ({resorts.length}/3)
                <span className="ml-2 font-normal text-[#607182]">
                  {resorts.length < 2
                    ? '1곳 더 담으면 비교·공유할 수 있어요'
                    : '나란히 비교하고 카톡으로 공유할 수 있어요'}
                </span>
              </p>
            </div>

            <div className="flex min-w-0 items-center gap-2 overflow-x-auto pb-0.5">
              {resorts.map(resort => (
                <div
                  key={resort.id}
                  className="flex min-w-[112px] max-w-[190px] shrink-0 items-center gap-1 rounded-full border border-[#0A6C74]/25 bg-[#EDF6F6] py-1 pl-3 pr-1 text-xs"
                >
                  <span className="min-w-0 flex-1 truncate font-bold text-[#0B253A]">{resort.name}</span>
                  <button
                    type="button"
                    onClick={() => onRemove(resort.id)}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#415466] transition-colors hover:bg-white hover:text-[#0B253A]"
                    aria-label={`${resort.name} 후보에서 제거`}
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid w-full grid-cols-[auto_1fr] gap-2 sm:flex sm:w-auto sm:shrink-0 sm:items-center">
            <button
              type="button"
              onClick={onClear}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-3.5 text-xs font-bold text-[#415466] hover:border-[#0B253A] hover:text-[#0B253A] sm:text-sm"
            >
              비우기
            </button>
            <button
              type="button"
              onClick={onCompare}
              disabled={resorts.length < 2}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0A6C74] px-5 text-sm font-bold text-white transition-colors hover:bg-[#085960] disabled:cursor-not-allowed disabled:bg-[#D8D3C8] disabled:text-[#607182]"
            >
              {resorts.length < 2 ? '2곳부터 비교' : `후보 ${resorts.length}곳 비교·공유`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompareTray;

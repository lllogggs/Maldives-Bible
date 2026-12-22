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
  if (resorts.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2 overflow-x-auto pb-0.5">
            <span className="shrink-0 text-xs font-bold text-gray-900">
              비교함 ({resorts.length}/3)
            </span>
            {resorts.map(resort => (
              <div
                key={resort.id}
                className="flex max-w-[180px] shrink-0 items-center gap-1 rounded-full border border-gray-200 bg-gray-50 py-1 pl-3 pr-1 text-xs"
              >
                <span className="truncate font-semibold text-gray-900">{resort.name}</span>
                <button
                  type="button"
                  onClick={() => onRemove(resort.id)}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-900"
                  aria-label={`${resort.name} 비교에서 제거`}
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {resorts.length < 2 && (
              <span className="shrink-0 text-xs text-gray-400">1곳 더 담으면 비교할 수 있어요</span>
            )}
          </div>
        </div>

        <div className="grid w-full grid-cols-[auto_1fr] gap-2 sm:flex sm:w-auto sm:shrink-0 sm:items-center">
          <button
            type="button"
            onClick={onClear}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-600 hover:border-gray-400 hover:text-gray-900 sm:text-sm"
          >
            비우기
          </button>
          <button
            type="button"
            onClick={onCompare}
            disabled={resorts.length < 2}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-gray-900 px-5 text-sm font-bold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
          >
            {resorts.length < 2 ? '2곳부터 비교' : `${resorts.length}곳 비교하기`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompareTray;

import React from 'react';
import { EditIcon } from './icons/Icons';

interface HeaderProps {
  isImageEditMode: boolean;
  onToggleImageEditMode: () => void;
  isImageEditFeatureAvailable: boolean;
  onLogoClick: () => void;
  isHome: boolean;
  shortlistCount: number;
  onOpenShortlist: () => void;
}

const Header: React.FC<HeaderProps> = ({
  isImageEditMode,
  onToggleImageEditMode,
  isImageEditFeatureAvailable,
  onLogoClick,
  isHome,
  shortlistCount,
  onOpenShortlist,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 text-gray-900 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onLogoClick}
          disabled={isHome}
          aria-label={isHome ? '현재 홈' : '홈으로 이동'}
          aria-current={isHome ? 'page' : undefined}
          className="group flex min-w-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 disabled:cursor-default"
        >
          <img
            src="/android-chrome-192x192.png"
            alt=""
            className="h-8 w-8 shrink-0 rounded-lg border border-gray-200 object-cover sm:h-9 sm:w-9"
            width={72}
            height={72}
          />
          <span className="font-brand-heading truncate text-base text-gray-900 sm:text-lg">
            몰디브 바이블
          </span>
        </button>

        <div className="flex items-center gap-2">
          {shortlistCount > 0 && (
            <button
              type="button"
              onClick={onOpenShortlist}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gray-900 px-3.5 text-xs font-bold text-white transition-colors hover:bg-gray-800 sm:h-10 sm:px-4 sm:text-sm"
            >
              <span>비교함</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-[11px] tabular-nums">
                {shortlistCount}
              </span>
            </button>
          )}

          {isImageEditFeatureAvailable && (
            <button
              type="button"
              onClick={onToggleImageEditMode}
              aria-pressed={isImageEditMode}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                isImageEditMode
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
              }`}
            >
              <EditIcon />
              <span>{isImageEditMode ? '편집 ON' : '편집'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

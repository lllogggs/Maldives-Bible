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

const isPreviewHost = (): boolean => {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host !== 'maldivesbible.com' && host !== 'www.maldivesbible.com';
};

const Header: React.FC<HeaderProps> = ({
  isImageEditMode,
  onToggleImageEditMode,
  isImageEditFeatureAvailable,
  onLogoClick,
  isHome,
  shortlistCount,
  onOpenShortlist,
}) => {
  const showPreviewBadge = isPreviewHost();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E3DA] bg-[#FAF9F6]/92 text-[#0B253A] backdrop-blur-md">
      <div className="mx-auto max-w-[1320px] px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onLogoClick}
            disabled={isHome}
            aria-label={isHome ? '현재 홈' : '홈으로 이동'}
            aria-current={isHome ? 'page' : undefined}
            className="group flex min-w-0 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6C74] focus-visible:ring-offset-2 disabled:cursor-default"
          >
            <span className="block h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#E5E2DA] bg-white sm:h-10 sm:w-10">
              <img
                src="/android-chrome-192x192.png"
                alt=""
                className="h-full w-full object-cover"
                width={80}
                height={80}
              />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="font-brand-heading block truncate text-[15px] text-[#0B253A] group-hover:text-[#0A6C74] sm:text-[17px]">
                  몰디브 바이블
                </span>
                {showPreviewBadge && (
                  <span className="hidden rounded-full border border-[#0A6C74]/25 bg-[#EDF6F6] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#0A6C74] sm:inline-flex">
                    PREVIEW v2
                  </span>
                )}
              </span>
              <span className="hidden text-[11px] font-medium text-[#5A6B7B] sm:block">
                둘이 납득하고 고르는 몰디브 선택 노트
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            {shortlistCount > 0 && (
              <button
                type="button"
                onClick={onOpenShortlist}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#0A6C74]/25 bg-[#0A6C74] px-3.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#085960] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6C74] focus-visible:ring-offset-2 sm:min-h-10 sm:px-4 sm:text-sm"
              >
                <span>내 후보</span>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-[11px] font-extrabold tabular-nums">
                  {shortlistCount}
                </span>
              </button>
            )}

            {isImageEditFeatureAvailable && (
              <button
                type="button"
                onClick={onToggleImageEditMode}
                aria-pressed={isImageEditMode}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6C74] sm:text-sm ${
                  isImageEditMode
                    ? 'border-[#0A6C74] bg-[#EDF6F6] text-[#0A5A61]'
                    : 'border-[#E5E2DA] bg-white text-[#415466] hover:border-[#CFC9BC]'
                }`}
              >
                <EditIcon />
                <span className="hidden sm:inline">이미지 편집</span>
                <span className="font-bold">{isImageEditMode ? 'ON' : 'OFF'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

import React from 'react';
import { EditIcon } from './icons/Icons';
import NavBar from './NavBar';
import type { View } from '../seoPages';

interface HeaderProps {
  isImageEditMode: boolean;
  onToggleImageEditMode: () => void;
  isImageEditFeatureAvailable: boolean;
  onLogoClick: () => void;
  isHome: boolean;
  shortlistCount: number;
  hideShortlistBadge?: boolean;
  onOpenShortlist: () => void;
  currentPath: string;
  currentView: View;
  onViewChange?: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({
  isImageEditMode,
  onToggleImageEditMode,
  isImageEditFeatureAvailable,
  onLogoClick,
  isHome,
  shortlistCount,
  hideShortlistBadge = false,
  onOpenShortlist,
  currentPath,
  currentView,
  onViewChange,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/90 bg-white/95 text-gray-950 backdrop-blur">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-13 items-center justify-between gap-4 py-2 md:h-16 md:py-0">
          {/* Brand */}
          <button
            type="button"
            onClick={onLogoClick}
            disabled={isHome}
            aria-label={isHome ? '현재 홈' : '홈으로 이동'}
            aria-current={isHome ? 'page' : undefined}
            className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 disabled:cursor-default"
          >
            <img
              src="/android-chrome-192x192.png"
              alt=""
              className="h-7 w-7 shrink-0 rounded-lg border border-gray-200 object-cover md:h-8 md:w-8"
              width={64}
              height={64}
            />
            <span className="font-brand-heading text-[15px] tracking-[-0.03em] text-gray-950 md:text-[17px]">
              몰디브 바이블
            </span>
          </button>

          {/* Desktop Inline Nav */}
          <div className="hidden md:flex md:items-center md:gap-8">
            <NavBar
              currentPath={currentPath}
              currentView={currentView}
              onViewChange={onViewChange}
            />
          </div>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {shortlistCount > 0 && !hideShortlistBadge && (
              <button
                type="button"
                onClick={onOpenShortlist}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gray-950 px-3 text-xs font-bold text-white transition-colors hover:bg-gray-800 md:h-9 md:px-3.5"
              >
                <span>비교함</span>
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white/20 px-1 text-[11px] tabular-nums">
                  {shortlistCount}
                </span>
              </button>
            )}

            {isImageEditFeatureAvailable && (
              <button
                type="button"
                onClick={onToggleImageEditMode}
                aria-pressed={isImageEditMode}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  isImageEditMode
                    ? 'border-gray-950 bg-gray-950 text-white'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                <EditIcon />
                <span>{isImageEditMode ? 'ON' : '편집'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Compact Nav Row */}
        <div className="-mx-4 border-t border-gray-100 px-2 md:hidden">
          <NavBar
            currentPath={currentPath}
            currentView={currentView}
            onViewChange={onViewChange}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;

import React from 'react';
import { VIEW_PATH_MAP, type View } from '../seoPages';

interface NavBarProps {
  currentPath: string;
  currentView: View;
  onViewChange?: (view: View) => void;
}

const NAV_ITEMS: Array<{
  view: View;
  label: string;
  href: string;
}> = [
  {
    view: 'tips',
    label: '시작하기',
    href: VIEW_PATH_MAP.tips,
  },
  {
    view: 'resorts',
    label: '리조트 비교',
    href: VIEW_PATH_MAP.resorts,
  },
  {
    view: 'agencies',
    label: '견적 비교',
    href: VIEW_PATH_MAP.agencies,
  },
  {
    view: 'flights',
    label: '항공 가이드',
    href: VIEW_PATH_MAP.flights,
  },
];

const NavBar: React.FC<NavBarProps> = ({ currentPath, currentView, onViewChange }) => {
  const handleNavigation = (
    event: React.MouseEvent<HTMLAnchorElement>,
    view: View,
  ) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !onViewChange
    ) {
      return;
    }

    event.preventDefault();
    onViewChange(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      className="mb-6 border-b border-[#E5E2DA]"
      aria-label="몰디브 바이블 주요 메뉴"
    >
      <div className="grid grid-cols-4 gap-0 sm:flex sm:gap-8">
        {NAV_ITEMS.map((item) => {
          const isActive =
            currentPath === item.href ||
            (currentPath.length === 0 && currentView === item.view);
          const itemClassName = `relative flex min-h-11 w-full items-center justify-center whitespace-nowrap border-b-2 px-1 text-center text-[13px] font-semibold tracking-tight transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6C74] focus-visible:ring-offset-2 sm:min-h-12 sm:w-auto sm:shrink-0 sm:px-0 sm:text-[15px] ${
            isActive
              ? 'cursor-default border-[#0B253A] text-[#0B253A]'
              : 'border-transparent text-[#607182] hover:border-[#CFC9BC] hover:text-[#0B253A]'
          }`;

          if (isActive) {
            return (
              <span key={item.view} aria-current="page" className={itemClassName}>
                {item.label}
              </span>
            );
          }

          return (
            <a
              key={item.view}
              href={item.href}
              onClick={(event) => handleNavigation(event, item.view)}
              className={itemClassName}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
};

export default NavBar;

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
  { view: 'tips', label: '시작하기', href: VIEW_PATH_MAP.tips },
  { view: 'resorts', label: '리조트 비교', href: VIEW_PATH_MAP.resorts },
  { view: 'agencies', label: '견적 비교', href: VIEW_PATH_MAP.agencies },
  { view: 'flights', label: '항공 가이드', href: VIEW_PATH_MAP.flights },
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
    <nav className="mb-6 border-b border-gray-200" aria-label="몰디브 바이블 주요 메뉴">
      <div className="grid grid-cols-4 sm:flex sm:gap-8">
        {NAV_ITEMS.map((item) => {
          const isActive =
            currentPath === item.href ||
            (currentPath.length === 0 && currentView === item.view);
          const itemClassName = `flex min-h-11 items-center justify-center whitespace-nowrap border-b-2 px-1 text-[13px] font-semibold transition-colors sm:min-h-12 sm:px-0 sm:text-[15px] ${
            isActive
              ? 'cursor-default border-gray-900 text-gray-900'
              : 'border-transparent text-gray-500 hover:text-gray-900'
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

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
    <nav aria-label="몰디브 바이블 주요 메뉴" className="w-full md:w-auto">
      <div className="grid grid-cols-4 md:flex md:items-center md:gap-7">
        {NAV_ITEMS.map((item) => {
          const isActive =
            currentPath === item.href ||
            (currentPath.length === 0 && currentView === item.view);
          const itemClassName = `relative flex h-10 items-center justify-center whitespace-nowrap text-[13px] font-semibold tracking-tight transition-colors md:h-16 md:text-[14px] ${
            isActive
              ? 'cursor-default text-gray-950 after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:bg-gray-950 md:after:inset-x-0'
              : 'text-gray-500 hover:text-gray-950'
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

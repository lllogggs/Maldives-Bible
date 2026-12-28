import React, { useEffect, useRef, useState } from 'react';
import type { Resort } from '../types';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CheckCircleIcon,
} from './icons/Icons';
import {
  formatKrwApprox,
  formatUsd,
  getEstimatedTotalCouple,
  getEvidenceMeta,
  getProxiedImageUrl,
  getResortSlug,
  getTransferPathInfo,
} from '../utils/resortInsights';

interface ResortCardProps {
  resort: Resort;
  compareList: number[];
  onToggleCompare: (resortId: number) => void;
  isImageEditMode?: boolean;
  interestCount: number;
  onViewDetails: (resortId: number) => void;
  imagePriority?: boolean;
  preferredMatchCount?: number;
}

const ResortCard: React.FC<ResortCardProps> = ({
  resort,
  compareList,
  onToggleCompare,
  isImageEditMode = false,
  onViewDetails,
  imagePriority = false,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [proxiedImageUrls, setProxiedImageUrls] = useState<Set<string>>(new Set());
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(new Set());
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const didSwipeImageRef = useRef(false);

  const isShortlisted = compareList.includes(resort.id);
  const canShortlist = compareList.length < 3 || isShortlisted;
  const detailHref = `/resorts/${getResortSlug(resort)}/`;

  const actualImageUrls = Array.isArray(resort.imageUrls)
    ? resort.imageUrls.filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
    : [];
  const imageUrls = actualImageUrls.filter(url => !failedImageUrls.has(url));
  const imageCount = imageUrls.length;
  const hasDisplayImages = imageCount > 0;
  const safeImageIndex = hasDisplayImages ? Math.min(currentImageIndex, imageCount - 1) : 0;
  const currentImageUrl = hasDisplayImages ? imageUrls[safeImageIndex] : null;
  const currentImageSrc = currentImageUrl
    ? (proxiedImageUrls.has(currentImageUrl) ? (getProxiedImageUrl(currentImageUrl) ?? currentImageUrl) : currentImageUrl)
    : null;

  const evidence = getEvidenceMeta(resort.reviewSummary);
  const transfer = getTransferPathInfo(resort);
  const totalEstimate = getEstimatedTotalCouple(resort);
  const firstPro = resort.reviewSummary?.pros?.[0]?.text?.trim();

  useEffect(() => {
    if (hasDisplayImages) {
      setCurrentImageIndex(prev => Math.min(prev, imageCount - 1));
    } else {
      setCurrentImageIndex(0);
    }
  }, [hasDisplayImages, imageCount]);

  const handlePrevImage = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (imageUrls.length < 2) return;
    setCurrentImageIndex(prev => (prev - 1 + imageUrls.length) % imageUrls.length);
  };

  const handleNextImage = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (imageUrls.length < 2) return;
    setCurrentImageIndex(prev => (prev + 1) % imageUrls.length);
  };

  const handleDetailLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
    if (didSwipeImageRef.current) {
      didSwipeImageRef.current = false;
      e.preventDefault();
      return;
    }
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onViewDetails(resort.id);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    didSwipeImageRef.current = false;
    setTouchEnd(0);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50) { didSwipeImageRef.current = true; handleNextImage(e); }
    else if (distance < -50) { didSwipeImageRef.current = true; handlePrevImage(e); }
    setTouchStart(0);
    setTouchEnd(0);
  };

  const handleImageError = () => {
    if (!currentImageUrl) return;
    const proxied = getProxiedImageUrl(currentImageUrl);
    if (proxied && !proxiedImageUrls.has(currentImageUrl)) {
      setProxiedImageUrls(prev => {
        const next = new Set(prev);
        next.add(currentImageUrl);
        return next;
      });
      return;
    }
    setFailedImageUrls(prev => {
      const next = new Set(prev);
      next.add(currentImageUrl);
      return next;
    });
  };

  const specItems = [
    `${transfer.modeLabel} ${transfer.minutes}분`,
    `수중 ${resort.snorkelingQuality}`,
    resort.hasPrivatePool ? '개인풀' : null,
    resort.hasKidsClub ? '키즈클럽' : resort.hasFamilyRoom ? '패밀리룸' : null,
  ].filter(Boolean);

  const visibleDots = Math.min(imageUrls.length, 5);
  const activeDotIndex =
    imageUrls.length <= 5
      ? safeImageIndex
      : Math.min(4, Math.floor((safeImageIndex / Math.max(1, imageUrls.length - 1)) * 4));

  return (
    <article
      className="group/card relative flex h-full flex-col"
      data-resort-card={resort.id}
    >
      <a
        href={detailHref}
        onClick={handleDetailLinkClick}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => {
          didSwipeImageRef.current = false;
          setTouchStart(0);
          setTouchEnd(0);
        }}
        aria-label={`${resort.name} 상세 보기`}
        className="absolute inset-0 z-10 touch-pan-y rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
      >
        <span className="sr-only">{resort.name} 상세 보기</span>
      </a>

      {/* Stayfolio / Airbnb Borderless 4:3 Photo */}
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gray-100">
        {currentImageSrc ? (
          <img
            className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-[1.03]"
            src={currentImageSrc}
            alt={`${resort.name} 이미지 ${safeImageIndex + 1}`}
            loading={imagePriority ? 'eager' : 'lazy'}
            fetchPriority={imagePriority ? 'high' : 'auto'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={handleImageError}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-100 px-4 text-center text-sm font-semibold text-gray-400">
            {resort.name}
          </div>
        )}

        {/* Top-left subtle badge only for notable tag (like Stayfolio) */}
        {evidence.status === 'sufficient' && (
          <span className="pointer-events-none absolute left-3 top-3 rounded bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-[2px]">
            {evidence.shortLabel}
          </span>
        )}

        {/* Sleek Top-right Compare Toggle */}
        <div className="absolute right-2.5 top-2.5 z-20">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onToggleCompare(resort.id);
            }}
            disabled={!canShortlist}
            aria-pressed={isShortlisted}
            aria-label={isShortlisted ? `${resort.name} 비교에서 제거` : `${resort.name} 비교함에 담기`}
            className={`inline-flex h-8 touch-manipulation items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold backdrop-blur-md transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
              isShortlisted
                ? 'bg-gray-950 text-white shadow-sm'
                : 'bg-black/45 text-white hover:bg-black/65'
            }`}
          >
            {isShortlisted ? (
              <>
                <CheckCircleIcon className="h-3.5 w-3.5" />
                <span>담김</span>
              </>
            ) : (
              <span>+ 비교</span>
            )}
          </button>
        </div>

        {/* Subtle Carousel Arrows + Stayfolio Bottom Center Dots */}
        {imageUrls.length > 1 && !isImageEditMode && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              className="absolute left-2.5 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-900 shadow-sm transition-opacity hover:bg-white sm:inline-flex lg:opacity-0 lg:group-hover:opacity-100"
              aria-label={`${resort.name} 이전 이미지`}
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              className="absolute right-2.5 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-900 shadow-sm transition-opacity hover:bg-white sm:inline-flex lg:opacity-0 lg:group-hover:opacity-100"
              aria-label={`${resort.name} 다음 이미지`}
            >
              <ChevronRightIcon />
            </button>
            <div className="pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
              {Array.from({ length: visibleDots }).map((_, idx) => (
                <span
                  key={idx}
                  className={`rounded-full transition-all ${
                    idx === activeDotIndex ? 'h-1.5 w-1.5 bg-white shadow-sm' : 'h-1.5 w-1.5 bg-white/55'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Crisp Metadata Below Photo */}
      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-brand-heading line-clamp-1 text-[15px] text-gray-950 group-hover/card:underline sm:text-[16px]">
            {resort.name}
          </h3>
          <span className="shrink-0 text-xs font-semibold tabular-nums text-gray-800">
            ★ {resort.rating.toFixed(1)}
          </span>
        </div>

        <p className="mt-0.5 truncate text-xs text-gray-500">
          {specItems.join(' · ')}
        </p>

        {firstPro && (
          <p className="mt-1.5 line-clamp-1 text-xs text-gray-600">
            {firstPro}
          </p>
        )}

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-2 tabular-nums">
          <div>
            <span className="text-[15px] font-bold text-gray-950 sm:text-[16px]">{formatUsd(resort.price)}</span>
            <span className="ml-1.5 text-xs text-gray-500">{formatKrwApprox(resort.price)}</span>
          </div>
          <span className="text-[11px] font-medium text-gray-500">
            {totalEstimate.hasTransferCost ? `이동 포함 ${formatUsd(totalEstimate.totalCouple)}` : '4박 참고가'}
          </span>
        </div>
      </div>
    </article>
  );
};

export default ResortCard;

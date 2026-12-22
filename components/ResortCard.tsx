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
  getEvidenceMeta,
  getResortDecisionNotes,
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
  interestCount,
  onViewDetails,
  imagePriority = false,
  preferredMatchCount = 0,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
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

  const evidence = getEvidenceMeta(resort.reviewSummary);
  const transfer = getTransferPathInfo(resort);
  const notes = getResortDecisionNotes(resort);

  useEffect(() => {
    if (hasDisplayImages) {
      setCurrentImageIndex(prev => Math.min(prev, imageCount - 1));
    } else {
      setCurrentImageIndex(0);
    }
  }, [hasDisplayImages, imageCount]);

  const minSwipeDistance = 50;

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

    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    e.preventDefault();
    onViewDetails(resort.id);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    didSwipeImageRef.current = false;
    setTouchEnd(0);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) {
      didSwipeImageRef.current = true;
      handleNextImage(e);
    } else if (distance < -minSwipeDistance) {
      didSwipeImageRef.current = true;
      handlePrevImage(e);
    }
    setTouchStart(0);
    setTouchEnd(0);
  };

  const handleImageError = () => {
    if (!currentImageUrl) return;
    setFailedImageUrls(prev => {
      const next = new Set(prev);
      next.add(currentImageUrl);
      return next;
    });
  };

  const yearLabel = resort.renovationYear
    ? `${resort.openYear} 오픈 · ${resort.renovationYear} 리노베이션`
    : `${resort.openYear} 오픈`;

  return (
    <article
      className={`group/card relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
        isShortlisted
          ? 'border-[#0A6C74] ring-1 ring-[#0A6C74]/25'
          : 'border-[#E5E2DA] hover:border-[#CFC9BC] hover:shadow-md hover:shadow-[#0B253A]/5'
      }`}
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
        className="absolute inset-0 z-10 touch-pan-y rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#0A6C74]"
      >
        <span className="sr-only">{resort.name} 상세 보기</span>
      </a>

      {/* 16:10 Clean Photo Area */}
      <div className="group relative aspect-[16/10] w-full overflow-hidden bg-[#EFECE4]">
        {currentImageUrl ? (
          <img
            className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-[1.03]"
            src={currentImageUrl}
            alt={`${resort.name} 리조트 이미지 ${safeImageIndex + 1}`}
            loading={imagePriority ? 'eager' : 'lazy'}
            fetchPriority={imagePriority ? 'high' : 'auto'}
            decoding="async"
            onError={handleImageError}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EDF6F6] to-[#F4F1EA] px-4 text-center">
            <img src="/android-chrome-192x192.png" alt="" loading="lazy" className="h-10 w-10 rounded-xl opacity-85" />
            <span className="font-brand-heading mt-2 text-sm text-[#0B253A]">{resort.name}</span>
          </div>
        )}

        {/* Top-left subtle tags */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#0B253A]/78 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {transfer.modeLabel} {transfer.minutes}분
          </span>
          {preferredMatchCount > 0 && (
            <span className="rounded-full bg-[#0A6C74] px-2.5 py-1 text-[11px] font-semibold text-white">
              선호 {preferredMatchCount}개 일치
            </span>
          )}
        </div>

        {/* Top-right SINGLE shortlist action button */}
        <div className="absolute right-3 top-3 z-20">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onToggleCompare(resort.id);
            }}
            disabled={!canShortlist}
            aria-pressed={isShortlisted}
            aria-label={
              isShortlisted
                ? `${resort.name} 후보에서 빼기`
                : canShortlist
                  ? `${resort.name} 후보에 담기`
                  : '후보는 최대 3곳까지 담을 수 있어요'
            }
            className={`inline-flex min-h-10 touch-manipulation items-center gap-1.5 rounded-full px-3.5 text-xs font-bold shadow-sm backdrop-blur-sm transition-colors disabled:cursor-not-allowed disabled:bg-white/75 disabled:text-slate-400 ${
              isShortlisted
                ? 'bg-[#0A6C74] text-white hover:bg-[#085960]'
                : 'bg-white/95 text-[#0B253A] hover:bg-white'
            }`}
          >
            {isShortlisted && <CheckCircleIcon className="h-4 w-4" />}
            {isShortlisted ? '후보 담김' : '+ 후보에 담기'}
          </button>
        </div>

        {/* Carousel arrows */}
        {imageUrls.length > 1 && !isImageEditMode && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              className="absolute left-2.5 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#0B253A] shadow-sm transition-opacity hover:bg-white sm:inline-flex lg:opacity-0 lg:group-hover:opacity-100"
              aria-label={`${resort.name} 이전 이미지`}
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              className="absolute right-2.5 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#0B253A] shadow-sm transition-opacity hover:bg-white sm:inline-flex lg:opacity-0 lg:group-hover:opacity-100"
              aria-label={`${resort.name} 다음 이미지`}
            >
              <ChevronRightIcon />
            </button>
            <div className="pointer-events-none absolute bottom-2.5 right-3 rounded-full bg-[#0B253A]/70 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur-sm">
              {safeImageIndex + 1} / {imageUrls.length}
            </div>
          </>
        )}
      </div>

      {/* Consistent Vertical Scan Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {isImageEditMode && (
          <div className="mb-3 rounded-lg border border-[#0A6C74]/25 bg-[#EDF6F6] px-3 py-2 text-xs font-semibold text-[#0A5A61]">
            상세 페이지에서 삭제할 이미지를 선택할 수 있습니다.
          </div>
        )}

        {/* 1. Title + Brand + Evidence status */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-brand-heading text-[17px] leading-snug text-[#0B253A] group-hover/card:text-[#0A6C74]">
              {resort.name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-[#607182]">
              {resort.brand} · {yearLabel}
            </p>
          </div>
          <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${evidence.badgeClassName}`}>
            {evidence.shortLabel}
          </span>
        </div>

        {/* 2. Price Scope & Transfer Cost */}
        <div className="mt-3.5 flex items-baseline justify-between gap-2 border-y border-[#EFECE4] py-3">
          <div>
            <p className="text-[11px] font-semibold text-[#607182]">4박 2인 참고가 (AI · 리조트만)</p>
            <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-lg font-extrabold text-[#0B253A]">{formatUsd(resort.price)}</span>
              <span className="text-xs font-semibold text-[#0A6C74]">{formatKrwApprox(resort.price)}</span>
            </div>
          </div>
          <div className="text-right tabular-nums">
            <p className="text-[11px] text-[#607182]">이동비 별도 (2인)</p>
            <p className="mt-0.5 text-xs font-bold text-[#415466]">
              {transfer.costCouple > 0 ? `${formatUsd(transfer.costCouple)}` : '견적 확인'}
            </p>
          </div>
        </div>

        {/* 3. Transfer Path & Core Specs */}
        <div className="mt-3 space-y-1.5 text-xs text-[#415466]">
          <p className="font-semibold text-[#0B253A]">
            {transfer.routeLine}
            <span className="ml-1 font-normal text-[#7A8A99]">(대기 별도)</span>
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#5A6B7B]">
            <span>수중환경 <strong className="text-[#0B253A]">{resort.snorkelingQuality}/5</strong></span>
            <span>·</span>
            <span>평점 <strong className="text-[#0B253A]">{resort.rating.toFixed(1)}</strong></span>
            {resort.hasWaterVilla && (
              <>
                <span>·</span>
                <span>워터빌라</span>
              </>
            )}
            {resort.hasPrivatePool && (
              <>
                <span>·</span>
                <span>개인풀 보유</span>
              </>
            )}
          </p>
        </div>

        {/* 4. Evidence-backed Reason + Unverified Caution */}
        <div className="mt-3.5 space-y-1.5 rounded-xl bg-[#FAF9F6] p-3 text-xs leading-5">
          <p className="line-clamp-2 text-[#0B253A]">
            <span className="mr-1.5 font-bold text-[#0A6C74]">근거</span>
            {notes.reason}
          </p>
          <p className="line-clamp-2 text-[#5A6B7B]">
            <span className="mr-1.5 font-bold text-[#9A5B13]">확인</span>
            {notes.caution}
          </p>
        </div>

        {/* 5. Footer */}
        <div className="mt-auto flex items-center justify-between pt-3.5 text-xs">
          <span className="text-[#7A8A99]">
            관심 참고 {Math.max(0, interestCount ?? 0).toLocaleString()}
          </span>
          <span className="font-bold text-[#0B253A] group-hover/card:text-[#0A6C74]">
            상세·후기 보기 →
          </span>
        </div>
      </div>
    </article>
  );
};

export default ResortCard;

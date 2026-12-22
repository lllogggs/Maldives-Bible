import React, { useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import type { Resort } from '../types';
import {
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LinkIcon,
  CheckCircleIcon,
  XCircleIcon,
  GalleryIcon,
  XIcon,
  ShareIcon,
} from './icons/Icons';
import { TransportationType } from '../types';
import ResortReviewSummary from './ResortReviewSummary';
import ResortEditorReview from './ResortEditorReview';
import { trackEvent } from '../utils/analytics';
import {
  REFERENCE_EXCHANGE_RATE_KRW,
  formatKrwApprox,
  formatUsd,
  getEvidenceMeta,
  getResortDecisionNotes,
  getTransferPathInfo,
} from '../utils/resortInsights';

interface ResortDetailProps {
  resort: Resort;
  onBack: () => void;
  onShare: () => void;
  isSharePending: boolean;
  isShortlisted: boolean;
  shortlistCount: number;
  onToggleShortlist: (resortId: number) => void;
  onOpenCompare: () => void;
  isImageEditMode?: boolean;
  onDeleteImage?: (resortId: number, imageIndex: number, imageUrl: string) => void;
}

type ImageCredit = NonNullable<Resort['imageCredits']>[number];

type DisplayImage = {
  url: string;
  originalIndex: number;
};

const getImageCreditText = (credit: ImageCredit) => {
  const parts = [credit.creator, credit.license, credit.provider].filter(Boolean);
  return parts.length > 0 ? `이미지: ${parts.join(' · ')}` : '이미지 출처';
};

const SpecRow: React.FC<{ label: string; value: ReactNode; note?: string }> = ({ label, value, note }) => (
  <div className="flex items-start justify-between gap-4 border-b border-[#EFECE4] py-3 last:border-b-0">
    <dt className="text-xs font-semibold text-[#607182] sm:text-sm">{label}</dt>
    <dd className="text-right text-sm font-bold text-[#0B253A]">
      <div>{value}</div>
      {note && <p className="mt-0.5 text-[11px] font-normal text-[#7A8A99]">{note}</p>}
    </dd>
  </div>
);

const AmenityPill: React.FC<{ label: string; value: boolean }> = ({ label, value }) => (
  <div className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${
    value ? 'border-[#0A6C74]/20 bg-[#EDF6F6]/60 text-[#0B253A]' : 'border-[#EFECE4] bg-[#FAF9F6] text-[#8896A4]'
  }`}>
    {value ? (
      <CheckCircleIcon className="h-4 w-4 shrink-0 text-[#0A6C74]" />
    ) : (
      <XCircleIcon className="h-4 w-4 shrink-0 text-[#B7B2A8]" />
    )}
    <span className="font-semibold">{label}</span>
    <span className="ml-auto text-xs">{value ? '보유' : '미보유'}</span>
  </div>
);

const ResortDetail: React.FC<ResortDetailProps> = ({
  resort,
  onBack,
  onShare,
  isSharePending,
  isShortlisted,
  shortlistCount,
  onToggleShortlist,
  onOpenCompare,
  isImageEditMode = false,
  onDeleteImage,
}) => {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(new Set());
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const didSwipeImageRef = useRef(false);
  const galleryRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);
  const galleryTitleId = `resort-gallery-title-${resort.id}`;

  const minSwipeDistance = 50;

  const actualImages: DisplayImage[] = Array.isArray(resort.imageUrls)
    ? resort.imageUrls
        .map((url, originalIndex) => ({ url, originalIndex }))
        .filter((image): image is DisplayImage => typeof image.url === 'string' && image.url.trim().length > 0)
    : [];

  const displayedImages = actualImages.filter(image => !failedImageUrls.has(image.url));
  const hasDisplayImages = displayedImages.length > 0;
  const safeSelectedImageIndex = hasDisplayImages
    ? Math.min(selectedImageIndex, displayedImages.length - 1)
    : 0;
  const selectedImage = displayedImages[safeSelectedImageIndex];
  const imageCredits = Array.isArray(resort.imageCredits) ? resort.imageCredits : [];
  const primaryImageCredit = displayedImages[0] ? imageCredits[displayedImages[0].originalIndex] : undefined;

  const evidence = getEvidenceMeta(resort.reviewSummary);
  const transfer = getTransferPathInfo(resort);
  const notes = getResortDecisionNotes(resort);
  const canShortlist = shortlistCount < 3 || isShortlisted;
  const canDeleteImages = Boolean(isImageEditMode && onDeleteImage && actualImages.length > 0);
  const quoteHref = `/quote-comparison/?resorts=${encodeURIComponent(resort.name)}`;

  const markImageAsFailed = useCallback((url: string) => {
    setFailedImageUrls(prev => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  }, []);

  const openGallery = (index: number) => {
    if (!displayedImages[index]) return;
    previouslyFocusedElementRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelectedImageIndex(index);
    setIsGalleryOpen(true);
  };

  const handleGalleryOpen = (index: number) => {
    if (didSwipeImageRef.current) {
      didSwipeImageRef.current = false;
      return;
    }
    openGallery(index);
  };

  const closeGallery = useCallback(() => {
    setIsGalleryOpen(false);
    window.setTimeout(() => previouslyFocusedElementRef.current?.focus(), 0);
  }, []);

  const goToNext = useCallback((e?: React.MouseEvent | KeyboardEvent) => {
    e?.stopPropagation();
    if (displayedImages.length < 2) return;
    setSelectedImageIndex(prev => (prev + 1) % displayedImages.length);
  }, [displayedImages.length]);

  const goToPrev = useCallback((e?: React.MouseEvent | KeyboardEvent) => {
    e?.stopPropagation();
    if (displayedImages.length < 2) return;
    setSelectedImageIndex(prev => (prev - 1 + displayedImages.length) % displayedImages.length);
  }, [displayedImages.length]);

  const requestImageDelete = useCallback(
    (index: number) => (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      if (!canDeleteImages) return;
      const targetImage = displayedImages[index];
      if (!targetImage) return;
      if (!window.confirm(`${resort.name}의 이미지를 삭제할까요?`)) return;
      onDeleteImage?.(resort.id, targetImage.originalIndex, targetImage.url);
      if (displayedImages.length === 1) closeGallery();
    },
    [canDeleteImages, closeGallery, displayedImages, onDeleteImage, resort.id, resort.name],
  );

  useEffect(() => {
    setFailedImageUrls(new Set());
    setSelectedImageIndex(0);
    setIsGalleryOpen(false);
  }, [resort.id]);

  useEffect(() => {
    if (!isGalleryOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); closeGallery(); }
      else if (event.key === 'ArrowRight') goToNext(event);
      else if (event.key === 'ArrowLeft') goToPrev(event);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [closeGallery, goToNext, goToPrev, isGalleryOpen]);

  const onTouchStart = (e: React.TouchEvent) => {
    didSwipeImageRef.current = false;
    setTouchEnd(0);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX);
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) { didSwipeImageRef.current = true; goToNext(); }
    else if (distance < -minSwipeDistance) { didSwipeImageRef.current = true; goToPrev(); }
    setTouchStart(0);
    setTouchEnd(0);
  };

  const gridImages = displayedImages.slice(1, 5);

  return (
    <div className="animate-fade-in pb-24 sm:pb-28">
      {/* Top Action Row */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-[#415466] transition-colors hover:bg-[#EFECE4] hover:text-[#0B253A]"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          목록으로
        </button>
        <button
          type="button"
          onClick={onShare}
          disabled={isSharePending}
          data-testid={`share-resort-detail-${resort.id}`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#E5E2DA] bg-white px-3.5 text-xs font-bold text-[#0B253A] transition-colors hover:border-[#0A6C74] hover:text-[#0A6C74]"
        >
          <ShareIcon className="h-4 w-4" />
          링크 공유
        </button>
      </div>

      {/* Main Card */}
      <div className="overflow-hidden rounded-2xl border border-[#E5E2DA] bg-white">
        {/* Balanced Photo Area (never swallows entire mobile first fold) */}
        <div className="relative" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
          {hasDisplayImages ? (
            <>
              {/* Desktop Mosaic */}
              <div className={`hidden md:grid md:h-[390px] md:gap-1.5 ${
                displayedImages.length === 1 ? 'md:grid-cols-1' : displayedImages.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-4 md:grid-rows-2'
              }`}>
                <div className={`${displayedImages.length <= 2 ? 'col-span-1 row-span-1' : 'col-span-2 row-span-2'} group relative overflow-hidden`}>
                  <button
                    type="button"
                    onClick={() => handleGalleryOpen(0)}
                    className="h-full w-full"
                    aria-label={`${resort.name} 대표 사진 크게 보기`}
                  >
                    <img
                      src={displayedImages[0].url}
                      alt={resort.name}
                      decoding="async"
                      onError={() => markImageAsFailed(displayedImages[0].url)}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                  {canDeleteImages && (
                    <button type="button" onClick={requestImageDelete(0)} className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
                      삭제
                    </button>
                  )}
                </div>
                {gridImages.map((img, idx) => (
                  <div key={`${img.originalIndex}-${img.url}`} className="group relative overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleGalleryOpen(idx + 1)}
                      className="h-full w-full"
                      aria-label={`${resort.name} 사진 ${idx + 2} 크게 보기`}
                    >
                      <img
                        src={img.url}
                        alt={`${resort.name} 사진 ${idx + 2}`}
                        loading="lazy"
                        decoding="async"
                        onError={() => markImageAsFailed(img.url)}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                    {idx === gridImages.length - 1 && displayedImages.length > 5 && (
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0B253A]/55 text-white">
                        <GalleryIcon />
                        <span className="mt-1.5 text-xs font-bold">사진 모두 보기 ({displayedImages.length}장)</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Mobile Compact Photo */}
              <div className="relative h-56 w-full overflow-hidden sm:h-72 md:hidden">
                <button
                  type="button"
                  onClick={() => handleGalleryOpen(safeSelectedImageIndex)}
                  className="h-full w-full"
                  aria-label={`${resort.name} 사진 크게 보기`}
                >
                  <img
                    src={selectedImage.url}
                    alt={`${resort.name} 사진 ${safeSelectedImageIndex + 1}`}
                    decoding="async"
                    onError={() => markImageAsFailed(selectedImage.url)}
                    className="h-full w-full object-cover"
                  />
                </button>
                {displayedImages.length > 1 && (
                  <>
                    <button type="button" onClick={goToPrev} aria-label="이전 사진" className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/45 p-2 text-white">
                      <ChevronLeftIcon />
                    </button>
                    <button type="button" onClick={goToNext} aria-label="다음 사진" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/45 p-2 text-white">
                      <ChevronRightIcon />
                    </button>
                    <span className="pointer-events-none absolute bottom-2.5 right-3 rounded-full bg-[#0B253A]/75 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                      {safeSelectedImageIndex + 1} / {displayedImages.length}
                    </span>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-52 items-center justify-center bg-[#EDF6F6] text-center">
              <p className="font-brand-heading text-lg text-[#0B253A]">{resort.name}</p>
            </div>
          )}
        </div>

        {primaryImageCredit && (
          <div className="border-t border-[#EFECE4] bg-[#FAF9F6] px-4 py-1.5 text-[11px] text-[#607182] sm:px-6">
            {getImageCreditText(primaryImageCredit)}{' '}
            <a href={primaryImageCredit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
              출처
            </a>
          </div>
        )}

        <div className="p-5 sm:p-7">
          {/* Header Identity */}
          <div className="flex flex-col gap-3 border-b border-[#EFECE4] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#607182]">{resort.brand}</span>
                <span className="text-xs text-[#CFC9BC]">·</span>
                <span className="text-xs text-[#607182]">{resort.location}</span>
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${evidence.badgeClassName}`}>
                  {evidence.label}
                </span>
              </div>
              <h1 className="font-brand-heading mt-1.5 text-2xl text-[#0B253A] sm:text-3xl">
                {resort.name}
              </h1>
              <p className="mt-0.5 text-sm text-[#607182]">{resort.name_en}</p>
            </div>
            {resort.homepageUrl && (
              <a
                href={resort.homepageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1.5 text-xs font-bold text-[#0A6C74] underline underline-offset-4 hover:text-[#0B253A]"
              >
                공식 홈페이지 확인 <LinkIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {/* 1. Decision Card: Examine if / Verify before deciding */}
          <section className="my-6 grid gap-4 md:grid-cols-2" aria-labelledby={`resort-decision-${resort.id}`}>
            <h2 id={`resort-decision-${resort.id}`} className="sr-only">{resort.name} 핵심 판단 포인트</h2>
            <div className="rounded-2xl border border-[#0A6C74]/20 bg-[#EDF6F6]/55 p-4 sm:p-5">
              <h3 className="text-sm font-bold text-[#0A5A61]">이 조건이면 살펴볼 만해요</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-[#253849]">
                {notes.fitPoints.map((point, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0A6C74]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-5">
              <h3 className="text-sm font-bold text-amber-900">결정 전에 확인하세요</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-[#3C4652]">
                {notes.checkPoints.map((point, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 2. Price Scope Clarity Card */}
          <section className="mb-6 rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0B253A]">참고가 범위와 별도 비용</h2>
              <span className="text-[11px] text-[#607182]">
                원화 환산: 1 USD = {REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원 참고
              </span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E5E2DA] bg-white p-3.5">
                <p className="text-xs font-semibold text-[#607182]">4박 2인 리조트 참고가 (AI)</p>
                <p className="mt-1 text-xl font-extrabold tabular-nums text-[#0B253A]">
                  {formatUsd(resort.price)}
                </p>
                <p className="text-xs font-semibold text-[#0A6C74]">{formatKrwApprox(resort.price)}</p>
              </div>
              <div className="rounded-xl border border-[#E5E2DA] bg-white p-3.5">
                <p className="text-xs font-semibold text-[#607182]">공항 왕복 이동비 (별도)</p>
                <p className="mt-1 text-lg font-extrabold tabular-nums text-[#0B253A]">
                  {transfer.costPerPerson > 0 ? `1인 ${formatUsd(transfer.costPerPerson)}` : '견적 확인 필요'}
                </p>
                {transfer.costCouple > 0 && (
                  <p className="text-xs text-[#5A6B7B]">
                    2인 합계 {formatUsd(transfer.costCouple)} ({formatKrwApprox(transfer.costCouple)})
                  </p>
                )}
              </div>
              <div className="rounded-xl border border-[#E5E2DA] bg-white p-3.5">
                <p className="text-xs font-semibold text-[#607182]">참고가에 미포함</p>
                <p className="mt-1 text-sm font-bold text-[#0B253A]">국제선 항공권 · 객실 업그레이드</p>
                <p className="mt-0.5 text-xs text-[#5A6B7B]">시즌·개인풀 객실·세금에 따라 견적 상이</p>
              </div>
            </div>
          </section>

          {/* 3. Transfer Path Timeline */}
          <section className="mb-7 rounded-2xl border border-[#E5E2DA] bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0B253A]">말레 공항 → 리조트 이동 경로</h2>
              {resort.transportation !== TransportationType.Boat && (
                <a href="/flight-guide/" className="text-xs font-bold text-[#0A6C74] underline underline-offset-4">
                  도착 시간별 연결 가이드 →
                </a>
              )}
            </div>
            <div className="mt-3.5 flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-xs font-bold text-[#0B253A]">
                말레 공항 (MLE)
              </div>
              <div className="flex flex-1 items-center gap-2 px-1">
                <span className="h-px flex-1 bg-[#CFC9BC]" />
                <span className="rounded-full border border-[#0A6C74]/25 bg-[#EDF6F6] px-3 py-1 text-xs font-bold text-[#0A5A61]">
                  {transfer.modeLabel} · 약 {transfer.minutes}분
                </span>
                <span className="h-px flex-1 bg-[#CFC9BC]" />
              </div>
              <div className="rounded-xl border border-[#0A6C74]/30 bg-[#0B253A] px-3.5 py-2.5 text-xs font-bold text-white">
                {resort.name}
              </div>
            </div>
            <p className="mt-3 text-xs leading-5 text-[#5A6B7B]">
              {transfer.waitCaution} {transfer.flightConnectionNote}
            </p>
          </section>

          {/* 4. Review Summary & Editor Review */}
          <ResortReviewSummary resortId={resort.id} resortName={resort.name} summary={resort.reviewSummary} variant="detail" />
          <ResortEditorReview resortId={resort.id} review={resort.editorReview} />

          {/* 5. Structured Specs & Facilities */}
          <section className="mb-7 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
              <h2 className="font-brand-heading text-base text-[#0B253A]">기본 스펙</h2>
              <dl className="mt-2">
                <SpecRow label="수중환경 참고점수" value={`${resort.snorkelingQuality} / 5`} note="라군 색감은 사진·후기 별도 확인" />
                <SpecRow label="참고 평점" value={`${resort.rating.toFixed(1)} / 5.0`} />
                <SpecRow label="위치(환초)" value={resort.location} />
                <SpecRow label="오픈 / 리노베이션" value={`${resort.openYear}${resort.renovationYear ? ` / ${resort.renovationYear}` : ''}`} />
                <SpecRow label="레스토랑 / 바 / 수영장" value={`${resort.restaurants}곳 / ${resort.bars}곳 / ${resort.pools}곳`} note="올인클루시브 포함 레스토랑 범위는 견적 확인" />
                <SpecRow label="스파 브랜드" value={resort.spaBrand || '정보 없음'} />
              </dl>
            </div>

            <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
              <h2 className="font-brand-heading text-base text-[#0B253A]">보유 객실·시설 여부</h2>
              <p className="mt-1 text-xs text-[#607182]">리조트 전체 기준 보유 여부이며, 기본 참고가 객실 포함 여부와 다를 수 있어요.</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <AmenityPill label="워터빌라" value={resort.hasWaterVilla} />
                <AmenityPill label="비치빌라" value={resort.hasBeachVilla} />
                <AmenityPill label="개인풀" value={resort.hasPrivatePool} />
                <AmenityPill label="패밀리룸" value={resort.hasFamilyRoom} />
                <AmenityPill label="키즈클럽" value={resort.hasKidsClub} />
              </div>

              {resort.roomTypes.length > 0 && (
                <div className="mt-4 border-t border-[#EFECE4] pt-4">
                  <h3 className="text-xs font-bold text-[#607182]">등록된 객실 타입 ({resort.roomTypes.length})</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {resort.roomTypes.map(type => (
                      <span key={type} className="rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#415466]">
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Single Sticky Bottom Action Bar (non-overlapping) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E5E2DA] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(11,37,58,0.08)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-2.5 px-4 py-3 sm:px-6 lg:px-8">
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-bold text-[#0B253A]">{resort.name}</p>
            <p className="text-xs text-[#607182] tabular-nums">
              4박 참고가 {formatUsd(resort.price)} ({formatKrwApprox(resort.price)}) · 이동비 별도
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => onToggleShortlist(resort.id)}
              disabled={!canShortlist}
              className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:flex-none sm:px-5 ${
                isShortlisted
                  ? 'border border-[#0A6C74] bg-[#EDF6F6] text-[#0A5A61] hover:bg-[#DFEFEF]'
                  : 'bg-[#0A6C74] text-white hover:bg-[#085960]'
              }`}
            >
              {isShortlisted && <CheckCircleIcon className="h-4 w-4" />}
              {isShortlisted ? '후보 담김 (제거)' : '+ 후보에 담기'}
            </button>

            {shortlistCount >= 2 ? (
              <button
                type="button"
                onClick={onOpenCompare}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#0B253A] px-4 text-sm font-bold text-white transition-colors hover:bg-[#163A57] sm:flex-none sm:px-5"
              >
                후보 비교 ({shortlistCount})
              </button>
            ) : (
              <a
                href={quoteHref}
                onClick={() => trackEvent('quote_cta_click', {
                  cta_placement: 'resort_detail_sticky',
                  resort_id: resort.id,
                  resort_name: resort.name,
                })}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D8D3C8] bg-[#FAF9F6] px-4 text-sm font-bold text-[#0B253A] hover:border-[#0B253A]"
              >
                견적 준비
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      {isGalleryOpen && selectedImage && (
        <div
          ref={galleryRef}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B253A]/90 p-4"
          onClick={closeGallery}
          role="dialog"
          aria-modal="true"
          aria-labelledby={galleryTitleId}
          tabIndex={-1}
        >
          <h2 id={galleryTitleId} className="sr-only">{resort.name} 이미지 갤러리</h2>
          <button
            type="button"
            onClick={closeGallery}
            className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
            aria-label="갤러리 닫기"
          >
            <XIcon className="h-6 w-6" />
          </button>
          {displayedImages.length > 1 && (
            <>
              <button type="button" onClick={goToPrev} aria-label="이전 사진" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white hover:bg-black/60">
                <ChevronLeftIcon />
              </button>
              <button type="button" onClick={goToNext} aria-label="다음 사진" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white hover:bg-black/60">
                <ChevronRightIcon />
              </button>
            </>
          )}
          <img
            src={selectedImage.url}
            alt={`${resort.name} 사진 ${safeSelectedImageIndex + 1}`}
            onClick={e => e.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-lg object-contain"
          />
          <div className="pointer-events-none absolute bottom-5 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">
            {safeSelectedImageIndex + 1} / {displayedImages.length}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResortDetail;

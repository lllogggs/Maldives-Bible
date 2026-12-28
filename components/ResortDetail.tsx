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
  getEstimatedTotalCouple,
  getProxiedImageUrl,
  getTransferPathInfo,
} from '../utils/resortInsights';
import { getTransportationLabel } from './transportationLabels';

interface ResortDetailProps {
  resort: Resort;
  similarResorts?: Resort[];
  compareList?: number[];
  onBack: () => void;
  onShare: () => void;
  isSharePending: boolean;
  isShortlisted: boolean;
  shortlistCount: number;
  onToggleShortlist: (resortId: number) => void;
  onOpenCompare: () => void;
  onSelectSimilarResort?: (resortId: number) => void;
  isImageEditMode?: boolean;
  onDeleteImage?: (resortId: number, imageIndex: number, imageUrl: string) => void;
}

type ImageCredit = NonNullable<Resort['imageCredits']>[number];
type DisplayImage = { url: string; originalIndex: number };

const getImageCreditText = (credit: ImageCredit) => {
  const parts = [credit.creator, credit.license, credit.provider].filter(Boolean);
  return parts.length > 0 ? `이미지: ${parts.join(' · ')}` : '이미지 출처';
};

const SpecRow: React.FC<{ label: string; value: ReactNode; note?: string }> = ({ label, value, note }) => (
  <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-3 last:border-b-0">
    <dt className="text-xs font-medium text-gray-500 sm:text-sm">{label}</dt>
    <dd className="text-right text-sm font-semibold text-gray-900">
      <div>{value}</div>
      {note && <p className="mt-0.5 text-[11px] font-normal text-gray-400">{note}</p>}
    </dd>
  </div>
);

const AmenityPill: React.FC<{ label: string; value: boolean }> = ({ label, value }) => (
  <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
    value ? 'border-gray-200 bg-white text-gray-900' : 'border-gray-100 bg-gray-50 text-gray-400'
  }`}>
    {value ? (
      <CheckCircleIcon className="h-4 w-4 shrink-0 text-gray-900" />
    ) : (
      <XCircleIcon className="h-4 w-4 shrink-0 text-gray-300" />
    )}
    <span className="font-medium">{label}</span>
    <span className="ml-auto text-xs">{value ? '있음' : '없음'}</span>
  </div>
);

const SimilarThumb: React.FC<{ resort: Resort }> = ({ resort }) => {
  const [proxied, setProxied] = useState(false);
  const [failed, setFailed] = useState(false);
  const rawUrl = resort.imageUrls[0];
  if (!rawUrl || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-100 px-3 text-center text-xs font-semibold text-gray-400">
        {resort.name}
      </div>
    );
  }
  const src = proxied ? (getProxiedImageUrl(rawUrl) ?? rawUrl) : rawUrl;
  return (
    <img
      src={src}
      alt={resort.name}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (!proxied && getProxiedImageUrl(rawUrl)) {
          setProxied(true);
        } else {
          setFailed(true);
        }
      }}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
};

const ResortDetail: React.FC<ResortDetailProps> = ({
  resort,
  similarResorts = [],
  compareList = [],
  onBack,
  onShare,
  isSharePending,
  isShortlisted,
  shortlistCount,
  onToggleShortlist,
  onOpenCompare,
  onSelectSimilarResort,
  isImageEditMode = false,
  onDeleteImage,
}) => {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [proxiedImageUrls, setProxiedImageUrls] = useState<Set<string>>(new Set());
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(new Set());
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const didSwipeImageRef = useRef(false);
  const galleryRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);
  const galleryTitleId = `resort-gallery-title-${resort.id}`;

  const actualImages: DisplayImage[] = Array.isArray(resort.imageUrls)
    ? resort.imageUrls
        .map((url, originalIndex) => ({ url, originalIndex }))
        .filter((image): image is DisplayImage => typeof image.url === 'string' && image.url.trim().length > 0)
    : [];

  const displayedImages = actualImages.filter(image => !failedImageUrls.has(image.url));
  const hasDisplayImages = displayedImages.length > 0;
  const safeSelectedImageIndex = hasDisplayImages ? Math.min(selectedImageIndex, displayedImages.length - 1) : 0;
  const selectedImage = displayedImages[safeSelectedImageIndex];
  const imageCredits = Array.isArray(resort.imageCredits) ? resort.imageCredits : [];
  const primaryImageCredit = displayedImages[0] ? imageCredits[displayedImages[0].originalIndex] : undefined;

  const transfer = getTransferPathInfo(resort);
  const totalEstimate = getEstimatedTotalCouple(resort);
  const canShortlist = shortlistCount < 3 || isShortlisted;
  const canDeleteImages = Boolean(isImageEditMode && onDeleteImage && actualImages.length > 0);
  const quoteHref = `/quote-comparison/?resorts=${encodeURIComponent(resort.name)}`;

  const resolveImageSrc = useCallback(
    (rawUrl: string) => (proxiedImageUrls.has(rawUrl) ? (getProxiedImageUrl(rawUrl) ?? rawUrl) : rawUrl),
    [proxiedImageUrls],
  );

  const handleImageError = useCallback((url: string) => {
    const proxied = getProxiedImageUrl(url);
    if (proxied && !proxiedImageUrls.has(url)) {
      setProxiedImageUrls(prev => {
        if (prev.has(url)) return prev;
        const next = new Set(prev);
        next.add(url);
        return next;
      });
      return;
    }
    setFailedImageUrls(prev => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  }, [proxiedImageUrls]);

  const openGallery = (index: number) => {
    if (!displayedImages[index]) return;
    previouslyFocusedElementRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelectedImageIndex(index);
    setIsGalleryOpen(true);
  };

  const handleGalleryOpen = (index: number) => {
    if (didSwipeImageRef.current) { didSwipeImageRef.current = false; return; }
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
    setProxiedImageUrls(new Set());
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

  const onTouchStart = (e: React.TouchEvent) => { didSwipeImageRef.current = false; setTouchEnd(0); setTouchStart(e.targetTouches[0].clientX); };
  const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX);
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50) { didSwipeImageRef.current = true; goToNext(); }
    else if (distance < -50) { didSwipeImageRef.current = true; goToPrev(); }
    setTouchStart(0);
    setTouchEnd(0);
  };

  const gridImages = displayedImages.slice(1, 5);

  return (
    <div className="animate-fade-in pb-24 sm:pb-28">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          목록으로
        </button>
        <button
          type="button"
          onClick={onShare}
          disabled={isSharePending}
          data-testid={`share-resort-detail-${resort.id}`}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-gray-200 px-3.5 text-xs font-semibold text-gray-800 hover:border-gray-900"
        >
          <ShareIcon className="h-4 w-4" />
          공유
        </button>
      </div>

      {/* Photo Gallery */}
      <div className="relative overflow-hidden rounded-2xl bg-gray-100" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
        {hasDisplayImages ? (
          <>
            <div className={`hidden md:grid md:h-[420px] md:gap-1.5 ${
              displayedImages.length === 1 ? 'md:grid-cols-1' : displayedImages.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-4 md:grid-rows-2'
            }`}>
              <div className={`${displayedImages.length <= 2 ? 'col-span-1 row-span-1' : 'col-span-2 row-span-2'} group relative overflow-hidden`}>
                <button type="button" onClick={() => handleGalleryOpen(0)} className="h-full w-full" aria-label={`${resort.name} 대표 사진 크게 보기`}>
                  <img src={resolveImageSrc(displayedImages[0].url)} alt={resort.name} decoding="async" referrerPolicy="no-referrer" onError={() => handleImageError(displayedImages[0].url)} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
                </button>
                {canDeleteImages && (
                  <button type="button" onClick={requestImageDelete(0)} className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">삭제</button>
                )}
              </div>
              {gridImages.map((img, idx) => (
                <div key={`${img.originalIndex}-${img.url}`} className="group relative overflow-hidden">
                  <button type="button" onClick={() => handleGalleryOpen(idx + 1)} className="h-full w-full" aria-label={`${resort.name} 사진 ${idx + 2} 크게 보기`}>
                    <img src={resolveImageSrc(img.url)} alt={`${resort.name} 사진 ${idx + 2}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => handleImageError(img.url)} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
                  </button>
                  {idx === gridImages.length - 1 && displayedImages.length > 5 && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white">
                      <GalleryIcon />
                      <span className="mt-1 text-xs font-semibold">사진 {displayedImages.length}장 보기</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="relative h-60 w-full overflow-hidden sm:h-72 md:hidden">
              <button type="button" onClick={() => handleGalleryOpen(safeSelectedImageIndex)} className="h-full w-full" aria-label={`${resort.name} 사진 크게 보기`}>
                <img src={resolveImageSrc(selectedImage.url)} alt={`${resort.name} 사진 ${safeSelectedImageIndex + 1}`} decoding="async" referrerPolicy="no-referrer" onError={() => handleImageError(selectedImage.url)} className="h-full w-full object-cover" />
              </button>
              {displayedImages.length > 1 && (
                <>
                  <button type="button" onClick={goToPrev} aria-label="이전 사진" className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/45 p-2 text-white"><ChevronLeftIcon /></button>
                  <button type="button" onClick={goToNext} aria-label="다음 사진" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/45 p-2 text-white"><ChevronRightIcon /></button>
                  <span className="pointer-events-none absolute bottom-2.5 right-3 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-medium tabular-nums text-white">{safeSelectedImageIndex + 1}/{displayedImages.length}</span>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="flex h-52 items-center justify-center text-sm font-semibold text-gray-400">{resort.name}</div>
        )}
      </div>

      {primaryImageCredit && (
        <p className="mt-2 text-[11px] text-gray-400">
          {getImageCreditText(primaryImageCredit)}{' '}
          <a href={primaryImageCredit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">출처</a>
        </p>
      )}

      {/* Title & Key Numbers */}
      <div className="mt-6 flex flex-col gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500">
            {resort.brand} · {resort.location} · {resort.openYear}년 오픈{resort.renovationYear ? ` (${resort.renovationYear} 리노베이션)` : ''}
          </p>
          <h1 className="font-brand-heading mt-1 text-2xl text-gray-900 sm:text-3xl">{resort.name}</h1>
          <p className="mt-0.5 text-sm text-gray-500">{resort.name_en}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="tabular-nums sm:text-right">
            <p className="text-xs text-gray-500">
              {totalEstimate.hasTransferCost
                ? '4박 숙박 + 2인 왕복 이동 합산 (항공 별도)'
                : '4박 2인 참고가 (올인클루시브 · 이동비 별도)'}
            </p>
            <p className="text-2xl font-bold text-gray-900">
              {formatUsd(totalEstimate.totalCouple)}{' '}
              <span className="text-sm font-medium text-gray-500">
                {formatKrwApprox(totalEstimate.totalCouple)}
              </span>
            </p>
            {totalEstimate.hasTransferCost && (
              <p className="mt-0.5 text-xs text-gray-500">
                숙박 {formatUsd(totalEstimate.stayPrice)} + 2인 이동비 {formatUsd(totalEstimate.transferCouple)}
              </p>
            )}
          </div>
          {resort.homepageUrl && (
            <a
              href={resort.homepageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-gray-200 px-3.5 text-xs font-semibold text-gray-800 hover:border-gray-900"
            >
              공식 홈페이지 <LinkIcon className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Compact Cost & Transfer Summary Strip */}
      <section className="my-5 space-y-2">
        <div className="grid grid-cols-3 divide-x divide-gray-200 rounded-xl border border-gray-200 bg-white">
          <div className="px-2.5 py-3 sm:px-4 sm:py-3.5">
            <p className="text-[11px] font-medium text-gray-500 sm:text-xs">공항 이동</p>
            <p className="mt-0.5 text-sm font-bold text-gray-900 sm:text-base">
              {transfer.modeLabel} {transfer.minutes}분
            </p>
            <p className="mt-0.5 hidden text-xs text-gray-500 sm:block">대기·환승 별도</p>
          </div>

          <div className="px-2.5 py-3 sm:px-4 sm:py-3.5">
            <p className="text-[11px] font-medium text-gray-500 sm:text-xs">왕복 이동비</p>
            <p className="mt-0.5 text-sm font-bold tabular-nums text-gray-900 sm:text-base">
              {transfer.costPerPerson > 0 ? `1인 ${formatUsd(transfer.costPerPerson)}` : '견적 확인'}
            </p>
            <p className="mt-0.5 truncate text-[11px] tabular-nums text-gray-500 sm:text-xs">
              {transfer.costCouple > 0 ? `2인 ${formatUsd(transfer.costCouple)} · 별도` : '항공권·이동비 별도'}
            </p>
          </div>

          <div className="px-2.5 py-3 sm:px-4 sm:py-3.5">
            <p className="text-[11px] font-medium text-gray-500 sm:text-xs">수중 · 평점</p>
            <p className="mt-0.5 text-sm font-bold tabular-nums text-gray-900 sm:text-base">
              {resort.snorkelingQuality}/5 · ★{resort.rating.toFixed(1)}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-gray-500 sm:text-xs">
              {resort.hasKidsClub ? '키즈클럽 있음' : resort.hasPrivatePool ? '개인풀 객실 있음' : '참고 기준'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-0.5 text-xs text-gray-500">
          <span>
            {transfer.waitCaution} · 1 USD={REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원 참고
          </span>
          {resort.transportation !== TransportationType.Boat && (
            <a href="/flight-guide/" className="shrink-0 font-semibold text-sky-700 underline underline-offset-2 hover:text-sky-900">
              도착 시간별 연결 확인
            </a>
          )}
        </div>
      </section>

      {/* Editorial Review & Traveler Reviews */}
      <ResortEditorReview resortId={resort.id} review={resort.editorReview} />
      <ResortReviewSummary resortId={resort.id} resortName={resort.name} summary={resort.reviewSummary} variant="detail" />

      {/* Specs & Amenities */}
      <section className="grid gap-8 border-t border-gray-200 pt-7 md:grid-cols-2">
        <div>
          <h2 className="font-brand-heading text-lg text-gray-900">기본 정보</h2>
          <dl className="mt-2">
            <SpecRow label="위치" value={resort.location} />
            <SpecRow label="브랜드" value={resort.brand} />
            <SpecRow label="오픈 / 리노베이션" value={`${resort.openYear}${resort.renovationYear ? ` / ${resort.renovationYear}` : ''}`} />
            <SpecRow label="레스토랑 / 바 / 수영장" value={`${resort.restaurants}곳 / ${resort.bars}곳 / ${resort.pools}곳`} note="올인클루시브 포함 레스토랑 범위는 리조트별 상이" />
            <SpecRow label="스파 브랜드" value={resort.spaBrand || '정보 없음'} />
          </dl>
        </div>

        <div>
          <h2 className="font-brand-heading text-lg text-gray-900">객실 · 가족 편의시설</h2>
          <p className="mt-1 text-xs text-gray-500">리조트 전체 보유 여부이며, 객실별 포함 조건은 견적에서 확인하세요.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <AmenityPill label="워터빌라" value={resort.hasWaterVilla} />
            <AmenityPill label="비치빌라" value={resort.hasBeachVilla} />
            <AmenityPill label="개인풀" value={resort.hasPrivatePool} />
            <AmenityPill label="패밀리룸" value={resort.hasFamilyRoom} />
            <AmenityPill label="키즈클럽" value={resort.hasKidsClub} />
          </div>

          {resort.roomTypes.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-semibold text-gray-500">객실 타입 ({resort.roomTypes.length})</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {resort.roomTypes.map(type => (
                  <span key={type} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                    {type}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Similar Resorts for Immediate Comparison */}
      {similarResorts.length > 0 && onSelectSimilarResort && (
        <section className="mt-10 border-t border-gray-200 pt-7" aria-labelledby={`similar-resorts-${resort.id}`}>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id={`similar-resorts-${resort.id}`} className="font-brand-heading text-lg text-gray-900">
                비슷한 조건으로 함께 비교해 보세요
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                예산대와 이동수단이 유사한 리조트를 바로 비교함에 담을 수 있습니다.
              </p>
            </div>
          </div>

          <div className="-mx-4 mt-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
            {similarResorts.map(item => {
              const itemShortlisted = compareList.includes(item.id);
              const itemCanToggle = shortlistCount < 3 || itemShortlisted;
              const itemTotal = getEstimatedTotalCouple(item);
              return (
                <article
                  key={item.id}
                  className="group flex w-[76vw] max-w-[280px] shrink-0 snap-start flex-col sm:w-auto sm:max-w-none"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gray-100">
                    <button
                      type="button"
                      onClick={() => onSelectSimilarResort(item.id)}
                      className="h-full w-full"
                      aria-label={`${item.name} 상세 보기`}
                    >
                      <SimilarThumb resort={item} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleShortlist(item.id)}
                      disabled={!itemCanToggle}
                      aria-pressed={itemShortlisted}
                      className={`absolute right-2.5 top-2.5 inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold backdrop-blur-md transition-colors disabled:opacity-40 ${
                        itemShortlisted ? 'bg-gray-950 text-white' : 'bg-black/50 text-white hover:bg-black/70'
                      }`}
                    >
                      {itemShortlisted ? '✓ 담김' : '+ 비교'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectSimilarResort(item.id)}
                    className="mt-2.5 text-left"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="truncate text-sm font-bold text-gray-900 group-hover:underline">
                        {item.name}
                      </h3>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-gray-700">
                        ★ {item.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {getTransportationLabel(item.transportation)} {item.travelTime}분 · 수중 {item.snorkelingQuality}/5
                    </p>
                    <p className="mt-1 text-sm font-bold tabular-nums text-gray-900">
                      {formatUsd(itemTotal.totalCouple)}{' '}
                      <span className="text-xs font-normal text-gray-500">
                        {itemTotal.hasTransferCost
                          ? `(${formatKrwApprox(itemTotal.totalCouple)} · 이동 포함)`
                          : `(${formatKrwApprox(itemTotal.totalCouple)} · 4박)`}
                      </span>
                    </p>
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Single Clean Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-bold text-gray-900">{resort.name}</p>
            <p className="text-xs tabular-nums text-gray-500">
              {totalEstimate.hasTransferCost
                ? `2인 합산 ${formatUsd(totalEstimate.totalCouple)} (${formatKrwApprox(totalEstimate.totalCouple)}) · 항공권 별도`
                : `4박 ${formatUsd(resort.price)} (${formatKrwApprox(resort.price)}) · 이동비 별도`}
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => onToggleShortlist(resort.id)}
              disabled={!canShortlist}
              className={`inline-flex h-11 items-center justify-center gap-1 rounded-xl px-3 text-xs font-bold transition-colors disabled:bg-gray-200 disabled:text-gray-400 sm:px-4 sm:text-sm ${
                shortlistCount >= 2 ? 'shrink-0' : 'flex-1 sm:flex-none'
              } ${
                isShortlisted
                  ? 'border border-gray-900 bg-white text-gray-900 hover:bg-gray-50'
                  : 'bg-gray-900 text-white hover:bg-black'
              }`}
            >
              {isShortlisted && <CheckCircleIcon className="h-4 w-4 shrink-0" />}
              <span className="sm:hidden">{isShortlisted ? '담김' : '+ 비교'}</span>
              <span className="hidden sm:inline">{isShortlisted ? '비교함에서 빼기' : '+ 비교함 담기'}</span>
            </button>

            {shortlistCount >= 2 && (
              <button
                type="button"
                onClick={onOpenCompare}
                className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-sky-700 px-3 text-xs font-bold text-white hover:bg-sky-800 sm:flex-none sm:px-4 sm:text-sm"
              >
                비교하기 ({shortlistCount})
              </button>
            )}

            <a
              href={quoteHref}
              onClick={() => trackEvent('quote_cta_click', {
                cta_placement: 'resort_detail_sticky',
                resort_id: resort.id,
                resort_name: resort.name,
              })}
              className={`inline-flex h-11 items-center justify-center whitespace-nowrap rounded-xl border border-gray-300 bg-white px-3.5 text-xs font-bold text-gray-900 hover:border-gray-900 sm:px-4 sm:text-sm ${
                shortlistCount >= 2 ? 'flex-1 sm:flex-none' : 'shrink-0'
              }`}
            >
              견적 요청
            </a>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {isGalleryOpen && selectedImage && (
        <div
          ref={galleryRef}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={closeGallery}
          role="dialog"
          aria-modal="true"
          aria-labelledby={galleryTitleId}
          tabIndex={-1}
        >
          <h2 id={galleryTitleId} className="sr-only">{resort.name} 이미지 갤러리</h2>
          <button type="button" onClick={closeGallery} className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25" aria-label="갤러리 닫기">
            <XIcon className="h-6 w-6" />
          </button>
          {displayedImages.length > 1 && (
            <>
              <button type="button" onClick={goToPrev} aria-label="이전 사진" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"><ChevronLeftIcon /></button>
              <button type="button" onClick={goToNext} aria-label="다음 사진" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"><ChevronRightIcon /></button>
            </>
          )}
          <img src={resolveImageSrc(selectedImage.url)} alt={`${resort.name} 사진 ${safeSelectedImageIndex + 1}`} referrerPolicy="no-referrer" onClick={e => e.stopPropagation()} className="max-h-[85vh] max-w-full rounded-lg object-contain" />
          <span className="pointer-events-none absolute bottom-5 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">
            {safeSelectedImageIndex + 1} / {displayedImages.length}
          </span>
        </div>
      )}
    </div>
  );
};

export default ResortDetail;

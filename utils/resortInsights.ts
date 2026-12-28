import {
  TransportationType,
  type Filters,
  type PreferredConditions,
  type Resort,
} from '../types';
import { getTransportationLabel } from '../components/transportationLabels';

export const REFERENCE_EXCHANGE_RATE_KRW = 1400;

export const DEFAULT_PREFERRED_CONDITIONS: PreferredConditions = {
  lowFatigue: false,
  highSnorkeling: false,
  privatePool: false,
  waterVilla: false,
  richDining: false,
  familyFriendly: false,
};

export const getResortSlug = (resort: Pick<Resort, 'name' | 'name_en'>): string =>
  (resort.name_en || resort.name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .trim();

export const formatUsd = (amount: number): string => `$${Math.max(0, Math.round(amount)).toLocaleString()}`;

export const formatKrwApprox = (usd: number): string => {
  const krw = Math.max(0, usd) * REFERENCE_EXCHANGE_RATE_KRW;
  const manwon = Math.round(krw / 10000);
  if (manwon >= 10000) {
    const eok = Math.floor(manwon / 10000);
    const rest = manwon % 10000;
    return rest > 0 ? `약 ${eok}억 ${rest.toLocaleString()}만원` : `약 ${eok}억원`;
  }
  return `약 ${manwon.toLocaleString()}만원`;
};

export type EvidenceMeta = {
  status: 'sufficient' | 'limited' | 'insufficient';
  label: string;
  shortLabel: string;
  sourceCount: number;
  badgeClassName: string;
};

export const getEvidenceMeta = (reviewSummary?: Resort['reviewSummary']): EvidenceMeta => {
  const sourceCount = Math.max(0, Math.floor(Number(reviewSummary?.sourceCount ?? 0) || 0));
  const status = reviewSummary?.evidenceStatus ?? 'insufficient';

  if (status === 'sufficient' && sourceCount > 0) {
    return {
      status: 'sufficient',
      label: `실후기 ${sourceCount}건`,
      shortLabel: `후기 ${sourceCount}`,
      sourceCount,
      badgeClassName: 'bg-gray-100 text-gray-800',
    };
  }

  if (status === 'limited' && sourceCount > 0) {
    return {
      status: 'limited',
      label: `실후기 ${sourceCount}건`,
      shortLabel: `후기 ${sourceCount}`,
      sourceCount,
      badgeClassName: 'bg-gray-100 text-gray-600',
    };
  }

  return {
    status: 'insufficient',
    label: sourceCount > 0 ? `후기 ${sourceCount}건` : '후기 적음',
    shortLabel: '',
    sourceCount,
    badgeClassName: 'bg-gray-50 text-gray-500',
  };
};

export type TransferPathInfo = {
  modeLabel: string;
  minutes: number;
  routeLine: string;
  waitCaution: string;
  costPerPerson: number;
  costCouple: number;
  flightConnectionNote: string;
};

export const getTransferPathInfo = (resort: Resort): TransferPathInfo => {
  const modeLabel = getTransportationLabel(resort.transportation);
  const costPerPerson = Math.max(0, resort.travelCost || 0);
  const costCouple = costPerPerson * 2;

  if (resort.transportation === TransportationType.Boat) {
    return {
      modeLabel,
      minutes: resort.travelTime,
      routeLine: `말레 공항 → ${modeLabel} ${resort.travelTime}분`,
      waitCaution: '공항 수속·탑승 대기시간은 별도입니다.',
      costPerPerson,
      costCouple,
      flightConnectionNote: '야간 도착 항공편에서도 당일 이동 가능성이 높은 편입니다.',
    };
  }

  if (resort.transportation === TransportationType.Seaplane) {
    return {
      modeLabel,
      minutes: resort.travelTime,
      routeLine: `말레 공항 → ${modeLabel} ${resort.travelTime}분`,
      waitCaution: '라운지 대기 및 경유 기착 시간은 별도입니다.',
      costPerPerson,
      costCouple,
      flightConnectionNote: '주간 운항 전용이라 오후 늦은 도착 시 말레 1박이 필요할 수 있습니다.',
    };
  }

  return {
    modeLabel,
    minutes: resort.travelTime,
    routeLine: `말레 공항 → ${modeLabel} ${resort.travelTime}분`,
    waitCaution: '국내선 환승 대기 및 보트 연계 시간은 별도입니다.',
    costPerPerson,
    costCouple,
    flightConnectionNote: '말레 도착 및 귀국편 출발 시간 여유를 함께 확인하세요.',
  };
};

export const isFamilyFriendlyResort = (resort: Resort): boolean =>
  Boolean(resort.hasFamilyRoom || resort.hasKidsClub);

export const countPreferredMatches = (resort: Resort, preferred: PreferredConditions): number => {
  let score = 0;
  if (preferred.lowFatigue && resort.transportation === TransportationType.Boat && resort.travelTime <= 45) score += 1;
  if (preferred.highSnorkeling && resort.snorkelingQuality >= 4.5) score += 1;
  if (preferred.privatePool && resort.hasPrivatePool) score += 1;
  if (preferred.waterVilla && resort.hasWaterVilla) score += 1;
  if (preferred.richDining && resort.restaurants >= 4) score += 1;
  if (preferred.familyFriendly && isFamilyFriendlyResort(resort)) score += 1;
  return score;
};

export const getActivePreferredLabels = (preferred: PreferredConditions): string[] => {
  const labels: string[] = [];
  if (preferred.lowFatigue) labels.push('보트 45분 이내 선호');
  if (preferred.highSnorkeling) labels.push('수중환경 4.5+ 선호');
  if (preferred.waterVilla) labels.push('워터빌라 선호');
  if (preferred.privatePool) labels.push('개인풀 선호');
  if (preferred.richDining) labels.push('레스토랑 4곳+ 선호');
  if (preferred.familyFriendly) labels.push('가족·키즈클럽 선호');
  return labels;
};

export const buildCriteriaBadges = (filters: Filters, preferred: PreferredConditions): string[] => {
  const badges: string[] = [];
  if (filters.minPrice > 0 || filters.maxPrice < 50000) {
    const minText = filters.minPrice > 0 ? formatUsd(filters.minPrice) : '$0';
    const maxText = filters.maxPrice < 50000 ? formatUsd(filters.maxPrice) : '상한 없음';
    badges.push(`${minText}~${maxText}`);
  }
  if (filters.transportation.length > 0) {
    badges.push(filters.transportation.map(getTransportationLabel).join('·'));
  }
  if (filters.familyFriendly) {
    badges.push('패밀리룸·키즈클럽');
  }
  if (filters.roomTypes.length > 0) {
    badges.push(filters.roomTypes.map(item => (item === 'water' ? '워터빌라' : '비치빌라')).join('·'));
  }
  if (filters.hasPrivatePool) {
    badges.push('개인풀');
  }
  if ((filters.minSnorkeling ?? 0) > 0) {
    badges.push(`수중환경 ${filters.minSnorkeling}+`);
  }
  if (filters.minRestaurants > 0) {
    badges.push(`레스토랑 ${filters.minRestaurants}곳+`);
  }
  badges.push(...getActivePreferredLabels(preferred));
  return badges;
};

export type ComparisonPriorityHighlight = {
  id: string;
  label: string;
  resortName: string;
  detail: string;
};

const TRANSFER_FATIGUE_RANK: Record<TransportationType, number> = {
  [TransportationType.Boat]: 0,
  [TransportationType.Seaplane]: 1,
  [TransportationType.Domestic]: 2,
};

export const getProxiedImageUrl = (rawUrl: string): string | null => {
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) return null;
  if (typeof window !== 'undefined' && (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')) {
    return null;
  }
  return `/api/proxy-image?url=${encodeURIComponent(rawUrl)}`;
};

export interface EstimatedTotalCouple {
  stayPrice: number;
  transferCouple: number;
  totalCouple: number;
  hasTransferCost: boolean;
}

export const getEstimatedTotalCouple = (resort: Resort): EstimatedTotalCouple => {
  const stayPrice = Math.max(0, resort.price || 0);
  const transferCouple = resort.travelCost > 0 ? resort.travelCost * 2 : 0;
  return {
    stayPrice,
    transferCouple,
    totalCouple: stayPrice + transferCouple,
    hasTransferCost: transferCouple > 0,
  };
};

export const findSimilarResorts = (target: Resort, pool: Resort[], limit = 3): Resort[] => {
  const targetTotal = getEstimatedTotalCouple(target).totalCouple;
  const targetFamily = isFamilyFriendlyResort(target);

  return pool
    .filter(candidate => candidate.id !== target.id && candidate.imageUrls.length > 0)
    .map(candidate => {
      const candidateTotal = getEstimatedTotalCouple(candidate).totalCouple;
      const priceGapRatio = targetTotal > 0 ? Math.abs(candidateTotal - targetTotal) / targetTotal : 1;
      let score = 0;
      if (candidate.transportation === target.transportation) score += 32;
      if (priceGapRatio <= 0.15) score += 28;
      else if (priceGapRatio <= 0.28) score += 18;
      else if (priceGapRatio <= 0.45) score += 8;
      if (Math.abs(candidate.snorkelingQuality - target.snorkelingQuality) <= 0.5) score += 14;
      if (isFamilyFriendlyResort(candidate) === targetFamily) score += 10;
      if (candidate.hasPrivatePool === target.hasPrivatePool) score += 6;
      score += Math.min(10, (candidate.reviewSummary?.sourceCount ?? 0));
      return { candidate, score, priceGapRatio };
    })
    .sort((a, b) => b.score - a.score || a.priceGapRatio - b.priceGapRatio || b.candidate.rating - a.candidate.rating)
    .slice(0, limit)
    .map(item => item.candidate);
};

export const buildComparisonHighlights = (resorts: Resort[]): ComparisonPriorityHighlight[] => {
  if (resorts.length < 2) return [];
  const highlights: ComparisonPriorityHighlight[] = [];

  const sortedByTravel = [...resorts].sort((a, b) => {
    if (a.travelTime !== b.travelTime) return a.travelTime - b.travelTime;
    const rankDiff = (TRANSFER_FATIGUE_RANK[a.transportation] ?? 9) - (TRANSFER_FATIGUE_RANK[b.transportation] ?? 9);
    if (rankDiff !== 0) return rankDiff;
    return a.travelCost - b.travelCost;
  });
  const bestTravel = sortedByTravel[0];
  const worstTravel = sortedByTravel[sortedByTravel.length - 1];
  const hasTravelDifference =
    bestTravel.travelTime !== worstTravel.travelTime ||
    bestTravel.transportation !== worstTravel.transportation ||
    bestTravel.travelCost !== worstTravel.travelCost;

  if (hasTravelDifference) {
    const timeDiff = worstTravel.travelTime - bestTravel.travelTime;
    const extraNote =
      timeDiff > 0
        ? `최대 ${timeDiff}분 단축`
        : bestTravel.travelCost < worstTravel.travelCost
          ? `이동비 1인 ${formatUsd(bestTravel.travelCost)}`
          : '대기 부담 적음';
    highlights.push({
      id: 'travel',
      label: '이동 부담 최소',
      resortName: bestTravel.name,
      detail: `${getTransportationLabel(bestTravel.transportation)} ${bestTravel.travelTime}분 · ${extraNote}`,
    });
  }

  const sortedBySnorkel = [...resorts].sort(
    (a, b) => b.snorkelingQuality - a.snorkelingQuality || b.rating - a.rating,
  );
  if (sortedBySnorkel[0].snorkelingQuality !== sortedBySnorkel[sortedBySnorkel.length - 1].snorkelingQuality) {
    const best = sortedBySnorkel[0];
    highlights.push({
      id: 'snorkeling',
      label: '수중환경 우세',
      resortName: best.name,
      detail: `수중환경 ${best.snorkelingQuality}/5`,
    });
  }

  const allHaveTransfer = resorts.every(r => r.travelCost > 0);
  const getCostMetric = (r: Resort) => (allHaveTransfer ? getEstimatedTotalCouple(r).totalCouple : r.price);
  const sortedByTotal = [...resorts].sort((a, b) => {
    const diff = getCostMetric(a) - getCostMetric(b);
    if (diff !== 0) return diff;
    return (TRANSFER_FATIGUE_RANK[a.transportation] ?? 9) - (TRANSFER_FATIGUE_RANK[b.transportation] ?? 9);
  });
  const lowestCost = getCostMetric(sortedByTotal[0]);
  const highestCost = getCostMetric(sortedByTotal[sortedByTotal.length - 1]);

  if (lowestCost !== highestCost) {
    const tiedLowest = sortedByTotal.filter(r => getCostMetric(r) === lowestCost);
    const label = allHaveTransfer ? '2인 합산 최저가' : '가장 낮은 참고가';
    const resortName =
      tiedLowest.length > 1
        ? tiedLowest.map(r => r.name).join(' · ')
        : tiedLowest[0].name;
    highlights.push({
      id: 'price',
      label: tiedLowest.length > 1 ? `${label} (공동)` : label,
      resortName,
      detail: `${formatUsd(lowestCost)} (${formatKrwApprox(lowestCost)} · 차이 ${formatUsd(highestCost - lowestCost)})`,
    });
  }

  return highlights;
};

export const buildShareSummary = (
  resorts: Resort[],
  criteriaLabels: string[],
): string => {
  const highlights = buildComparisonHighlights(resorts);
  const prefix = criteriaLabels.length > 0 ? `${criteriaLabels.slice(0, 3).join(' · ')} 조건으로 추린 ${resorts.length}곳입니다. ` : '';
  if (highlights.length >= 2) {
    return `${prefix}${highlights[0].label}은 ${highlights[0].resortName}, ${highlights[1].label}는 ${highlights[1].resortName}입니다.`;
  }
  if (highlights.length === 1) {
    return `${prefix}${highlights[0].label}은 ${highlights[0].resortName}입니다.`;
  }
  return `${prefix}가격, 이동시간, 객실 구성과 후기를 나란히 비교해 보세요.`;
};

export const serializeCriteriaToParam = (criteriaLabels: string[]): string =>
  criteriaLabels
    .map(label => label.trim())
    .filter(Boolean)
    .slice(0, 5)
    .join('|');

export const parseCriteriaFromParam = (raw: string | null): string[] => {
  if (!raw) return [];
  return raw
    .split('|')
    .map(item => item.trim().slice(0, 48))
    .filter(Boolean)
    .slice(0, 5);
};

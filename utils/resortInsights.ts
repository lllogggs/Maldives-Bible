import {
  TransportationType,
  type Filters,
  type PreferredConditions,
  type Resort,
  type SelectionContext,
} from '../types';
import { getTransportationLabel } from '../components/transportationLabels';

export const REFERENCE_EXCHANGE_RATE_KRW = 1400;

export const DEFAULT_PREFERRED_CONDITIONS: PreferredConditions = {
  lowFatigue: false,
  highSnorkeling: false,
  privatePool: false,
  waterVilla: false,
  richDining: false,
};

export const DEFAULT_SELECTION_CONTEXT: SelectionContext = {
  budgetTier: 'any',
  transferPref: 'any',
  experiencePriority: 'any',
  preferred: DEFAULT_PREFERRED_CONDITIONS,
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
  description: string;
  badgeClassName: string;
};

export const getEvidenceMeta = (reviewSummary?: Resort['reviewSummary']): EvidenceMeta => {
  const sourceCount = Math.max(0, Math.floor(Number(reviewSummary?.sourceCount ?? 0) || 0));
  const status = reviewSummary?.evidenceStatus ?? 'insufficient';

  if (status === 'sufficient' && sourceCount > 0) {
    return {
      status: 'sufficient',
      label: `실후기 충분 (${sourceCount}건)`,
      shortLabel: `실후기 ${sourceCount}건`,
      sourceCount,
      description: '복수의 독립된 여행자 후기에서 반복 확인된 내용이 정리되어 있어요.',
      badgeClassName: 'border-[#0A6C74]/20 bg-[#EDF6F6] text-[#0A5A61]',
    };
  }

  if (status === 'limited' && sourceCount > 0) {
    return {
      status: 'limited',
      label: `실후기 제한적 (${sourceCount}건)`,
      shortLabel: `후기 ${sourceCount}건(제한적)`,
      sourceCount,
      description: '일부 실제 후기를 참고해 정리했어요. 객실·시즌별 체감 차이가 있을 수 있어요.',
      badgeClassName: 'border-amber-200 bg-amber-50 text-amber-800',
    };
  }

  return {
    status: 'insufficient',
    label: sourceCount > 0 ? `후기 자료 적음 (${sourceCount}건)` : '후기 자료 적음',
    shortLabel: '후기 자료 적음',
    sourceCount,
    description: '수집된 한국어 실후기가 아직 적어요. 자료 부족이 품질 저하를 뜻하지는 않으니 공식 정보와 견적 조건을 함께 확인하세요.',
    badgeClassName: 'border-slate-200 bg-slate-100 text-slate-600',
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
      routeLine: `말레 공항 → ${modeLabel} 약 ${resort.travelTime}분 → 리조트`,
      waitCaution: '표시 시간은 순수 이동 기준이며 공항 수속·탑승 대기는 별도예요.',
      costPerPerson,
      costCouple,
      flightConnectionNote: '보트 이동은 야간 도착 항공편에서도 당일 연결 가능성이 상대적으로 높아요. 다만 정확한 막편 시간은 견적 시 확인이 필요해요.',
    };
  }

  if (resort.transportation === TransportationType.Seaplane) {
    return {
      modeLabel,
      minutes: resort.travelTime,
      routeLine: `말레 공항 → ${modeLabel} 약 ${resort.travelTime}분 → 리조트`,
      waitCaution: '수상비행기 라운지 대기 및 경유 기착 시간은 표시된 이동시간에 포함되지 않아요.',
      costPerPerson,
      costCouple,
      flightConnectionNote: '수상비행기는 주간에만 운항해 오후 늦게나 밤에 도착하면 말레 1박이 필요할 수 있어요.',
    };
  }

  return {
    modeLabel,
    minutes: resort.travelTime,
    routeLine: `말레 공항 → ${modeLabel} 환승 약 ${resort.travelTime}분 → 리조트`,
    waitCaution: '국내선 환승 대기와 보트 연계 시간은 표시 시간에 포함되지 않을 수 있어요.',
    costPerPerson,
    costCouple,
    flightConnectionNote: '국내선 + 보트 연계 일정은 말레 도착 시각과 귀국편 출발 시각 여유를 함께 확인해야 해요.',
  };
};

export type ResortDecisionNotes = {
  reason: string;
  caution: string;
  fitPoints: string[];
  checkPoints: string[];
};

export const getResortDecisionNotes = (resort: Resort): ResortDecisionNotes => {
  const evidence = getEvidenceMeta(resort.reviewSummary);
  const pros = resort.reviewSummary?.pros?.map(item => item.text.trim()).filter(Boolean) ?? [];
  const cons = resort.reviewSummary?.cons?.map(item => item.text.trim()).filter(Boolean) ?? [];
  const fitPoints: string[] = [];
  const checkPoints: string[] = [];

  if (resort.transportation === TransportationType.Boat && resort.travelTime <= 45) {
    fitPoints.push(`말레 공항에서 보트 약 ${resort.travelTime}분으로 도착 첫날 이동 부담이 적은 편이에요.`);
  } else if (resort.transportation === TransportationType.Seaplane) {
    fitPoints.push(`수상비행기(약 ${resort.travelTime}분) 이동으로 몰디브 상공 풍경을 함께 경험할 수 있어요.`);
  } else {
    fitPoints.push(`${getTransportationLabel(resort.transportation)} 이동으로 먼 환초 권역의 리조트 후보를 볼 때 살펴볼 만해요.`);
  }

  if (resort.snorkelingQuality >= 4.5) {
    fitPoints.push(`수중환경 참고점수가 ${resort.snorkelingQuality}/5로 스노클링을 중요하게 보는 커플이 살펴볼 만해요.`);
  }

  if (resort.hasWaterVilla && resort.hasPrivatePool) {
    fitPoints.push('워터빌라와 개인풀 객실 타입을 모두 보유한 리조트예요.');
  } else if (resort.hasWaterVilla) {
    fitPoints.push('워터빌라 객실 타입을 보유하고 있어요.');
  }

  if (resort.restaurants >= 5) {
    fitPoints.push(`레스토랑 ${resort.restaurants}곳, 바 ${resort.bars}곳으로 다이닝 선택지가 넓은 편이에요.`);
  }

  if (resort.renovationYear && resort.renovationYear >= 2021) {
    fitPoints.push(`${resort.renovationYear}년 리노베이션 이력이 있어요.`);
  } else if (resort.openYear >= 2021) {
    fitPoints.push(`${resort.openYear}년 오픈한 비교적 최근 리조트예요.`);
  }

  if (pros[0]) {
    fitPoints.unshift(`실후기 언급: ${pros[0]}`);
  }

  // Honest check points (always transparent about data limits & quote dependencies)
  if (resort.hasPrivatePool) {
    checkPoints.push('개인풀 보유 리조트이지만, 4박 참고가 기준 객실에 개인풀이 포함되는지는 실제 견적에서 확인하세요.');
  }
  if (resort.travelCost > 0) {
    checkPoints.push(`공항 이동비(1인 왕복 ${formatUsd(resort.travelCost)} · 2인 ${formatUsd(resort.travelCost * 2)})와 항공권은 참고가와 별도예요.`);
  } else {
    checkPoints.push('항공권 및 공항 이동비 포함 여부는 여행사 견적에서 반드시 확인하세요.');
  }
  if (resort.transportation !== TransportationType.Boat) {
    checkPoints.push(`${getTransportationLabel(resort.transportation)} 대기·환승 시간과 말레 도착 항공편 연결 가능 여부를 함께 확인하세요.`);
  }
  if (resort.restaurants >= 1) {
    checkPoints.push(`레스토랑 ${resort.restaurants}곳 중 올인클루시브 포함 레스토랑 범위는 리조트·프로모션마다 달라요.`);
  }
  if (cons[0]) {
    checkPoints.unshift(`실후기 참고점: ${cons[0]}`);
  } else if (evidence.status === 'insufficient') {
    checkPoints.push('수집된 한국어 실후기가 적어 단점 정보가 비어 있을 수 있어요. 공식 홈페이지와 최근 후기를 함께 확인하세요.');
  }

  const reason = pros[0]
    ? `실후기 · ${pros[0]}`
    : resort.editorReview?.verdict
      ? resort.editorReview.verdict
      : fitPoints[0] ?? '예산·이동·객실 조건을 비교할 때 참고할 수 있는 후보예요.';

  const caution = cons[0]
    ? `확인점 · ${cons[0]}`
    : resort.hasPrivatePool
      ? '개인풀 보유 리조트이나 참고가 객실 포함 여부는 견적 확인 필요'
      : resort.transportation !== TransportationType.Boat
        ? `${getTransportationLabel(resort.transportation)} 대기시간·도착편 연결과 이동비(2인 ${formatUsd(resort.travelCost * 2)}) 확인 필요`
        : evidence.status === 'insufficient'
          ? '후기 자료가 적어 객실·식사 포함 조건을 견적에서 꼭 확인하세요'
          : `4박 참고가 외 이동비(2인 ${formatUsd(resort.travelCost * 2)})·항공권 별도 확인 필요`;

  return {
    reason,
    caution,
    fitPoints: fitPoints.slice(0, 4),
    checkPoints: checkPoints.slice(0, 4),
  };
};

export const countPreferredMatches = (resort: Resort, preferred: PreferredConditions): number => {
  let score = 0;
  if (preferred.lowFatigue && resort.transportation === TransportationType.Boat && resort.travelTime <= 45) {
    score += 1;
  }
  if (preferred.highSnorkeling && resort.snorkelingQuality >= 4.5) {
    score += 1;
  }
  if (preferred.privatePool && resort.hasPrivatePool) {
    score += 1;
  }
  if (preferred.waterVilla && resort.hasWaterVilla) {
    score += 1;
  }
  if (preferred.richDining && resort.restaurants >= 4) {
    score += 1;
  }
  return score;
};

export const getActivePreferredLabels = (preferred: PreferredConditions): string[] => {
  const labels: string[] = [];
  if (preferred.lowFatigue) labels.push('이동 부담 적음 선호');
  if (preferred.highSnorkeling) labels.push('수중환경 4.5+ 선호');
  if (preferred.waterVilla) labels.push('워터빌라 선호');
  if (preferred.privatePool) labels.push('개인풀 선호');
  if (preferred.richDining) labels.push('레스토랑 4곳+ 선호');
  return labels;
};

export const buildCriteriaBadges = (filters: Filters, preferred: PreferredConditions): string[] => {
  const badges: string[] = [];
  if (filters.minPrice > 0 || filters.maxPrice < 50000) {
    const minText = filters.minPrice > 0 ? formatUsd(filters.minPrice) : '$0';
    const maxText = filters.maxPrice < 50000 ? formatUsd(filters.maxPrice) : '제한 없음';
    badges.push(`리조트 4박 참고가 ${minText}~${maxText}`);
  }
  if (filters.transportation.length > 0) {
    badges.push(`이동: ${filters.transportation.map(getTransportationLabel).join('·')}`);
  }
  if (filters.roomTypes.length > 0) {
    badges.push(`객실: ${filters.roomTypes.map(item => (item === 'water' ? '워터빌라' : '비치빌라')).join('·')}`);
  }
  if (filters.hasPrivatePool) {
    badges.push('개인풀 보유(필수)');
  }
  if ((filters.minSnorkeling ?? 0) > 0) {
    badges.push(`수중환경 ${filters.minSnorkeling}+ (필수)`);
  }
  if (filters.minRestaurants > 0) {
    badges.push(`레스토랑 ${filters.minRestaurants}곳+ (필수)`);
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

export const buildComparisonHighlights = (resorts: Resort[]): ComparisonPriorityHighlight[] => {
  if (resorts.length < 2) return [];
  const highlights: ComparisonPriorityHighlight[] = [];

  const sortedByTravel = [...resorts].sort((a, b) => a.travelTime - b.travelTime);
  if (sortedByTravel[0].travelTime !== sortedByTravel[sortedByTravel.length - 1].travelTime) {
    const fastest = sortedByTravel[0];
    const slowest = sortedByTravel[sortedByTravel.length - 1];
    highlights.push({
      id: 'travel',
      label: '이동 부담이 적은 선택',
      resortName: fastest.name,
      detail: `${getTransportationLabel(fastest.transportation)} 약 ${fastest.travelTime}분 (가장 긴 후보보다 ${slowest.travelTime - fastest.travelTime}분 짧음, 대기시간 별도)`,
    });
  }

  const sortedBySnorkel = [...resorts].sort((a, b) => b.snorkelingQuality - a.snorkelingQuality);
  if (sortedBySnorkel[0].snorkelingQuality !== sortedBySnorkel[sortedBySnorkel.length - 1].snorkelingQuality) {
    const best = sortedBySnorkel[0];
    highlights.push({
      id: 'snorkeling',
      label: '수중환경을 우선한 선택',
      resortName: best.name,
      detail: `수중환경 참고점수 ${best.snorkelingQuality}/5 (라군 색감은 사진·후기 별도 확인)`,
    });
  }

  const sortedByPrice = [...resorts].sort((a, b) => a.price - b.price);
  if (sortedByPrice[0].price !== sortedByPrice[sortedByPrice.length - 1].price) {
    const lowest = sortedByPrice[0];
    const highest = sortedByPrice[sortedByPrice.length - 1];
    const diff = highest.price - lowest.price;
    highlights.push({
      id: 'price',
      label: '4박 참고가가 낮은 선택',
      resortName: lowest.name,
      detail: `${formatUsd(lowest.price)} (${formatKrwApprox(lowest.price)}) · 최고가 후보 대비 ${formatUsd(diff)} 낮음 (이동비·항공 별도)`,
    });
  }

  return highlights;
};

export const buildCoupleShareSummary = (
  resorts: Resort[],
  criteriaLabels: string[],
): { headline: string; diffLine: string; caveatLine: string } => {
  const count = resorts.length;
  const criteriaPrefix = criteriaLabels.length > 0
    ? `${criteriaLabels.slice(0, 3).join(', ')} 기준으로 남긴 ${count}곳이에요.`
    : `함께 비교해 보려고 추려둔 몰디브 후보 ${count}곳이에요.`;

  const highlights = buildComparisonHighlights(resorts);
  const diffParts = highlights.slice(0, 2).map(item => {
    if (item.id === 'travel') return `${item.resortName}은 이동시간이 가장 짧고`;
    if (item.id === 'snorkeling') return `${item.resortName}은 수중환경 참고점수가 높아요`;
    return `${item.resortName}은 4박 참고가가 가장 낮아요`;
  });

  const diffLine = diffParts.length === 2
    ? `${diffParts[0].replace(/요$/, '')}, ${diffParts[1]}.`
    : diffParts.length === 1
      ? `${diffParts[0].endsWith('요') ? diffParts[0] : `${diffParts[0]}요`}.`
      : '핵심 조건이 비슷해 객실 구성, 이동비와 실제 후기를 나란히 비교해 보세요.';

  const hasAnyPrivatePool = resorts.some(r => r.hasPrivatePool);
  const caveatLine = hasAnyPrivatePool
    ? '표시된 금액은 4박·2인·올인클루시브 참고가이며, 개인풀 객실·이동비·항공권 포함 총액은 견적 확인이 필요해요.'
    : '표시된 금액은 4박·2인·올인클루시브 참고가이며, 이동비(1인 왕복)와 항공권은 별도로 확인해야 해요.';

  return {
    headline: criteriaPrefix,
    diffLine,
    caveatLine,
  };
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

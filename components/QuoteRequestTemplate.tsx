import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircleIcon } from './icons/Icons';
import { trackEvent } from '../utils/analytics';

interface QuoteRequestTemplateProps {
  defaultCandidates?: string;
  defaultCriteriaNote?: string;
}

const getInitialParam = (key: string, maxLen = 240) => {
  if (typeof window === 'undefined') return '';
  return new URLSearchParams(window.location.search).get(key)?.slice(0, maxLen) ?? '';
};

const copyToClipboard = async (value: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback below.
  }

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
};

const fieldClassName =
  'mt-1 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none';

type DateMode = 'undecided' | 'month' | 'exact';

const buildUpcomingMonthOptions = (count = 18): string[] => {
  const now = new Date();
  const baseYear = now.getFullYear();
  const baseMonth = now.getMonth();
  return Array.from({ length: count }, (_, idx) => {
    const date = new Date(baseYear, baseMonth + idx, 1);
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월`;
  });
};

const QuoteRequestTemplate: React.FC<QuoteRequestTemplateProps> = ({
  defaultCandidates = '',
  defaultCriteriaNote = '',
}) => {
  const monthOptions = useMemo(() => buildUpcomingMonthOptions(18), []);
  const [dateMode, setDateMode] = useState<DateMode>('undecided');
  const [travelMonth, setTravelMonth] = useState(() => monthOptions[1] ?? monthOptions[0] ?? '');
  const [travelDate, setTravelDate] = useState('');
  const [nights, setNights] = useState('4');
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('0');
  const [roomType, setRoomType] = useState('워터빌라 (개인풀 포함 여부 별도 안내 요청)');
  const [mealPlan, setMealPlan] = useState('올인클루시브');
  const [candidates, setCandidates] = useState(() => getInitialParam('resorts') || defaultCandidates);
  const [criteriaNote, setCriteriaNote] = useState(() => getInitialParam('criteria', 180) || defaultCriteriaNote);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const travelScheduleText =
    dateMode === 'undecided'
      ? '미정'
      : dateMode === 'month'
        ? `${travelMonth} 예정`
        : travelDate || '미정';

  useEffect(() => {
    const fromUrl = getInitialParam('resorts');
    if (!fromUrl && defaultCandidates && !candidates) setCandidates(defaultCandidates);
  }, [candidates, defaultCandidates]);

  useEffect(() => {
    const fromUrl = getInitialParam('criteria', 180);
    if (!fromUrl && defaultCriteriaNote && !criteriaNote) setCriteriaNote(defaultCriteriaNote);
  }, [criteriaNote, defaultCriteriaNote]);

  const requestText = useMemo(() => [
    '안녕하세요. 아래 조건으로 몰디브 리조트 견적 부탁드립니다.',
    '',
    '● 몰디브바이블 견적 요청',
    `- 출발 예정: ${travelScheduleText}`,
    `- 숙박: ${nights || '4'}박`,
    `- 인원: 성인 ${adults || '2'}명${Number(children) > 0 ? `, 아동 ${children}명` : ''}`,
    `- 객실: ${roomType}`,
    `- 식사: ${mealPlan}`,
    `- 후보 리조트: ${candidates.trim() || '추천 요청'}`,
    ...(criteriaNote.trim() ? [`- 추가 요청: ${criteriaNote.trim()}`] : []),
    '',
    '세금, 공항 왕복 이동비, 객실·식사 포함 범위, 특전, 취소 조건까지 포함해 총액으로 안내 부탁드립니다.',
  ].join('\n'), [adults, candidates, children, criteriaNote, mealPlan, nights, roomType, travelScheduleText]);

  const handleCopy = async () => {
    const copied = await copyToClipboard(requestText);
    setCopyStatus(copied ? 'copied' : 'failed');
    trackEvent(copied ? 'quote_template_copy' : 'quote_template_copy_error', {
      travel_date_entered: dateMode !== 'undecided' && travelScheduleText !== '미정',
      candidate_resorts_entered: Boolean(candidates.trim()),
      nights: Number(nights) || 0,
      adults: Number(adults) || 0,
      children: Number(children) || 0,
    });
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6" aria-labelledby="quote-template-title">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 max-w-2xl">
          <h2 id="quote-template-title" className="font-brand-heading text-lg text-gray-900">
            같은 조건의 견적 요청문 만들기
          </h2>
          <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-sm">
            조건을 한 번만 입력해 복사한 뒤 여행사 2~3곳에 동일하게 보내 총액을 비교하세요.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gray-900 px-3.5 text-xs font-bold text-white hover:bg-black sm:h-10 sm:px-4 sm:text-sm"
        >
          {copyStatus === 'copied' && <CheckCircleIcon className="h-3.5 w-3.5" />}
          {copyStatus === 'copied' ? '복사됨' : '바로 복사'}
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="text-xs font-semibold text-gray-700 sm:text-sm">
          <span>출발 시기</span>
          <div className="mt-1 grid grid-cols-3 gap-1 rounded-lg bg-gray-100 p-1">
            {([
              ['undecided', '시기 미정'],
              ['month', '월 선택'],
              ['exact', '날짜 지정'],
            ] as const).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setDateMode(mode)}
                aria-pressed={dateMode === mode}
                className={`h-9 rounded-md text-xs font-semibold transition-colors ${
                  dateMode === mode
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {dateMode === 'month' && (
            <select
              aria-label="출발 예정 월"
              value={travelMonth}
              onChange={event => setTravelMonth(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            >
              {monthOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          )}
          {dateMode === 'exact' && (
            <input
              type="date"
              aria-label="출발 예정일"
              value={travelDate}
              onChange={event => setTravelDate(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
            />
          )}
        </div>
        <label className="text-xs font-semibold text-gray-700 sm:text-sm">
          숙박일수
          <select value={nights} onChange={event => setNights(event.target.value)} className={fieldClassName}>
            {[3, 4, 5, 6, 7].map(value => <option key={value} value={value}>{value}박</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-semibold text-gray-700 sm:text-sm">
            성인
            <select value={adults} onChange={event => setAdults(event.target.value)} className={fieldClassName}>
              {[1, 2, 3, 4, 5, 6].map(value => <option key={value} value={value}>{value}명</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold text-gray-700 sm:text-sm">
            아동
            <select value={children} onChange={event => setChildren(event.target.value)} className={fieldClassName}>
              {[0, 1, 2, 3, 4].map(value => <option key={value} value={value}>{value}명</option>)}
            </select>
          </label>
        </div>
        <label className="text-xs font-semibold text-gray-700 sm:text-sm">
          객실 유형
          <select value={roomType} onChange={event => setRoomType(event.target.value)} className={fieldClassName}>
            <option>워터빌라 (개인풀 포함 여부 별도 안내 요청)</option>
            <option>워터빌라 (개인풀 필수)</option>
            <option>비치빌라</option>
            <option>비치빌라 + 워터빌라 믹스</option>
            <option>패밀리룸 / 2베드룸 빌라</option>
            <option>추천 요청</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-gray-700 sm:text-sm">
          식사 플랜
          <select value={mealPlan} onChange={event => setMealPlan(event.target.value)} className={fieldClassName}>
            <option>올인클루시브</option>
            <option>풀보드</option>
            <option>하프보드</option>
            <option>조식</option>
            <option>추천 요청</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-gray-700 sm:text-sm">
          후보 리조트
          <input
            type="text"
            value={candidates}
            onChange={event => setCandidates(event.target.value.slice(0, 240))}
            placeholder="예: 아야다 몰디브, 시얌 월드"
            className={fieldClassName}
          />
        </label>
        <label className="text-xs font-semibold text-gray-700 sm:col-span-2 lg:col-span-3 sm:text-sm">
          추가 요청 메모 (선택)
          <input
            type="text"
            value={criteriaNote}
            onChange={event => setCriteriaNote(event.target.value.slice(0, 180))}
            placeholder="예: 아이 1명(만 6세) 동반, 보트 이동 선호, 키즈클럽 유무 확인"
            className={fieldClassName}
          />
        </label>
      </div>

      <div className="mt-5 rounded-xl bg-gray-50 p-4">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-6 text-gray-800">{requestText}</pre>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 text-sm font-bold text-white hover:bg-black sm:w-auto"
        >
          {copyStatus === 'copied' && <CheckCircleIcon className="h-4 w-4" />}
          {copyStatus === 'copied' ? '요청문 복사됨' : '요청문 복사하기'}
        </button>
        <p className={`text-xs ${copyStatus === 'failed' ? 'text-red-600' : 'text-gray-500'}`} role="status" aria-live="polite">
          {copyStatus === 'copied' && '아래 여행사 2~3곳에 그대로 붙여넣어 비교해 보세요.'}
          {copyStatus === 'failed' && '자동 복사에 실패했습니다. 위 요청문을 직접 선택해 복사해 주세요.'}
        </p>
      </div>
    </section>
  );
};

export default QuoteRequestTemplate;

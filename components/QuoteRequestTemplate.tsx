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
    // Fall through to legacy selection copy.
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
  'mt-1 min-h-11 w-full rounded-xl border border-[#E2DDD2] bg-[#FAF9F6] px-3 py-2 text-sm text-[#0B253A] focus:border-[#0A6C74] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A6C74]/15';

const QuoteRequestTemplate: React.FC<QuoteRequestTemplateProps> = ({
  defaultCandidates = '',
  defaultCriteriaNote = '',
}) => {
  const [travelDate, setTravelDate] = useState('');
  const [nights, setNights] = useState('4');
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('0');
  const [roomType, setRoomType] = useState('워터빌라 (개인풀 포함 여부 별도 안내 요청)');
  const [mealPlan, setMealPlan] = useState('올인클루시브');
  const [candidates, setCandidates] = useState(() => getInitialParam('resorts') || defaultCandidates);
  const [criteriaNote, setCriteriaNote] = useState(() => getInitialParam('criteria', 180) || defaultCriteriaNote);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    const fromUrl = getInitialParam('resorts');
    if (!fromUrl && defaultCandidates && !candidates) {
      setCandidates(defaultCandidates);
    }
  }, [candidates, defaultCandidates]);

  useEffect(() => {
    const fromUrl = getInitialParam('criteria', 180);
    if (!fromUrl && defaultCriteriaNote && !criteriaNote) {
      setCriteriaNote(defaultCriteriaNote);
    }
  }, [criteriaNote, defaultCriteriaNote]);

  const missingChecks = useMemo(() => {
    const missing: string[] = [];
    if (!travelDate) missing.push('출발 예정일 미입력 (월·날짜를 넣으면 견적이 정확해져요)');
    if (!candidates.trim()) missing.push('후보 리조트 미입력');
    return missing;
  }, [candidates, travelDate]);

  const requestText = useMemo(() => [
    '안녕하세요. 아래 동일 조건으로 몰디브 리조트 견적 부탁드립니다.',
    '',
    '● 몰디브바이블 동일 조건 견적 요청',
    `- 출발 예정일: ${travelDate || '미정 (가능한 시즌 기준 안내 부탁드립니다)'}`,
    `- 숙박: ${nights || '4'}박`,
    `- 인원: 성인 ${adults || '2'}명${Number(children) > 0 ? `, 아동 ${children}명` : ''}`,
    `- 희망 객실: ${roomType}`,
    `- 희망 식사: ${mealPlan}`,
    `- 후보 리조트: ${candidates.trim() || '추천 요청'}`,
    ...(criteriaNote.trim() ? [`- 우선 기준 메모: ${criteriaNote.trim()}`] : []),
    '',
    '※ 세금, 공항 왕복 이동비(2인 총액), 개인풀·올인클루시브 포함 범위, 허니문 특전, 취소 조건까지 포함해 총액으로 안내 부탁드립니다!',
  ].join('\n'), [adults, candidates, children, criteriaNote, mealPlan, nights, roomType, travelDate]);

  const handleCopy = async () => {
    const copied = await copyToClipboard(requestText);
    setCopyStatus(copied ? 'copied' : 'failed');
    trackEvent(copied ? 'quote_template_copy' : 'quote_template_copy_error', {
      travel_date_entered: Boolean(travelDate),
      candidate_resorts_entered: Boolean(candidates.trim()),
      nights: Number(nights) || 0,
      adults: Number(adults) || 0,
      children: Number(children) || 0,
    });
  };

  return (
    <section
      className="rounded-2xl border border-[#E5E2DA] bg-white p-5 sm:p-7"
      aria-labelledby="quote-template-title"
    >
      <div className="max-w-2xl">
        <p className="font-editorial-serif text-sm italic tracking-[0.06em] text-[#0A6C74]">
          Quote Preparation
        </p>
        <h2 id="quote-template-title" className="font-brand-heading mt-1 text-xl text-[#0B253A]">
          같은 조건의 견적 요청문 만들기
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-[#4D5E6F]">
          후보 리조트와 우선 기준을 한 번만 정리해 복사한 뒤, 아래 여행사 2~3곳에 똑같이 보내 총액과 포함 조건을 비교하세요.
        </p>
      </div>

      {missingChecks.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {missingChecks.map(item => (
            <span
              key={item}
              className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900"
            >
              확인 · {item}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs font-bold text-[#415466] sm:text-sm">
          출발 예정일
          <input
            type="date"
            value={travelDate}
            onInput={event => setTravelDate(event.currentTarget.value)}
            className={fieldClassName}
          />
        </label>
        <label className="text-xs font-bold text-[#415466] sm:text-sm">
          숙박일수
          <select value={nights} onChange={event => setNights(event.target.value)} className={fieldClassName}>
            {[3, 4, 5, 6, 7].map(value => (
              <option key={value} value={value}>{value}박</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-bold text-[#415466] sm:text-sm">
            성인
            <select value={adults} onChange={event => setAdults(event.target.value)} className={fieldClassName}>
              {[1, 2, 3, 4, 5, 6].map(value => (
                <option key={value} value={value}>{value}명</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-[#415466] sm:text-sm">
            아동
            <select value={children} onChange={event => setChildren(event.target.value)} className={fieldClassName}>
              {[0, 1, 2, 3, 4].map(value => (
                <option key={value} value={value}>{value}명</option>
              ))}
            </select>
          </label>
        </div>
        <label className="text-xs font-bold text-[#415466] sm:text-sm">
          희망 객실 유형
          <select value={roomType} onChange={event => setRoomType(event.target.value)} className={fieldClassName}>
            <option>워터빌라 (개인풀 포함 여부 별도 안내 요청)</option>
            <option>워터빌라 (개인풀 필수)</option>
            <option>비치빌라</option>
            <option>비치빌라 + 워터빌라 믹스</option>
            <option>추천 요청</option>
          </select>
        </label>
        <label className="text-xs font-bold text-[#415466] sm:text-sm">
          식사 플랜
          <select value={mealPlan} onChange={event => setMealPlan(event.target.value)} className={fieldClassName}>
            <option>올인클루시브</option>
            <option>풀보드</option>
            <option>하프보드</option>
            <option>조식</option>
            <option>추천 요청</option>
          </select>
        </label>
        <label className="text-xs font-bold text-[#415466] sm:text-sm">
          후보 리조트
          <input
            type="text"
            value={candidates}
            onChange={event => setCandidates(event.target.value.slice(0, 240))}
            placeholder="예: 아야다 몰디브, 두짓타니 몰디브"
            className={fieldClassName}
          />
        </label>
        <label className="text-xs font-bold text-[#415466] sm:col-span-2 lg:col-span-3 sm:text-sm">
          우리 둘의 우선 기준 메모 (선택)
          <input
            type="text"
            value={criteriaNote}
            onChange={event => setCriteriaNote(event.target.value.slice(0, 180))}
            placeholder="예: 보트 이동 선호, 스노클링 중요, 개인풀 객실 금액 비교 희망"
            className={fieldClassName}
          />
        </label>
      </div>

      <div className="mt-5 rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] p-4">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-6 text-[#2E4152]">{requestText}</pre>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0B253A] px-6 text-sm font-bold text-white transition-colors hover:bg-[#163A57] sm:w-auto"
        >
          {copyStatus === 'copied' && <CheckCircleIcon className="h-5 w-5" />}
          {copyStatus === 'copied' ? '요청문 복사 완료' : '견적 요청문 복사하기'}
        </button>
        <p className={`text-xs sm:text-sm ${copyStatus === 'failed' ? 'text-red-700' : 'text-[#5A6B7B]'}`} role="status" aria-live="polite">
          {copyStatus === 'copied' && '복사되었어요. 이제 아래 여행사 2~3곳에 그대로 붙여넣어 비교해 보세요.'}
          {copyStatus === 'failed' && '자동 복사가 되지 않았습니다. 위 요청문을 길게 눌러 복사해 주세요.'}
          {copyStatus === 'idle' && '요청문 복사는 문의 준비 완료 단계이며, 실제 견적은 여행사 상담에서 확인합니다.'}
        </p>
      </div>
    </section>
  );
};

export default QuoteRequestTemplate;

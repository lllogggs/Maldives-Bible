import React from 'react';
import { TransportationType } from '../types';
import { ClockIcon, CalendarIcon, DomesticFlightIcon, CheckCircleIcon, ChevronRightIcon } from './icons/Icons';
import type { GuidedExplorePreset } from './ResortSelectionTips';

interface FlightInfoProps {
  onShowResorts: (preset?: GuidedExplorePreset) => void;
  onShowQuote: () => void;
}

const arrivalPlans: Array<{
  title: string;
  best: string;
  note: string;
  chips: string[];
  actionLabel: string;
  preset: GuidedExplorePreset;
}> = [
  {
    title: '새벽 · 오전 말레 도착',
    best: '당일 리조트 이동 유리',
    note: '리조트 체류 시간을 가장 길게 확보하는 일정입니다. 보트 이동 리조트나 수상비행기 오전 편 연결을 먼저 검토해 보세요.',
    chips: ['리조트 시간 최대화', '보트·수상비행기 모두 유리'],
    actionLabel: '수상비행기 후보 보기',
    preset: { filters: { transportation: [TransportationType.Seaplane] }, sortOption: 'travelTime-asc' },
  },
  {
    title: '오후 말레 도착',
    best: '수상비행기 마감 시간 확인 필수',
    note: '수상비행기는 주간 운항이라 오후 늦게 도착하면 당일 연결이 어려울 수 있습니다. 리조트별 마감 기준과 보트 이동 대안을 함께 보세요.',
    chips: ['수상비행기 막편 확인', '보트 이동 안전 대안'],
    actionLabel: '보트 이동 후보 보기',
    preset: { filters: { transportation: [TransportationType.Boat] }, sortOption: 'travelTime-asc' },
  },
  {
    title: '밤 말레 도착',
    best: '말레 1박 후 오전 이동 또는 근거리 보트',
    note: '무리해서 밤에 이동하기보다 말레(또는 훌루말레) 1박 후 다음날 오전 이동하거나, 야간 보트 연결이 가능한 근거리 리조트를 검토하는 편이 편합니다.',
    chips: ['말레 1박 권장', '보트 근거리 검토'],
    actionLabel: '이동 짧은 보트 후보 보기',
    preset: { filters: { transportation: [TransportationType.Boat] }, sortOption: 'travelTime-asc' },
  },
];

const routeRows = [
  [
    '싱가포르 경유',
    '깔끔한 환승이나 1박 스탑오버를 원하는 경우',
    '환승 대기시간과 귀국편 출발 시간을 확인',
  ],
  [
    '중동 경유',
    '밤 출발 선택지나 장거리 좌석 컨디션을 중시하는 경우',
    '총 이동시간과 말레 새벽 도착 여부를 확인',
  ],
  [
    '동남아 경유',
    '운임과 일정의 균형을 맞추고 싶은 경우',
    '수하물 연결 여부, 환승 터미널과 지연 리스크를 확인',
  ],
] as const;

const FlightInfo: React.FC<FlightInfoProps> = ({ onShowResorts, onShowQuote }) => {
  return (
    <div className="animate-fade-in space-y-7 pb-12">
      <section className="flex flex-col gap-2 border-b border-[#E5E2DA] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-editorial-serif text-sm italic tracking-[0.06em] text-[#0A6C74]">
            Flight & Transfer Connection
          </p>
          <h1 className="font-brand-heading mt-1 text-2xl text-[#0B253A] sm:text-3xl">
            몰디브 항공 일정 가이드
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-[#4D5E6F]">
            인천(ICN) → 말레(MLE) 도착 시각에 따라 리조트 당일 이동 가능 여부와 첫날 피로도가 달라집니다.
          </p>
        </div>
        <span className="w-fit rounded-full border border-[#E5E2DA] bg-white px-3 py-1 text-xs font-semibold text-[#415466]">
          ICN → MLE
        </span>
      </section>

      <section className="rounded-2xl border border-[#0A6C74]/20 bg-[#EDF6F6] p-5">
        <div className="flex items-start gap-3">
          <CalendarIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#0A6C74]" />
          <div>
            <h2 className="font-brand-heading text-base text-[#0B253A] sm:text-lg">
              항공권보다 먼저 확인할 것: 말레 도착 시간과 리조트 이동수단
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#394D5E]">
              표시된 리조트 이동시간에는 공항 수속·라운지 대기·환승 시간이 포함되지 않습니다.
              도착 시간대에 맞는 이동수단 후보부터 확인하면 항공권과 리조트가 어긋나는 실수를 줄일 수 있습니다.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {arrivalPlans.map(item => (
          <article
            key={item.title}
            className="flex h-full flex-col rounded-2xl border border-[#E5E2DA] bg-white p-5"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B253A]">{item.title}</h2>
                <strong className="mt-1 block text-xs font-bold text-[#0A6C74]">{item.best}</strong>
              </div>
              <ClockIcon className="h-4 w-4 shrink-0 text-[#0A6C74]" />
            </div>
            <p className="text-sm leading-6 text-[#4D5E6F]">{item.note}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {item.chips.map(chip => (
                <span
                  key={chip}
                  className="rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-semibold text-[#415466]"
                >
                  {chip}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onShowResorts(item.preset)}
              className="mt-auto pt-5 text-left text-xs font-bold text-[#0A6C74] underline underline-offset-4 hover:text-[#0B253A]"
            >
              {item.actionLabel} →
            </button>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-[#E5E2DA] bg-white">
        <div className="flex items-center gap-2 border-b border-[#EFECE4] px-5 py-4">
          <DomesticFlightIcon className="h-4 w-4 text-[#0A6C74]" />
          <h2 className="font-brand-heading text-lg text-[#0B253A]">경유 루트 고르는 법</h2>
        </div>
        <div className="divide-y divide-[#EFECE4]">
          {routeRows.map(([route, fit, check]) => (
            <div
              key={route}
              className="grid gap-1 px-5 py-3.5 text-sm sm:grid-cols-[140px_1fr_1fr] sm:items-center sm:gap-4"
            >
              <strong className="text-[#0B253A]">{route}</strong>
              <span className="text-[#415466]">{fit}</span>
              <span className="text-xs text-[#607182] sm:text-sm">{check}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
        <div className="flex items-start gap-3">
          <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#0A6C74]" />
          <div>
            <h2 className="font-brand-heading text-base text-[#0B253A]">예약 전 체크</h2>
            <p className="mt-1 text-sm leading-6 text-[#4D5E6F]">
              항공권을 발권하기 전에 리조트 이동편 연결 가능 시간, 말레 1박 필요 여부, 귀국편 체크인 마감 시간을 여행사 견적과 함께 확인하세요.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E5E2DA] bg-[#F4F1EA] p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-brand-heading text-lg text-[#0B253A]">도착 시간 감이 잡혔다면 리조트 후보를 좁혀보세요</h2>
          <p className="mt-1 text-sm text-[#4D5E6F]">
            이동수단과 참고 예산 기준으로 후보 2~3곳을 담고 같은 조건으로 견적을 요청할 수 있어요.
          </p>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:mt-0 sm:flex-row">
          <button
            type="button"
            onClick={() => onShowResorts()}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#0A6C74] px-4 text-sm font-bold text-white hover:bg-[#085960]"
          >
            리조트 탐색하기
            <ChevronRightIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onShowQuote}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#D8D3C8] bg-white px-4 text-sm font-bold text-[#0B253A] hover:border-[#0B253A]"
          >
            견적 요청문 만들기
          </button>
        </div>
      </section>
    </div>
  );
};

export default FlightInfo;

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
    note: '리조트 체류 시간을 가장 길게 확보할 수 있습니다. 보트 리조트나 수상비행기 오전 편 연결을 먼저 검토하세요.',
    chips: ['당일 입실 유리', '보트·수상비행기 모두 가능'],
    actionLabel: '수상비행기 리조트 보기',
    preset: { filters: { transportation: [TransportationType.Seaplane] }, sortOption: 'travelTime-asc' },
  },
  {
    title: '오후 말레 도착',
    best: '수상비행기 마감 시간 확인',
    note: '수상비행기는 주간 운항이라 오후 늦게 도착하면 당일 연결이 어렵습니다. 리조트별 마감 기준과 보트 대안을 함께 확인하세요.',
    chips: ['막편 시간 확인', '보트 대안 검토'],
    actionLabel: '보트 이동 리조트 보기',
    preset: { filters: { transportation: [TransportationType.Boat] }, sortOption: 'travelTime-asc' },
  },
  {
    title: '밤 말레 도착',
    best: '말레 1박 후 오전 이동 또는 근거리 보트',
    note: '밤 도착 시 말레 1박 후 다음날 오전 이동하거나, 야간 보트 연결이 가능한 공항 근처 리조트를 고르는 편이 편합니다.',
    chips: ['말레 1박', '근거리 보트'],
    actionLabel: '이동 짧은 보트 리조트 보기',
    preset: { filters: { transportation: [TransportationType.Boat] }, sortOption: 'travelTime-asc' },
  },
];

const routeRows = [
  ['싱가포르 경유', '깔끔한 환승이나 1박 스탑오버를 원하는 경우', '환승 대기시간과 귀국편 출발 시간 확인'],
  ['중동 경유', '밤 출발 선택지나 장거리 좌석 컨디션을 중시하는 경우', '총 이동시간과 말레 새벽 도착 여부 확인'],
  ['동남아 경유', '운임과 일정의 균형을 맞추고 싶은 경우', '수하물 연결, 환승 터미널과 지연 리스크 확인'],
] as const;

const FlightInfo: React.FC<FlightInfoProps> = ({ onShowResorts, onShowQuote }) => {
  return (
    <div className="animate-fade-in space-y-7 pb-12">
      <section className="flex flex-col gap-2 border-b border-gray-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-brand-heading text-2xl text-gray-900 sm:text-3xl">
            몰디브 항공 일정 가이드
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            인천(ICN) → 말레(MLE) 도착 시각에 따라 리조트 당일 이동 가능 여부가 달라집니다.
          </p>
        </div>
        <span className="w-fit rounded-full border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-600">
          ICN → MLE
        </span>
      </section>

      <section className="rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <CalendarIcon className="mt-0.5 h-5 w-5 shrink-0 text-gray-700" />
          <div>
            <h2 className="font-brand-heading text-base text-gray-900">
              말레 도착 시간과 리조트 이동수단을 함께 맞추세요
            </h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              리조트 이동시간에는 공항 수속·라운지 대기·환승 시간이 포함되지 않습니다. 도착 시간대에 맞는 이동수단부터 확인하는 편이 안전합니다.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {arrivalPlans.map(item => (
          <article key={item.title} className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-gray-900">{item.title}</h2>
                <p className="mt-0.5 text-xs font-semibold text-sky-700">{item.best}</p>
              </div>
              <ClockIcon className="h-4 w-4 shrink-0 text-gray-400" />
            </div>
            <p className="text-sm leading-6 text-gray-600">{item.note}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.chips.map(chip => (
                <span key={chip} className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-700">
                  {chip}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onShowResorts(item.preset)}
              className="mt-auto pt-4 text-left text-xs font-bold text-gray-900 underline underline-offset-4 hover:text-sky-700"
            >
              {item.actionLabel} →
            </button>
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-3.5">
          <DomesticFlightIcon className="h-4 w-4 text-gray-700" />
          <h2 className="font-brand-heading text-base text-gray-900">경유 루트 비교</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {routeRows.map(([route, fit, check]) => (
            <div key={route} className="grid gap-1 px-5 py-3.5 text-sm sm:grid-cols-[140px_1fr_1fr] sm:items-center sm:gap-4">
              <strong className="text-gray-900">{route}</strong>
              <span className="text-gray-700">{fit}</span>
              <span className="text-xs text-gray-500 sm:text-sm">{check}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-gray-700" />
          <div>
            <h2 className="font-brand-heading text-base text-gray-900">발권 전 체크</h2>
            <p className="mt-0.5 text-sm text-gray-600">
              항공권 확정 전에 리조트 이동편 연결 시간, 말레 1박 여부, 귀국편 대기시간을 여행사 견적과 함께 확인하세요.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => onShowResorts()}
            className="inline-flex h-10 items-center gap-1 rounded-lg bg-gray-900 px-4 text-xs font-bold text-white hover:bg-gray-800"
          >
            리조트 비교
            <ChevronRightIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onShowQuote}
            className="inline-flex h-10 items-center rounded-lg border border-gray-300 bg-white px-4 text-xs font-bold text-gray-900 hover:bg-gray-50"
          >
            견적 문의
          </button>
        </div>
      </section>
    </div>
  );
};

export default FlightInfo;

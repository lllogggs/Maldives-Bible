import React from 'react';
import { maldivesGlossaryCategories } from '../data/maldives-glossary.mjs';
import { ChevronDownIcon } from './icons/Icons';
import { REFERENCE_EXCHANGE_RATE_KRW } from '../utils/resortInsights';

const SiteFooter: React.FC = () => (
  <footer className="mx-auto max-w-[1280px] px-4 pb-12 pt-6 sm:px-6 lg:px-8">
    <section
      className="border-t border-gray-200 pt-8"
      aria-labelledby="maldives-glossary-title"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="maldives-glossary-title" className="font-brand-heading text-lg text-gray-900">
            몰디브 용어 사전
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            이동수단, 객실, 바다, 식사 플랜 용어를 분야별로 정리했습니다.
          </p>
        </div>
        <a
          href="/maldives-glossary/"
          className="w-fit text-xs font-semibold text-gray-700 underline underline-offset-4 hover:text-gray-950"
        >
          43개 전체 보기
        </a>
      </div>

      <div className="mt-4 grid items-start gap-2 md:grid-cols-2 xl:grid-cols-3">
        {maldivesGlossaryCategories.map(category => (
          <details
            key={category.id}
            data-glossary-category={category.id}
            className="group overflow-hidden rounded-xl border border-gray-200 bg-white"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <strong className="block text-sm font-bold text-gray-900">{category.title}</strong>
                <span className="mt-0.5 block truncate text-xs text-gray-500">{category.preview}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-gray-500">
                {category.terms.length}
                <ChevronDownIcon
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
                />
              </span>
            </summary>

            <div className="border-t border-gray-100">
              <dl className="divide-y divide-gray-100">
                {category.terms.map(term => (
                  <div key={`${category.id}-${term.name}`} className="px-4 py-2.5">
                    <dt className="flex flex-wrap items-baseline gap-x-2">
                      <strong className="text-xs font-bold text-gray-900">{term.name}</strong>
                      <span className="text-[11px] text-gray-500">{term.english}</span>
                    </dt>
                    <dd className="mt-1 text-xs leading-5 text-gray-600">{term.description}</dd>
                  </div>
                ))}
              </dl>
              <a
                href={category.href}
                className="block border-t border-gray-100 px-4 py-2.5 text-xs font-semibold text-gray-900 hover:bg-gray-50"
              >
                {category.linkLabel} →
              </a>
            </div>
          </details>
        ))}
      </div>
    </section>

    <div className="mt-8 border-t border-gray-200 pt-6">
      <nav aria-label="몰디브 바이블 주요 페이지" className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-gray-600">
        <a href="/start/" className="hover:text-gray-950">시작하기</a>
        <a href="/maldives-resort-comparison/" className="hover:text-gray-950">몰디브 리조트 비교</a>
        <a href="/quote-comparison/" className="hover:text-gray-950">몰디브 여행사 견적 비교</a>
        <a href="/flight-guide/" className="hover:text-gray-950">몰디브 항공 가이드</a>
      </nav>

      <nav aria-label="사이트 정보" className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
        <a href="/maldives-resorts/" className="hover:text-gray-900">전체 리조트 목록</a>
        <a href="/maldives-glossary/" className="hover:text-gray-900">몰디브 용어집</a>
        <a href="/about/" className="hover:text-gray-900">소개·편집 기준</a>
      </nav>

      <p className="mt-4 max-w-4xl text-xs leading-5 text-gray-400">
        표시 금액은 4박·성인 2인·올인클루시브 기준 비교용 참고가이며 항공권과 공항 이동비(1인 왕복)는 별도입니다.
        원화 환산은 1 USD = {REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원 참고 기준이며, 시즌·객실·인원(아동 포함)·프로모션에 따라 실제 견적이 달라집니다.
      </p>
    </div>
  </footer>
);

export default SiteFooter;

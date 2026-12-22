import React from 'react';
import { maldivesGlossaryCategories } from '../data/maldives-glossary.mjs';
import { ChevronDownIcon } from './icons/Icons';
import { REFERENCE_EXCHANGE_RATE_KRW } from '../utils/resortInsights';

const SiteFooter: React.FC = () => (
  <footer className="mx-auto max-w-[1320px] px-4 pb-10 pt-4 sm:px-6 lg:px-8">
    <section
      className="border-t border-[#E5E2DA] pt-8"
      aria-labelledby="maldives-glossary-title"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div>
          <p className="font-editorial-serif text-sm italic tracking-[0.06em] text-[#0A6C74]">
            Maldives Glossary
          </p>
          <h2 id="maldives-glossary-title" className="font-brand-heading mt-0.5 text-xl text-[#0B253A]">
            처음 알아볼 때 헷갈리는 몰디브 용어
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#5A6B7B]">
            이동·객실·바다·식사·비용 표현을 필요할 때 눌러서 바로 확인하세요.
          </p>
        </div>
        <a
          href="/maldives-glossary/"
          className="w-fit shrink-0 text-xs font-semibold text-[#0A6C74] underline decoration-[#0A6C74]/30 underline-offset-4 hover:text-[#0B253A]"
        >
          43개 용어 전체 보기 →
        </a>
      </div>

      <div className="mt-5 grid items-start gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {maldivesGlossaryCategories.map(category => (
          <details
            key={category.id}
            data-glossary-category={category.id}
            className="group overflow-hidden rounded-xl border border-[#E5E2DA] bg-white"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0A6C74] [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <strong className="block text-sm font-bold text-[#0B253A]">{category.title}</strong>
                <span className="mt-0.5 block truncate text-xs text-[#607182]">{category.preview}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#0A6C74]">
                {category.terms.length}개
                <ChevronDownIcon
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
                />
              </span>
            </summary>

            <div className="border-t border-[#EFECE4]">
              <dl className="divide-y divide-[#EFECE4]">
                {category.terms.map(term => (
                  <div key={`${category.id}-${term.name}`} className="px-4 py-2.5">
                    <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <strong className="text-xs font-bold text-[#0B253A]">{term.name}</strong>
                      <span className="text-[11px] font-medium text-[#607182]">{term.english}</span>
                    </dt>
                    <dd className="mt-1 text-xs leading-5 text-[#415466]">{term.description}</dd>
                  </div>
                ))}
              </dl>
              <p className="border-t border-[#EFECE4] bg-[#FAF9F6] px-4 py-2.5 text-[11px] leading-5 text-[#5A6B7B]">
                {category.note}
              </p>
              <a
                href={category.href}
                className="block border-t border-[#EFECE4] px-4 py-2.5 text-xs font-semibold text-[#0A6C74] hover:bg-[#FAF9F6] hover:text-[#0B253A]"
              >
                {category.linkLabel} →
              </a>
            </div>
          </details>
        ))}
      </div>
    </section>

    <div className="mt-8 border-t border-[#E5E2DA] pt-6">
      <nav
        aria-label="몰디브 바이블 주요 페이지"
        className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold"
      >
        <a href="/start/" className="text-[#415466] hover:text-[#0A6C74]">시작하기</a>
        <a href="/maldives-resort-comparison/" className="text-[#415466] hover:text-[#0A6C74]">몰디브 리조트 비교</a>
        <a href="/quote-comparison/" className="text-[#415466] hover:text-[#0A6C74]">몰디브 여행사 견적 비교</a>
        <a href="/flight-guide/" className="text-[#415466] hover:text-[#0A6C74]">몰디브 항공 가이드</a>
      </nav>

      <nav aria-label="사이트 정보" className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold">
        <a href="/maldives-resorts/" className="text-[#0A6C74] hover:text-[#0B253A]">전체 리조트 목록</a>
        <a href="/maldives-glossary/" className="text-[#0A6C74] hover:text-[#0B253A]">몰디브 용어집</a>
        <a href="/about/" className="text-[#0A6C74] hover:text-[#0B253A]">소개·편집 기준</a>
      </nav>

      <p className="mt-4 max-w-4xl text-xs leading-6 text-[#607182]">
        표시된 금액은 4박·성인 2인·올인클루시브 기준의 리조트 비교용 참고가이며, 항공권과 공항 이동비(1인 왕복 별도)는 포함되지 않습니다.
        원화 표기는 1 USD = {REFERENCE_EXCHANGE_RATE_KRW.toLocaleString()}원 참고 환율 기준이며, 시즌·객실 타입(개인풀 포함 여부)·세금·프로모션에 따라 실제 여행사 견적은 달라집니다.
      </p>
    </div>
  </footer>
);

export default SiteFooter;

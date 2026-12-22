import React from 'react';
import { LinkIcon, KakaoIcon } from './icons/Icons';
import QuoteRequestTemplate from './QuoteRequestTemplate';
import { trackEvent } from '../utils/analytics';

interface TravelAgenciesProps {
  defaultCandidates?: string;
  defaultCriteriaNote?: string;
}

interface Agency {
  name: string;
  website: string | null;
  kakao_channel: string | null;
}

const agencies: Agency[] = [
  { name: '투어민', website: 'https://www.tourmin.co.kr', kakao_channel: 'https://pf.kakao.com/_LxbYBM' },
  { name: '푸른여행클럽', website: 'https://cafe.naver.com/honeymoonp', kakao_channel: 'https://pf.kakao.com/_UZNxgd' },
  { name: '리얼몰디브', website: 'https://realmaldives.co.kr', kakao_channel: 'https://pf.kakao.com/_NcnxaG' },
  { name: '트레비아', website: 'https://www.trevia.co.kr', kakao_channel: 'https://pf.kakao.com/_xixjNQl' },
  { name: '나래여행사', website: 'http://www.nadree.net/', kakao_channel: null },
  { name: '하이몰디브', website: 'https://www.himaldives.co.kr/', kakao_channel: null },
  { name: '여행산책', website: 'https://www.tourw.co.kr/', kakao_channel: null },
  { name: '잇츠마이트래블', website: 'http://itsmytravel.co.kr/', kakao_channel: 'https://pf.kakao.com/_qgDUxd' },
  { name: '투어플래닛', website: 'http://www.tour-planet.co.kr/', kakao_channel: 'https://pf.kakao.com/_LYSSl' },
  { name: '허니문리조트', website: 'http://www.honeymoonresort.co.kr/', kakao_channel: 'https://pf.kakao.com/_gkKlE' },
  { name: '천생연분닷컴', website: 'https://www.1000syb.com/', kakao_channel: null },
  { name: '팜투어', website: 'https://www.palmtour.co.kr', kakao_channel: 'https://pf.kakao.com/_Hxmxaxexj' },
];

const GUIDE_KAKAO_URL = 'https://open.kakao.com/o/sEsPbzHi';

const shuffleAgencies = (items: Agency[]): Agency[] => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
};

const TravelAgencies: React.FC<TravelAgenciesProps> = ({
  defaultCandidates = '',
  defaultCriteriaNote = '',
}) => {
  const randomizedAgencies = React.useMemo(() => shuffleAgencies(agencies), []);

  React.useEffect(() => {
    trackEvent('agency_list_view', { agency_count: agencies.length });
  }, []);

  const handleAgencyClick = (agency: Agency, channel: 'website' | 'kakao') => {
    trackEvent('agency_outbound_click', {
      agency_name: agency.name,
      outbound_channel: channel,
      link_url: channel === 'kakao' ? agency.kakao_channel : agency.website,
    });
  };

  const handleGuideChatClick = () => {
    trackEvent('guide_kakao_click', {
      cta_placement: 'quote_comparison_top',
      link_url: GUIDE_KAKAO_URL,
    });
  };

  return (
    <div className="animate-fade-in space-y-6 pb-12">
      <section className="flex items-end justify-between border-b border-[#E5E2DA] pb-4">
        <div>
          <p className="font-editorial-serif text-sm italic tracking-[0.06em] text-[#0A6C74]">
            Same-Criteria Quote Comparison
          </p>
          <h1 className="font-brand-heading mt-1 text-2xl text-[#0B253A] sm:text-3xl">
            몰디브 여행사 견적 비교
          </h1>
        </div>
        <span className="rounded-full border border-[#E5E2DA] bg-white px-3 py-1 text-xs font-semibold text-[#415466]">
          등록 {agencies.length}곳
        </span>
      </section>

      <QuoteRequestTemplate
        defaultCandidates={defaultCandidates}
        defaultCriteriaNote={defaultCriteriaNote}
      />

      <section className="rounded-2xl border border-[#E5E2DA] bg-[#F4F1EA] p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="max-w-2xl">
          <h2 className="font-brand-heading text-base text-[#0B253A] sm:text-lg">
            견적서 조건이 헷갈린다면 운영자에게 먼저 물어보세요
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-[#4D5E6F]">
            여행사가 아니라 후보와 조건을 함께 정리해 드리는 몰디브바이블 운영자입니다.
            영업이나 예약 권유 없이 익명으로 편하게 질문하실 수 있어요.
          </p>
        </div>

        <a
          href={GUIDE_KAKAO_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleGuideChatClick}
          className="mt-4 inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FAE100] px-4 py-2.5 text-sm font-bold text-[#371D1E] transition-colors hover:bg-[#f5dc00] sm:mt-0 sm:w-auto"
          aria-label="몰디브바이블 운영자 오픈 카카오톡 새 창에서 열기"
        >
          <KakaoIcon className="h-4 w-4" />
          카카오톡으로 편하게 질문하기
        </a>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-brand-heading text-xl text-[#0B253A]">같은 조건으로 2~3곳에 문의하세요</h2>
          <p className="mt-1.5 text-sm leading-6 text-[#5A6B7B]">
            아래 여행사는 페이지를 열 때마다 무작위 순서로 표시되며, 노출 순서는 추천이나 순위와 관계없습니다.
          </p>
          <p className="mt-1 text-xs leading-5 text-[#607182]">
            대조할 항목: 여행 날짜 · 숙박일수 · 객실 타입(개인풀 포함 여부) · 식사 플랜 · 이동편 총액 · 세금 · 취소 조건
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {randomizedAgencies.map(agency => (
            <article
              key={agency.name}
              className="flex min-h-[104px] flex-col rounded-xl border border-[#E5E2DA] bg-white p-4"
            >
              <h3 className="line-clamp-1 text-base font-bold text-[#0B253A]" title={agency.name}>
                {agency.name}
              </h3>
              <div className="mt-auto flex gap-2 pt-3">
                {agency.website ? (
                  <a
                    href={agency.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleAgencyClick(agency, 'website')}
                    aria-label={`${agency.name} 홈페이지 새 창에서 열기`}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E2DDD2] bg-[#FAF9F6] px-3 text-xs font-semibold text-[#0B253A] transition-colors hover:border-[#0A6C74]"
                  >
                    <LinkIcon className="h-3.5 w-3.5" />
                    홈페이지
                  </a>
                ) : null}

                {agency.kakao_channel ? (
                  <a
                    href={agency.kakao_channel}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleAgencyClick(agency, 'kakao')}
                    aria-label={`${agency.name} 카카오톡 채널 새 창에서 열기`}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FAE100] px-3 text-xs font-bold text-[#371D1E] transition-colors hover:bg-[#f5dc00]"
                  >
                    <KakaoIcon className="h-3.5 w-3.5" />
                    카톡
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default TravelAgencies;

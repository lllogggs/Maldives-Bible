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
      <section className="flex items-end justify-between border-b border-gray-200 pb-4">
        <h1 className="font-brand-heading text-2xl text-gray-900 sm:text-3xl">
          몰디브 여행사 견적 비교
        </h1>
        <span className="text-xs font-semibold text-gray-500">
          {agencies.length}곳
        </span>
      </section>

      <QuoteRequestTemplate
        defaultCandidates={defaultCandidates}
        defaultCriteriaNote={defaultCriteriaNote}
      />

      <section className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-brand-heading text-base text-gray-900">
            궁금한 점이 있다면 운영자에게 먼저 물어보세요
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            여행사가 아니라 몰디브바이블 운영자가 조건 정리를 도와드립니다. 영업 없이 익명으로 질문할 수 있습니다.
          </p>
        </div>

        <a
          href={GUIDE_KAKAO_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleGuideChatClick}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FAE100] px-4 text-sm font-bold text-[#371D1E] hover:bg-[#f5dc00]"
          aria-label="몰디브바이블 운영자 오픈 카카오톡 새 창에서 열기"
        >
          <KakaoIcon className="h-4 w-4" />
          오픈채팅 질문하기
        </a>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-brand-heading text-lg text-gray-900">같은 조건으로 2~3곳에 문의하세요</h2>
          <p className="mt-1 text-xs text-gray-500">
            노출 순서는 매번 무작위로 바뀌며 추천이나 순위와 무관합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {randomizedAgencies.map(agency => (
            <article key={agency.name} className="flex min-h-[100px] flex-col rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="line-clamp-1 text-sm font-bold text-gray-900" title={agency.name}>
                {agency.name}
              </h3>
              <div className="mt-auto flex gap-2 pt-3">
                {agency.website && (
                  <a
                    href={agency.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleAgencyClick(agency, 'website')}
                    aria-label={`${agency.name} 홈페이지 새 창에서 열기`}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-800 hover:border-gray-900"
                  >
                    <LinkIcon className="h-3.5 w-3.5" />
                    홈페이지
                  </a>
                )}
                {agency.kakao_channel && (
                  <a
                    href={agency.kakao_channel}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleAgencyClick(agency, 'kakao')}
                    aria-label={`${agency.name} 카카오톡 채널 새 창에서 열기`}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FAE100] px-3 text-xs font-bold text-[#371D1E] hover:bg-[#f5dc00]"
                  >
                    <KakaoIcon className="h-3.5 w-3.5" />
                    카톡
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default TravelAgencies;

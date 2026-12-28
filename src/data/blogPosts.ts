import type { BlogPostEntry, BlogPostLink, RegionId } from '../types/planning';

const ALL_REGIONS: RegionId[] = ['dosim', 'dongbuk', 'seobuk', 'seonam', 'dongnam'];

/**
 * 22개 법정 중심지 ID 목록 (고덕·강일은 G3 단독 광역도심으로 hubId에만 유지)
 */
const STANDALONE_G3_HUB_IDS = new Set(['godeok-gangil']);

/**
 * ============================================================================
 * [블로그 포스팅 관리 배열]
 * 새 블로그 글을 작성하실 때마다 아래 `BLOG_POST_ENTRIES` 배열 맨 위에
 * 객체 1개만 추가하시면 지도 우측 패널과 [블로그 글 전체보기] 아카이브에 즉시 반영됩니다.
 *
 * 필수 필드:
 *   id       : 고유 영문 슬러그 (예: 'post-changdong-2026-review')
 *   regionId : 'dosim' | 'dongbuk' | 'seobuk' | 'seonam' | 'dongnam' | 'all'
 *   hubId    : (선택) 세부 거점 ID (예: 'changdong-sanggye', 'yongsan', 'godeok-gangil')
 *   title    : 포스팅 제목
 *   summary  : 핵심 2줄 요약
 *   category : '재건축' | '재개발' | '입지분석' | '정책해설'
 *   date     : 작성일 ('YYYY.MM.DD')
 *   url      : 외부 블로그 링크 (네이버 블로그·티스토리·브런치 등)
 *   tags     : 검색·필터용 해시태그 문자열 배열
 *   layerTag : (선택) 'Layer 1' | 'Layer 2' | 'Layer 3'
 * ============================================================================
 */
export const BLOG_POST_ENTRIES: BlogPostEntry[] = [
  // ── 서울 전체 / 정책 총론 ────────────────────────────────────────────────
  {
    id: 'post-layer3-g3-metro-cores',
    regionId: 'all',
    title: 'G3 서울플랜 86.1조 확정: 4대 광역도심과 3중 호재 중첩 수혜지 총정리',
    summary:
      '2026년 9월 확정된 G3 서울플랜(신통기획 2.0 31만 호·모아주택 4만 호)과 4대 광역도심(상암·가산·창동·고덕강일)의 정책 시너지를 3층 레이어로 교차 분석했습니다.',
    category: '정책해설',
    date: '2026.12.10',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680010001',
    tags: ['G3서울플랜', '4대광역도심', '3중호재', '신속통합기획2.0'],
    layerTag: 'Layer 3',
  },
  {
    id: 'post-layer2-feasibility-factor',
    regionId: 'all',
    title: '2026년 공시지가 공고 기준 사업성 보정계수 2.0 실전 분담금 시뮬레이션',
    summary:
      '서울시 평균 공시지가(재건축 804만원/㎡·재개발 630만원/㎡) 대비 지가 비율에 따라 일반분양 용적률이 275%에서 285%로 확대되는 구조를 권역별로 검증했습니다.',
    category: '정책해설',
    date: '2026.11.24',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680010002',
    tags: ['사업성보정계수', '2030정비기본계획', '분담금절감', '현황용적률'],
    layerTag: 'Layer 2',
  },
  {
    id: 'post-seoul-2040-master',
    regionId: 'all',
    title: '2040 서울도시기본계획 35층 폐지·철도 101km 입체화: 서울 입지 지도 읽는 법',
    summary:
      '3도심·7광역·12지역 중심지 체계와 4대 혁신축, 지상철도·차량기지 4.6㎢ 입체화가 향후 15년 서울 핵심 주거지 가격 서열을 어떻게 재편하는지 정리했습니다.',
    category: '정책해설',
    date: '2026.08.15',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680010003',
    tags: ['2040서울플랜', '35층폐지', '4대혁신축', '철도지하화'],
    layerTag: 'Layer 1',
  },

  // ── 도심권 (종로·중구·용산) ──────────────────────────────────────────────
  {
    id: 'post-yongsan-cbd-axis',
    regionId: 'dosim',
    hubId: 'yongsan',
    title: '용산서울코어 & 경부선 지하화: 3중 호재가 겹친 국가상징거점 투자 전략',
    summary:
      '용산정비창 국제업무지구와 정비가능구역 용적률 체계, GTX-B·신분당선 연장·용산공원 연계가 만드는 도심 유일 초대형 개발 프리미엄을 분석했습니다.',
    category: '입지분석',
    date: '2026.12.05',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680020001',
    tags: ['용산서울코어', '용산정비창', '경부선지하화', '3중호재'],
    layerTag: 'Layer 3',
  },
  {
    id: 'post-dosim-sewoon-seoulstation',
    regionId: 'dosim',
    hubId: 'seoul-dosim',
    title: '세운 녹지생태도심 13.6만㎡ & 서울역 북부 MICE(’29): 도심권 재개발 체크포인트',
    summary:
      '강북 2.0 재원으로 탄력받은 세운지구 단계적 상가 철거·개방형녹지 용적률 인센티브와 최고 39층 강북 코엑스(서울역 북부역세권) 파급효과를 짚었습니다.',
    category: '재개발',
    date: '2026.10.28',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680020002',
    tags: ['세운지구', '녹지생태도심', '서울역북부역세권', '도시정비형재개발'],
    layerTag: 'Layer 3',
  },
  {
    id: 'post-dosim-dongdaemun-ddp',
    regionId: 'dosim',
    hubId: 'dongdaemun',
    title: '동대문 정비가능구역 & DDP 뷰티패션허브: 소규모 노후 필지 재개발 사업성 분석',
    summary:
      '2030 도시정비형 재개발 일반상업 허용용적률 880% 체계와 도심 주거비율 완화, 동대문·을지로 노후 상업지 통합정비 시 유의할 리스크를 정리했습니다.',
    category: '재개발',
    date: '2026.09.18',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680020003',
    tags: ['동대문', '정비가능구역14곳', '도심재개발', 'DDP'],
    layerTag: 'Layer 2',
  },

  // ── 동북권 (노원·도봉·강북·성북·중랑·동대문·광진·성동) ────────────────────
  {
    id: 'post-dongbuk-changdong-sdbc',
    regionId: 'dongbuk',
    hubId: 'changdong-sanggye',
    title: '창동·상계 G3 광역도심 완전 해부: S-DBC·서울아레나(’27)·상계 재건축 보정계수 2.0',
    summary:
      '2025.11 정비가능구역 NEW 편입, 강북 2.0 16조 집중투자, 노원·도봉 역세권 공공기여 30% 완화가 결합된 상계주공 재건축 및 창동역세권 투자 전략입니다.',
    category: '재건축',
    date: '2026.12.14',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680030001',
    tags: ['창동상계', 'S-DBC', '서울아레나', '상계재건축', '보정계수2.0'],
    layerTag: 'Layer 3',
  },
  {
    id: 'post-dongbuk-cheongnyangni-hub',
    regionId: 'dongbuk',
    hubId: 'cheongnyangni-wangsimni',
    title: '청량리·왕십리 GTX-B/C·동북선(’27) & 전농·답십리 재개발: 동북권 관문 입지 리포트',
    summary:
      '강북 최대 광역환승 허브 청량리역과 동북선 개통, 동대문구 역세권 공공기여 30% 완화 및 홍릉 바이오클러스터 배후 주거지 재개발 수혜 구역을 정리했습니다.',
    category: '재개발',
    date: '2026.11.09',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680030002',
    tags: ['청량리역', 'GTX-C', '동북선', '동대문재개발', '공공기여30%'],
    layerTag: 'Layer 2',
  },
  {
    id: 'post-dongbuk-seongsu-sampyo',
    regionId: 'dongbuk',
    hubId: 'seongsu',
    title: '성수 삼표부지 79층 착공(’26.12) & 성수전략정비구역: 한강변 초고층 입지 분석',
    summary:
      '사전협상 6천억 공공기여와 유니콘 창업허브가 들어서는 삼표레미콘 부지 착공 모멘텀, 성수전략정비구역 1~4지구 재개발 추진 현황과 진입 전략을 다룹니다.',
    category: '입지분석',
    date: '2026.10.12',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680030003',
    tags: ['성수전략정비구역', '삼표부지', '성수IT밸리', '한강변재개발'],
    layerTag: 'Layer 3',
  },

  // ── 서북권 (은평·서대문·마포) ────────────────────────────────────────────
  {
    id: 'post-seobuk-sangam-g3',
    regionId: 'seobuk',
    hubId: 'sangam-susaek',
    title: '상암·수색 G3 광역도심 재평가: DMC 랜드마크 매각·서부면허시험장 7.6만㎡ 개발',
    summary:
      '강북 2.0의 서북권 핵심 앵커인 DMC 랜드마크와 서부운전면허시험장 지구단위계획, 성산IC 강북지하도시고속도로가 수색·증산 신축 단지에 미치는 영향을 분석했습니다.',
    category: '입지분석',
    date: '2026.12.01',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680040001',
    tags: ['상암수색', 'G3광역도심', 'DMC랜드마크', '서부면허시험장'],
    layerTag: 'Layer 3',
  },
  {
    id: 'post-seobuk-yeonsinnae-gtxa',
    regionId: 'seobuk',
    hubId: 'yeonsinnae-bulgwang',
    title: 'GTX-A 연신내 + 은평구 역세권 공공기여 30% 완화: 불광·대조 재개발 사업성 점검',
    summary:
      '강남·서울역 직결 GTX-A 체감 효과와 2026.5 시행 은평구 역세권 공공기여 50%→30% 완화, 구릉지 현황용적률 인정이 은평 노후 주거지 정비에 주는 실익을 분석했습니다.',
    category: '재개발',
    date: '2026.10.21',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680040002',
    tags: ['GTX-A연신내', '은평재개발', '공공기여30%', '서울혁신파크'],
    layerTag: 'Layer 2',
  },
  {
    id: 'post-seobuk-mapo-sinchon',
    regionId: 'seobuk',
    hubId: 'mapo-gongdeok',
    title: '마포·공덕 직주근접 프리미엄 & 신촌 서부선·경의선 지하화: 서북권 실거주 핵심축',
    summary:
      '여의도·광화문·용산 3대 업무지구를 모두 품은 마포·공덕의 탄탄한 전세가율과 서대문구 역세권 완화(공공기여 30%)·아현/북아현 정비 잔여 구역 체크리스트입니다.',
    category: '재개발',
    date: '2026.09.04',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680040003',
    tags: ['마포공덕', '북아현뉴타운', '서부선', '직주근접'],
    layerTag: 'Layer 1',
  },

  // ── 서남권 (영등포·양천·강서·구로·금천·동작·관악) ─────────────────────────
  {
    id: 'post-seonam-yeouido-recon',
    regionId: 'seonam',
    hubId: 'yeouido-yeongdeungpo',
    title: '여의도 재건축 초고층 허용 & 제2세종문화회관(’30): 동여의도·영등포 3중 호재 분석',
    summary:
      '2040 35층 폐지·금융중심지 고도화, 서남권 대개조 2.0 동여의도 주차장 사전협상·제2세종문화회관 건립과 여의도 노후 아파트 재건축 분담금·기부채납 변수 정리입니다.',
    category: '재건축',
    date: '2026.12.08',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680050001',
    tags: ['여의도재건축', '제2세종문화회관', '영등포도심', '서남권2.0'],
    layerTag: 'Layer 3',
  },
  {
    id: 'post-seonam-gasan-gvalley',
    regionId: 'seonam',
    hubId: 'gasan-daerim',
    title: '가산·구로 G3 광역도심 & 서남권 2.0(7.3조): 준공업 규제완화·금천공군부대 복합개발',
    summary:
      'G밸리 지산 지원시설 30% 확대, 금천 공군부대 공간혁신구역, 구로·금천 역세권 공공기여 30% 완화 및 사업성 보정계수가 만드는 서남권 첨단산업 배후지 재평가 리포트입니다.',
    category: '입지분석',
    date: '2026.11.17',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680050002',
    tags: ['가산구로', 'G3광역도심', 'G밸리', '서남권대개조2.0', '준공업지역'],
    layerTag: 'Layer 3',
  },
  {
    id: 'post-seonam-mokdong-gayang',
    regionId: 'seonam',
    hubId: 'mokdong',
    title: '목동 신시가지 1~14단지 재건축 & 가양·등촌 3.9만 세대: 서남권 대단지 정비 비교',
    summary:
      '서남권 대개조 2.0(신통기획 84곳·’30년 7.3만호 착공) 속 목동선·국회대로 지하화 수혜를 받는 목동 학군지 재건축과 강서구(공공기여 30%) 가양·등촌 통합정비를 비교했습니다.',
    category: '재건축',
    date: '2026.10.05',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680050003',
    tags: ['목동재건축', '가양등촌', '국회대로지하화', '서남권7.3조'],
    layerTag: 'Layer 2',
  },

  // ── 동남권 (서초·강남·송파·강동) ─────────────────────────────────────────
  {
    id: 'post-dongnam-godeok-gangil-g3',
    regionId: 'dongnam',
    hubId: 'godeok-gangil',
    title: '고덕·강일 G3 4대 광역도심 신규 격상! 고덕비즈밸리·9호선 연장·명일 재건축 파급력',
    summary:
      '기존 2040 계획에 없던 G3 4대 광역도심 타이틀을 거머쥔 고덕·강일의 자족 일자리 완성도와 9호선 4단계 연장, 인근 명일·고덕·천호 정비사업 연동 효과를 짚었습니다.',
    category: '입지분석',
    date: '2026.12.16',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680060001',
    tags: ['고덕강일', 'G3광역도심', '고덕비즈밸리', '9호선연장', '강동구'],
    layerTag: 'Layer 3',
  },
  {
    id: 'post-dongnam-gangnam-jamsil-new',
    regionId: 'dongnam',
    hubId: 'gangnam',
    title: '강남·잠실 정비가능구역 NEW 편입 & 국제교류복합지구: 동남권 초격차 재건축 리포트',
    summary:
      '2025.11 도시정비형 재개발 신규 편입(강남 노후도 89%·잠실 MICE 연계)과 영동대로 복합환승센터·경부간선 입체화 속 압구정·대치·잠실주공5단지 투자 포인트를 정리했습니다.',
    category: '재건축',
    date: '2026.11.29',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680060002',
    tags: ['강남재건축', '잠실MICE', '정비가능구역NEW', '영동대로복합환승센터'],
    layerTag: 'Layer 2',
  },
  {
    id: 'post-dongnam-cheonho-redev',
    regionId: 'dongnam',
    hubId: 'cheonho-gildong',
    title: '천호·길동 정비가능구역 + 고덕·강일 G3 수혜: 강동구 3중 호재 재개발 옥석 가리기',
    summary:
      '동남권 내 합리적 진입 가격대에서 천호뉴타운·성내 재개발과 천호대로 역세권 고밀화, 고덕·강일 광역도심 격상 낙수효과를 동시에 노릴 수 있는 핵심 구역을 점검했습니다.',
    category: '재개발',
    date: '2026.10.30',
    url: 'https://blog.naver.com/seoul-3layer-lab/223680060003',
    tags: ['천호뉴타운', '천호길동', '강동재개발', '3중호재'],
    layerTag: 'Layer 2',
  },
];

export function normalizeBlogPost(entry: BlogPostEntry): BlogPostLink {
  const regionIds: RegionId[] =
    entry.regionId === 'all' ? ALL_REGIONS : [entry.regionId];
  const hubIds: string[] =
    entry.hubId && !STANDALONE_G3_HUB_IDS.has(entry.hubId) ? [entry.hubId] : [];

  return {
    ...entry,
    layerTag: entry.layerTag ?? 'Layer 3',
    regionIds,
    hubIds,
  };
}

export const BLOG_POSTS: BlogPostLink[] = BLOG_POST_ENTRIES.map(normalizeBlogPost);

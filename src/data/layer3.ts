import type {
  G3MetroCoreNode,
  HubLayer3Info,
  RegionId,
  RegionLayer3Plan,
  RegionalScorecard,
} from '../types/planning';

/**
 * 2026.9 확정 「G3 서울플랜 (2026~2030 민선 9기 최상위 실행전략)」 매크로 개요
 */
export const G3_SEOUL_PLAN_OVERVIEW = {
  title: 'G3 서울플랜 (2026~2030 민선 9기 최상위 실행전략)',
  confirmedDate: '2026.09 확정',
  totalBudgetLabel: '총 86조 1천억 원',
  vision: '세계 3대 글로벌 도시(G3) 및 삶의 질 특별시 도약',
  housingSupplyTargets: [
    {
      label: '신속통합기획 2.0',
      value: '31만 호',
      detail: '정비구역 지정~착공 기간 단축 및 사업성 보정계수 전면 연계',
    },
    {
      label: '모아주택·모아타운',
      value: '4만 호',
      detail: '저층주거지 소규모 정비 및 기반시설 패키지 지원 가속',
    },
    {
      label: '청년미래타운',
      value: '직·주·락 복합',
      detail: '역세권·유휴부지 중심 청년 주거·창업·문화 복합거점 조성',
    },
  ],
  subPlans: [
    {
      id: 'gangbuk-2',
      title: '다시, 강북 전성시대 2.0',
      announcedDate: '2026.02.19',
      budget: '16조 원',
      detail: '시비 10조(강북전성시대기금 4.8조 + 중장기 재정 5.2조) + 국고·민자 6조 · 도심·동북·서북권 교통 8대 과제 & 신도시개발 모델',
      regions: ['dosim', 'dongbuk', 'seobuk'] as RegionId[],
    },
    {
      id: 'seonam-2',
      title: '서남권 대개조 2.0',
      announcedDate: '2026.03.05',
      budget: '7조 3천억 원',
      detail: '신규 철도 4개 노선·남부순환지하도로·마곡/온수/G밸리 혁신·신통기획 84곳/모아타운 37곳(’30년 7.3만호 착공)·제2세종문화회관',
      regions: ['seonam'] as RegionId[],
    },
    {
      id: 'station-325',
      title: '역세권 규제 완화 · 325개 전역 생활거점',
      announcedDate: '2026.05.06 시행',
      budget: '공공기여 50%→30%',
      detail: '최대 일반상업지역 상향 대상을 153개 중심지→325개 全 역세권(비중심지 172개 추가) 확대, 공시지가 60% 이하 11개 자치구 공공기여 30% 완화',
      regions: ['dongbuk', 'seobuk', 'seonam', 'dosim', 'dongnam'] as RegionId[],
    },
  ],
} as const;

/**
 * 2026.5.6 발표 「역세권 활성화사업 운영기준」 개선 (325개 전역 생활거점 & 11개 자치구 공공기여 완화)
 */
export const STATION_RELAXATION_202605 = {
  announcedDate: '2026.05.06 (2026.5 본격 시행)',
  totalStations: 325,
  existingCenterStations: 153,
  addedNonCenterStations: 172,
  radiusRule: '일반역 반경 250m · 환승역 또는 지역중심 이상 반경 350m',
  upzoningScope: '최대 일반상업지역 이내 용도지역 상향 가능 (서울 全 325개 역세권)',
  contributionReduction: '증가 용적률의 50% → 30% 축소 (신규 및 도시관리계획 결정 이전 기존 사업장 모두 적용)',
  eligibilityBasis: '서울시 표준지 평균 공시지가 60% 이하 11개 자치구',
  cumulativePerformance: '2019~2026.5 누적 68개소 추진 · 지역필요시설 119개소 · 기반시설 7.8만㎡ · 주택 16,861세대(미리내집 879세대)',
  eligibleDistrictsByRegion: {
    dosim: [] as string[],
    dongbuk: ['중랑구', '성북구', '강북구', '도봉구', '노원구', '동대문구'],
    seobuk: ['은평구', '서대문구'],
    seonam: ['강서구', '구로구', '금천구'],
    dongnam: [] as string[],
  } satisfies Record<RegionId, string[]>,
  allEligibleDistricts: [
    '은평구',
    '서대문구',
    '중랑구',
    '성북구',
    '강북구',
    '도봉구',
    '노원구',
    '동대문구',
    '강서구',
    '구로구',
    '금천구',
  ],
} as const;

/**
 * 지도 위 Layer 3 권역 집중 투자 예산 뱃지 위치 및 데이터
 */
export interface MapBudgetBadge {
  id: string;
  regionIds: RegionId[];
  primaryRegionId: RegionId;
  title: string;
  amountLabel: string;
  subLabel: string;
  x: number;
  y: number;
}

export const LAYER3_BUDGET_BADGES: MapBudgetBadge[] = [
  {
    id: 'budget-gangbuk-2',
    regionIds: ['dosim', 'dongbuk', 'seobuk'],
    primaryRegionId: 'dongbuk',
    title: '강북 2.0 집중투자',
    amountLabel: '16조 원',
    subLabel: '시비 10조 · 국고/민자 6조',
    x: 454,
    y: 242,
  },
  {
    id: 'budget-seonam-2',
    regionIds: ['seonam'],
    primaryRegionId: 'seonam',
    title: '서남권 대개조 2.0',
    amountLabel: '7.3조 원',
    subLabel: '철도4·남부순환·7.3만호',
    x: 144,
    y: 424,
  },
];

/**
 * G3 서울플랜 「4대 광역도심」 집중 육성 거점 (지도 위 전용 앰버 스타 마커)
 */
export const G3_METRO_CORES: G3MetroCoreNode[] = [
  {
    id: 'sangam-susaek',
    linkedHubId: 'sangam-susaek',
    name: '상암·수색',
    displayLabel: '상암·수색',
    regionId: 'seobuk',
    x: 284,
    y: 322,
    labelOffset: { dx: 15, dy: -13, anchor: 'start' },
    isStandaloneNode: false,
    roleSummary: '서북권 G3 광역도심 · 데이터·M&E(미디어엔터테인먼트) 글로벌 첨단교류 거점',
    keyProjects: [
      'DMC 랜드마크 부지 매각(’26.上 매각공고 · ’26.下 우선협상대상자 선정)',
      '서부운전면허시험장 이전·축소재배치 부지(7.6만㎡) ’26년 지구단위계획 수립 및 첨단산업 거점화',
      '강북횡단 지하도시고속도로(성산IC 기점 20.5km)·강북횡단선 재추진 수혜',
      '수색역세권·차량기지 통합개발과 경의선 단절 해소 연계',
    ],
    budgetNote: '강북 전성시대 2.0 (16조 원) 서북권 핵심 앵커',
    timeline: '’26.上 DMC 랜드마크 공고 → ’26.下 우협 선정 · ’26년 서부면허시험장 지구단위계획',
    investmentVerdict:
      'G3 4대 광역도심 지정으로 상암 DMC 랜드마크와 서부운전면허시험장(7.6만㎡) 개발에 정책 실행력이 실리며, 성산IC 지하도시고속도로 시점 수혜가 결합됩니다.',
    scorecard: {
      spatialHierarchy: 4.3,
      redevFeasibility: 3.7,
      policyMomentum: 4.7,
      rationale: {
        spatial: '2040 감성문화 혁신축(상암~마곡) 핵심 7광역중심',
        feasibility: '수색증산 정비 + 은평구 역세권 공공기여 30% 완화 연계',
        momentum: 'G3 4대 광역도심 · DMC 랜드마크 매각 · 서부면허시험장 7.6만㎡',
      },
      strategySplit: {
        endUserHeadline: '수색·증산 신축 및 상암 직주근접 실거주 우위',
        endUserPoints: [
          '공항철도·경의중앙·6호선 트리플 교통과 월드컵공원·불광천 쾌적성',
          '성산IC 강북지하도시고속도로 추진 시 내부순환 고가 철거·정주환경 개선',
        ],
        investorHeadline: '랜드마크 우협 선정·면허시험장 지구단위계획 모멘텀 선점',
        investorPoints: [
          '’26년 하반기 DMC 랜드마크 우협 선정 전후 상암·수색 상업/주거 재평가 주목',
          '고양 창릉·향동 공급 물량과 경쟁하므로 역세권 초근접·대단지 위주 선별',
        ],
      },
    },
  },
  {
    id: 'gasan-guro',
    linkedHubId: 'gasan-daerim',
    name: '가산·구로',
    displayLabel: '가산·구로(대림)',
    regionId: 'seonam',
    x: 264,
    y: 558,
    labelOffset: { dx: 0, dy: -22, anchor: 'middle' },
    isStandaloneNode: false,
    roleSummary: '서남권 G3 광역도심 · G밸리 첨단산업·공군부대 컴팩트시티 혁신 플랫폼',
    keyProjects: [
      'G밸리 국가산단계획 전면 재정비: 교학사·마리오아울렛 특별계획구역 복합개발 + 지산 119곳 지원시설 15~20%→30% 확대',
      '금천 공군부대 공간혁신구역 선도사업(G밸리 연계 직주근접 컴팩트시티) & 중앙철재종합상가 시장정비',
      '온수산업단지 스마트 산단 재구조화 + 온수역 럭비구장 기술인재사관학교 서남캠퍼스(연 500명) + 고척 서울 테크 스페이스',
      'G밸리 옥외광고물 특정구역(미디어 플랫폼)·가로숲/공유정원·가산디지털단지역 펀스테이션 + 구로·금천 공공기여 30% 완화',
    ],
    budgetNote: '서남권 대개조 2.0 (7조 3천억 원) + G3 4대 광역도심 집중 투자',
    timeline: '’26~’30 G밸리 재정비·공군부대 공간혁신·신통기획/모아타운 착공 가속',
    investmentVerdict:
      'Layer 1(국제경쟁축 7광역) + Layer 2(정비가능구역·보정계수 최대권역) + Layer 3(G3 4대 광역도심·서남권 7.3조·구로/금천 공공기여 30%) 3중 호재가 완전 중첩된 핵심 저평가 레버리지 거점입니다.',
    scorecard: {
      spatialHierarchy: 4.4,
      redevFeasibility: 4.8,
      policyMomentum: 4.9,
      rationale: {
        spatial: '2040 국제경쟁 혁신축 7광역중심 · 국내 최대 도심형 산단 G밸리',
        feasibility: '정비가능구역 14곳 + 구로·금천 낮은 공시지가(보정계수 최상위) + 공공기여 30%',
        momentum: 'G3 4대 광역도심(가산·구로) · 서남권 2.0 7.3조 · 공군부대/G밸리 혁신',
      },
      strategySplit: {
        endUserHeadline: 'G밸리 직주근접 신축 및 녹지·문화 확충 체감권',
        endUserPoints: [
          '서울초록길·안양천 수변거점·G밸리 가로숲으로 삭막한 산단 이미지 탈피',
          '신안산선·남부순환지하도로·서부간선 5차로 확장으로 출퇴근 정체 완화',
        ],
        investorHeadline: '보정계수 + 공공기여 30% + G3 광역도심 3중 정책 레버리지',
        investorPoints: [
          '구로·금천 구역은 사업성 보정계수와 역세권 공공기여 30% 완화가 동시 적용',
          '지식산업센터 과공급은 경계하되 가리봉·독산·개봉 등 배후 주거정비·역세권 복합 집중',
        ],
      },
    },
  },
  {
    id: 'changdong-sanggye',
    linkedHubId: 'changdong-sanggye',
    name: '창동·상계',
    displayLabel: '창동·상계',
    regionId: 'dongbuk',
    x: 616,
    y: 134,
    labelOffset: { dx: 18, dy: 4, anchor: 'start' },
    isStandaloneNode: false,
    roleSummary: '동북권 G3 광역도심 · S-DBC 첨단R&D·서울아레나 K-POP 신경제거점',
    keyProjects: [
      'S-DBC(창동차량기지 서울형 첨단R&D 산단): ’26.1 지정 신청→’26.9 산단 지정 목표, 800여 기업·생산유발 5.9조 원',
      '서울아레나(2만8천 석 K-POP 전용 공연장): ’26.2 공정률 53%, ’27년 상반기 개관(연 270만 명) · 관광특구 육성',
      '동북선(왕십리~상계, 1조 7,228억, ’27 개통) · 우이신설연장선(4,690억, ’26 착공/’32 개통) · 동부간선 지하화(’29 준공)',
      '성장거점형 복합개발(용적률 최대 1,300%) + 노원·도봉 역세권 공공기여 50%→30% 완화',
    ],
    budgetNote: '강북 전성시대 2.0 (16조 원) + G3 4대 광역도심 핵심 선도 거점',
    timeline: '’26.9 S-DBC 산단 지정 → ’27.上 서울아레나 개관 & 동북선 개통 → ’29 동부간선 지하화',
    investmentVerdict:
      '2025.11 정비가능구역 NEW 편입 + 서울시 최고 수준 사업성 보정계수 + G3 4대 광역도심(S-DBC·서울아레나) + 강북 16조 원 투자가 집중된 서울 최강 3중 중첩 대장주입니다.',
    scorecard: {
      spatialHierarchy: 4.5,
      redevFeasibility: 5.0,
      policyMomentum: 5.0,
      rationale: {
        spatial: '2040 청년첨단 혁신축 7광역중심 · GTX-C 결절',
        feasibility: '2025.11 정비가능구역 NEW + 보정계수 최대(2.0 근접) + 공공기여 30%',
        momentum: 'G3 4대 광역도심 · S-DBC(’26.9 지정) · 서울아레나(’27.上) · 동북선(’27)',
      },
      strategySplit: {
        endUserHeadline: '2027년 서울아레나·동북선 개통으로 생활·교통 체감 급변',
        endUserPoints: [
          '2027년 상반기 서울아레나 개관과 동북선 개통이 가시권에 들어온 실체적 호재',
          '중랑천 수변 재편·동부간선 지하화(’29)로 동남권 접근성 약 20분 단축',
        ],
        investorHeadline: '상계·중계 재건축 보정계수 2.0 + S-DBC 일자리 유입 장기 레버리지',
        investorPoints: [
          '낮은 평균 공시지가로 재건축 보정계수·현황용적률 인정 효과가 서울 최상위',
          '창동역(GTX-C·1·4호선)·노원역 환승 500m 내 성장거점형 1,300% 및 선도 재건축 단지 주목',
        ],
      },
    },
  },
  {
    id: 'godeok-gangil',
    linkedHubId: null,
    name: '고덕·강일',
    displayLabel: '고덕·강일',
    regionId: 'dongnam',
    x: 842,
    y: 392,
    labelOffset: { dx: 0, dy: 21, anchor: 'middle' },
    isStandaloneNode: true,
    roleSummary: '동남권 G3 신규 광역도심 · 고덕비즈밸리·동부 관문 자족·첨단일자리 핵심 거점',
    keyProjects: [
      'G3 서울플랜 4대 광역도심 신규 지정: 기존 2040 기본계획(천호·길동 중심)에서 동부권 일자리·균형발전 핵심축으로 한 단계 격상',
      '고덕비즈밸리·강동 첨단업무단지·강동 일반산업단지 대기업·글로벌 R&D 입주 완성 및 상업·유통·문화 집적',
      '9호선 연장(강동하남남양주선)·강일역 광역복합환승센터·고덕차량기지 입체보행데크 및 한강 수변축 연계',
      '천호·길동(정비가능구역 14곳)과 연계한 강동 동부권 신통기획 2.0·모아주택 및 청년미래타운 공급 확대',
    ],
    budgetNote: 'G3 서울플랜 (86조 1천억 원) 동남권 4대 광역도심 신성장 거점',
    timeline: '’26~’30 G3 광역도심 기능 고도화 · 고덕비즈밸리 완숙화 · 9호선 연장 착공/추진',
    investmentVerdict:
      '2040 기본계획의 지역중심(천호·길동) 위계를 넘어 G3 서울플랜에서 ‘4대 광역도심’으로 격상된 동남권 최대 정책 서프라이즈 거점입니다.',
    scorecard: {
      spatialHierarchy: 4.1,
      redevFeasibility: 3.9,
      policyMomentum: 4.8,
      rationale: {
        spatial: '2040 동부 관문(천호·길동) 연계 → G3 4대 광역도심으로 공간 위계 도약',
        feasibility: '고덕·명일 노후택지 재건축 + 인접 천호·길동 정비가능구역 14곳 시너지',
        momentum: 'G3 4대 광역도심 신규 격상 · 고덕비즈밸리 일자리 · 9호선 연장 모멘텀',
      },
      strategySplit: {
        endUserHeadline: '신축 대단지·한강 녹지·고덕비즈밸리 직주근접 완성형 주거',
        endUserPoints: [
          '강남 대비 합리적 진입 가격으로 동남권 신축 학군·녹지·자체 일자리를 동시 확보',
          '9호선 연장(강동하남남양주선)과 한강 수변 정비로 강남·여의도 직결성 개선',
        ],
        investorHeadline: 'G3 광역도심 격상 프리미엄 + 명일·고덕 재건축/천호 정비 동반 수혜',
        investorPoints: [
          '기존 2040 계획에 없던 G3 4대 광역도심 타이틀 부여로 중장기 업무·상업 배후가치 상승',
          '강동·하남 입주 소화 국면을 지나며 9호선 연장 역세권·명일 재건축 선별 접근 유효',
        ],
      },
    },
  },
];

export const G3_METRO_CORE_MAP: Record<string, G3MetroCoreNode> = G3_METRO_CORES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, G3MetroCoreNode>,
);

/**
 * 권역별 Layer 3 실행계획 (G3 서울플랜 · 강북 2.0 · 서남권 2.0 · 325개 역세권 완화)
 */
export const REGION_LAYER3_PLANS: Record<RegionId, RegionLayer3Plan> = {
  dosim: {
    planName: '다시, 강북 전성시대 2.0 + G3 글로벌 도심 코어',
    budgetLabel: '강북 2.0 총 16조 원 공유',
    budgetBreakdown: '강북전성시대기금 4.8조 + 중장기 재정 5.2조 + 국고·민자 6조 (도심·동북·서북 통합 투자)',
    headline: '세운 녹지생태도심·서울역 북부역세권(’29.6)·용산서울코어 수직 복합 랜드마크화',
    g3MetroCoreIds: [],
    stationRelaxationDistricts: [],
    stationRelaxationNote:
      '종로·중·용산 3개 자치구는 전 역세권 일반상업지역 상향 확대(325개소) 대상이나, 평균 공시지가 60% 초과 지역으로 공공기여 30% 완화(11개구) 대상에서는 제외됩니다.',
    projects: [
      {
        id: 'dosim-seoul-station',
        category: '산업·일자리',
        name: '서울역 북부역세권 개발 (‘강북의 코엑스’)',
        budgetOrScale: '최고 39층 5개동 · 2,000명 MICE',
        timeline: '’24.11 착공 → ’29.6 준공 예정',
        detail: '도심·강북권 최초 국제회의 수준 MICE·호텔·업무·판매시설 복합 랜드마크 조성.',
      },
      {
        id: 'dosim-sewoon',
        category: '녹색·문화',
        name: '세운지구 남북녹지축 녹지생태도심',
        budgetOrScale: '종묘~퇴계로 약 13.6만㎡ 녹지',
        timeline: '’26년 세운광장 녹지화 준공 · 삼풍상가 확보',
        detail: '높이·용적률 규제 완화와 단계적 상가 철거를 결합한 직·주·락 복합 도심 재창조.',
      },
      {
        id: 'dosim-yongsan-core',
        category: '산업·일자리',
        name: '용산서울코어 (용산국제업무지구)',
        budgetOrScale: '글로벌 비즈니스·첨단기술 핵심거점',
        timeline: '’26~’30 단계별 본격 추진',
        detail: '강북·도심 글로벌 비즈니스 혁신거점으로 비즈니스·첨단기술·자연의 입체 융합 구현.',
      },
      {
        id: 'dosim-growth-hub',
        category: '재정·제도',
        name: '성장거점형 복합개발사업 도입',
        budgetOrScale: '일반상업 용적률 최대 1,300%',
        timeline: '’26.6 운영기준 수립 및 공모 시행',
        detail: '도심·광역중심·환승역세권 반경 500m 내 비주거 50% 이상 확보 시 고밀 복합개발 허용.',
      },
    ],
    tripleOverlapSummary:
      '용산은 L1(3도심급 국가상징거점) · L2(정비가능구역 14곳) · L3(용산서울코어·강북 2.0 16조)가 겹치는 최상위 3중 수혜 거점입니다.',
  },
  dongbuk: {
    planName: '다시, 강북 전성시대 2.0 + G3 창동·상계 광역도심',
    budgetLabel: '16조 원 집중 투자 (핵심 수혜)',
    budgetBreakdown: '시비 10조(강북전성시대기금 4.8조 + 철도·도로 재정 5.2조) + 국고·민자 6조',
    headline: 'S-DBC(’26.9)·서울아레나(’27.上)·동북선(’27)·강북지하도시고속도로로 강북 경제지도 재편',
    g3MetroCoreIds: ['changdong-sanggye'],
    stationRelaxationDistricts: ['중랑구', '성북구', '강북구', '도봉구', '노원구', '동대문구'],
    stationRelaxationNote:
      '동북권 8개 자치구 중 6개구(중랑·성북·강북·도봉·노원·동대문)가 공공기여 50%→30% 완화 대상에 포함되어 서울 5대 권역 중 가장 광범위한 역세권 사업성 개선 수혜를 받습니다.',
    projects: [
      {
        id: 'db-sdbc-arena',
        category: '산업·일자리',
        name: '창동·상계 S-DBC & 서울아레나',
        budgetOrScale: '800여 기업(생산유발 5.9조) · 2.8만 석',
        timeline: '’26.9 산단 지정 · ’27.上 아레나 개관(공정률 53%)',
        detail: '창동차량기지 첨단R&D 산단과 연 270만 명 K-POP 공연장·관광특구 연계 육성.',
      },
      {
        id: 'db-3-negotiations',
        category: '산업·일자리',
        name: '강북 3대 사전협상 (삼표·동서울·광운대)',
        budgetOrScale: '삼표 79층(기여 6천억) · HDC본사 1,800명',
        timeline: '삼표·동서울 ’26.12 착공 · 광운대 ’28.12 준공',
        detail: '성수 삼표 유니콘 창업허브, 동서울터미널 직결램프 현대화, 광운대 물류부지 복합거점화.',
      },
      {
        id: 'db-highway',
        category: '교통',
        name: '강북횡단 지하도시고속도로 & 동부간선 지하화',
        budgetOrScale: '내부·북부 20.5km(6차로) · 동부 15.4km(4차로)',
        timeline: '’26 정책협의체 · 동부간선 1단계 ’29 준공',
        detail: '고가 철거 후 통행속도 34.5→67km/h 개선·홍제천/묵동천 복원, 동남~동북 20분 단축.',
      },
      {
        id: 'db-rail',
        category: '교통',
        name: '동북선·우이신설연장선·강북횡단선·노후 20개역',
        budgetOrScale: '동북선 1조 7,228억 · 우이연장 4,690억',
        timeline: '동북선 ’27 개통 · 우이연장 ’26 착공/’32 개통',
        detail: '강북횡단선 ’26 제3차 도시철도망 계획 포함 재추진 및 노후 지하철 20개역 환경개선.',
      },
      {
        id: 'db-dev-models',
        category: '재정·제도',
        name: '성장거점형(1,300%) · 성장잠재권 활성화(간선 35m↑)',
        budgetOrScale: '일반상업 최대 1,300% · 공공기여 30% 완화',
        timeline: '성장잠재권 ’26.4 시행 · 성장거점형 ’26.6 공모',
        detail: '도봉로·동일로 등 폭 35m 이상 비역세권 간선도로 인센티브 및 6개 자치구 공공기여 30%.',
      },
    ],
    tripleOverlapSummary:
      '창동·상계(G3 광역도심·NEW 정비가능구역)와 청량리·왕십리(동북선·동부간선·동대문 공공기여 30%)가 3층 레이어 핵심 중첩 축을 형성합니다.',
  },
  seobuk: {
    planName: '다시, 강북 전성시대 2.0 + G3 상암·수색 광역도심',
    budgetLabel: '강북 2.0 총 16조 원 공유',
    budgetBreakdown: '강북 2.0 교통·산업 투자 + 은평·서대문 역세권 공공기여 30% 완화 병행',
    headline: '상암 DMC 랜드마크(’26 매각)·서부면허시험장(7.6만㎡)·강북지하도시고속도로 성산 기점 혁신',
    g3MetroCoreIds: ['sangam-susaek'],
    stationRelaxationDistricts: ['은평구', '서대문구'],
    stationRelaxationNote:
      '서북권 3개 자치구 중 은평구·서대문구 2개구가 공공기여 50%→30% 완화 대상이며, 통일로 등 폭 35m 이상 간선도로변은 성장잠재권 활성화사업(’26.4)도 적용됩니다.',
    projects: [
      {
        id: 'sb-dmc',
        category: '산업·일자리',
        name: '상암 DMC 랜드마크 부지 매각',
        budgetOrScale: '데이터·M&E(미디어·엔터) 신성장 랜드마크',
        timeline: '’26.上 매각공고 → ’26.下 우선협상자 선정',
        detail: '상암 일대 데이터 기반 미래산업과 직·주·락 복합 랜드마크 조성으로 서북권 성장 견인.',
      },
      {
        id: 'sb-license',
        category: '산업·일자리',
        name: '서부운전면허시험장 부지 복합개발',
        budgetOrScale: '가용부지 7.6만㎡ 첨단산업 거점',
        timeline: '’26년 지구단위계획 수립',
        detail: '노후 운전면허시험장 축소·재배치를 통해 개발 가용지를 확보해 DMC와 연계 개발.',
      },
      {
        id: 'sb-highway',
        category: '교통',
        name: '강북횡단 지하도시고속도로 (성산IC 기점) & 서부선·강북횡단선',
        budgetOrScale: '성산IC~신내IC 20.5km · 왕복 6차로 지하화',
        timeline: '’26 정책협의체 · 제3차 도시철도망 재추진',
        detail: '내부순환 고가 철거 및 홍제천 복원으로 서대문·은평·마포 정주환경과 광역접근성 혁신.',
      },
      {
        id: 'sb-tongillo',
        category: '재정·제도',
        name: '통일로 성장잠재권 활성화 & 은평·서대문 공공기여 30%',
        budgetOrScale: '폭 35m 이상 간선변 인센티브 · 공공기여 30%',
        timeline: '’26.4 성장잠재권 · ’26.5 역세권 운영기준 시행',
        detail: '비역세권 간선축 활성화와 은평·서대문 비중심지 역세권 일반상업 상향으로 민간개발 촉진.',
      },
    ],
    tripleOverlapSummary:
      '상암·수색이 G3 4대 광역도심으로 지정되어 서북권 실행 모멘텀을 주도하며, 연신내·불광과 신촌은 Layer 2 정비가능구역 + 은평·서대문 공공기여 30% 완화의 직접 수혜를 받습니다.',
  },
  seonam: {
    planName: '서남권 대개조 2.0 + G3 가산·구로 광역도심',
    budgetLabel: '7조 3천억 원 집중 투자',
    budgetBreakdown: '교통·산업·주거·녹지 4대 전략 7.3조 + 서부트럭터미널(1.94조)·공영주차장(1,500억+) 민간투자 유치',
    headline: '4개 철도·남부순환지하도로·마곡/온수/G밸리·신통84/모아37(7.3만호)·제2세종문화회관',
    g3MetroCoreIds: ['gasan-guro'],
    stationRelaxationDistricts: ['강서구', '구로구', '금천구'],
    stationRelaxationNote:
      '서남권 7개 자치구 중 강서·구로·금천 3개구가 역세권 공공기여 50%→30% 완화 대상이며, 준공업지역 혁신 및 온수역 역세권활성화사업과 결합해 민간사업성이 크게 높아집니다.',
    projects: [
      {
        id: 'sn-rail-road',
        category: '교통',
        name: '4대 신규 철도 & 남부순환지하도로·국회대로·서부간선',
        budgetOrScale: '남부순환 15km · 국회대로 4.1km · 서부간선 5차로',
        timeline: '강남~강서 70분→40분 단축 추진',
        detail: '강북횡단선·목동선·서부선·난곡선 조속 추진 및 신림~봉천터널 연계 서남권 지하고속도로 완성.',
      },
      {
        id: 'sn-industry',
        category: '산업·일자리',
        name: '마곡·G밸리·온수산단 3대 산단 & 저이용부지 대개조',
        budgetOrScale: '서부트럭터미널 1.94조(10.4만㎡) · 지산 119곳 지원 30%',
        timeline: '’26~’30 산단 재구조화·공간혁신 선도',
        detail: '마곡 피지컬AI·R&D센터 4개소, G밸리 교학사/마리오 복합화, 금천 공군부대·동여의도 주차장·온수 기술인재사관학교(연 500명)·고척 서울 테크 스페이스·관악S밸리·김포공항 혁신지구.',
      },
      {
        id: 'sn-housing',
        category: '주거·정비',
        name: '신속통합기획 84곳 · 모아타운 37곳 · 가양/등촌 통합정비',
        budgetOrScale: '’30년까지 약 73,000호 착공 · 양육친화 580세대',
        timeline: '신통 36곳 구역지정 완료 · ’30년 7.3만 호 착공',
        detail: '모아주택 11,996세대, 가양·등촌 39,792세대 통합정비, 당산·남부여성발전센터 아이사랑홈 580세대, 개봉·개화산 공영주차장 시니어타운(민자 1,500억+).',
      },
      {
        id: 'sn-green-culture',
        category: '녹색·문화',
        name: '제2세종문화회관(여의도) & 서울초록길 48.4km·수변복원',
        budgetOrScale: '서울초록길 48.4km(’27) · 여의도공원 랜드마크',
        timeline: '서울초록길 ’27 완료 · 제2세종문화회관 ’30 개관',
        detail: '안양천·도림천 수변활력거점, 봉천천·도림천2지류 생태복원, 가산·신목동·마곡나루 펀스테이션, G밸리 옥외광고물 특정구역.',
      },
    ],
    tripleOverlapSummary:
      '여의도·영등포(국제금융·제2세종문화회관·동여의도 사전협상)와 가산·구로(G3 4대 광역도심·G밸리·공군부대·구로/금천 공공기여 30%)가 서남권 양대 3중 중첩 거점입니다.',
  },
  dongnam: {
    planName: 'G3 서울플랜 글로벌 코어 + 고덕·강일 신규 광역도심',
    budgetLabel: 'G3 총 86.1조 중 글로벌·동부축 핵심',
    budgetBreakdown: '영동대로·잠실 MICE·경부간선 민간·공공 복합투자 + 고덕·강일 4대 광역도심 집중 육성',
    headline: '고덕·강일 G3 광역도심 격상 + 강남·잠실 2025.11 정비가능구역 NEW & 국제교류복합지구 가속',
    g3MetroCoreIds: ['godeok-gangil'],
    stationRelaxationDistricts: [],
    stationRelaxationNote:
      '서초·강남·송파·강동 4개 자치구는 전 역세권(325개소) 일반상업지역 상향 확대 대상이나, 평균 공시지가 60% 초과로 공공기여 30% 완화(11개구) 대상에는 해당하지 않습니다. 사전협상 공공기여 현금은 광역 비중 70%로 강북 균형발전 재원에 활용됩니다.',
    projects: [
      {
        id: 'dn-godeok-gangil',
        category: '산업·일자리',
        name: '고덕·강일 G3 4대 광역도심 집중 육성',
        budgetOrScale: '동남권 균형발전·일자리 핵심 광역도심',
        timeline: '’26~’30 G3 서울플랜 핵심 실행축',
        detail: '고덕비즈밸리·강동 첨단업무단지와 9호선 연장·강일 환승거점을 결합해 동부권 자족도심으로 격상.',
      },
      {
        id: 'dn-mice-gb',
        category: '산업·일자리',
        name: '영동대로 복합환승센터·GBC·잠실 스포츠·MICE',
        budgetOrScale: '국제교류복합지구 글로벌 비즈니스 코어',
        timeline: '’26~’30 단계별 착공·완공 가속',
        detail: 'GTX-A/C 삼성역 환승센터와 잠실 MICE·탄천 수변 재편으로 세계 3대 글로벌 도시 경쟁력 완성.',
      },
      {
        id: 'dn-gyeongbu-dongbu',
        category: '교통',
        name: '동부간선 지하화(대치IC 연결) & 경부간선도로 입체화',
        budgetOrScale: '동부간선 월릉교~영동대로 12.5km 공사 중',
        timeline: '동부간선 1단계 ’29 준공 · 경부간선 단계별 추진',
        detail: '동부간선 지하화로 강남~동북권 20분 단축, 고속버스터미널 등 사전협상 공공기여로 광역재원 확충.',
      },
      {
        id: 'dn-housing-g3',
        category: '주거·정비',
        name: '신속통합기획 2.0 · 강남/잠실 정비가능구역 NEW 연계',
        budgetOrScale: '상업지역 주거비율 90% · 시니어주택 +200%',
        timeline: '’26~’30 계획적 정비 및 도심형 복합공급',
        detail: '압구정·반포·잠실·개포·명일 정비와 강남·잠실·천호길동 도시정비형 재개발의 이원화 추진.',
      },
    ],
    tripleOverlapSummary:
      '강남(3도심·NEW)·잠실(7광역·NEW)과 천호·길동↔고덕·강일(정비가능구역 + G3 4대 광역도심 축)이 동남권 3중 호재 축을 구성합니다.',
  },
};

/**
 * 5대 권역 3개 레이어 종합 스코어카드 (5점 만점 + 실거주 vs 투자 2단 전략)
 */
export const REGION_SCORECARDS: Record<RegionId, RegionalScorecard> = {
  dosim: {
    spatialHierarchy: 5.0,
    redevFeasibility: 4.1,
    policyMomentum: 4.5,
    rationale: {
      spatial: '서울도심(3도심) + 용산(3도심급 국가상징거점) 최상위 위계',
      feasibility: '용산·동대문 정비가능구역 + 세운 개방형녹지/건폐율 60% 완화 (지가 높아 보정계수는 1.0)',
      momentum: '강북 2.0 16조 공유 · 서울역 북부역세권(’29.6) · 세운 녹지(’26) · 용산서울코어',
    },
    strategySplit: {
      endUserHeadline: '직주근접·국가상징 녹지축 수혜, 높은 진입장벽 고려',
      endUserPoints: [
        '광화문·서울역·용산 도보/초역세권 업무 직결성과 세운~남산~용산공원 녹지 프리미엄',
        '고가 진입 구간으로 단기 주거 쾌적성(공사·소음)과 토지거래허가 실거주 요건 점검',
      ],
      investorHeadline: '초희소 도심 정비·용산 앵커 자산의 장기 우량 보유 전략',
      investorPoints: [
        '공시지가가 높아 보정계수보다 ‘도시정비형 재개발(개방형녹지·주거비율 90%·높이 완화)’에 집중',
        '서울역 북부역세권(’29 준공)·용산서울코어 마일스톤 연동 한강로·세운·신설동 선별',
      ],
    },
  },
  dongbuk: {
    spatialHierarchy: 4.1,
    redevFeasibility: 4.9,
    policyMomentum: 5.0,
    rationale: {
      spatial: '청년첨단 혁신축 2광역(청량리·창동) · 3지역(성수·망우·미아)',
      feasibility: '보정계수 최대(2.0 근접) + 6개 자치구 역세권 공공기여 30% + 창동·상계 NEW',
      momentum: '강북 2.0 16조 핵심 수혜 · G3 창동·상계 · S-DBC/서울아레나/동북선/삼표 착공 가시화',
    },
    strategySplit: {
      endUserHeadline: '교통·문화 체감 변화가 가장 빠른 가성비 갈아타기 권역',
      endUserPoints: [
        '’27년 동북선 개통·서울아레나 개관, ’29년 동부간선 지하화로 강남·도심 접근성 실질 단축',
        '성수·광운대·청량리 신축 생활권과 상계·중계 노후택지 사이 예산별 선택 폭 넓음',
      ],
      investorHeadline: '보정계수 2.0 + 강북 16조 + 공공기여 30% 정책 레버리지 극대화',
      investorPoints: [
        '노원·도봉·강북·성북·중랑·동대문은 보정계수와 역세권 공공기여 30% 이중 수혜',
        '창동·상계(S-DBC), 청량리(GTX-B/C), 광운대(’28.12), 성수(삼표 ’26.12) 앵커 인접지 우선',
      ],
    },
  },
  seobuk: {
    spatialHierarchy: 4.0,
    redevFeasibility: 4.2,
    policyMomentum: 4.4,
    rationale: {
      spatial: '감성문화축(상암·수색) + 마포·공덕 직주근접 코어',
      feasibility: '연신내·신촌 정비가능구역 + 은평·서대문 공공기여 30% 완화 & 보정계수 유리',
      momentum: 'G3 상암·수색 광역도심 · DMC 랜드마크(’26 매각) · 서부면허시험장(7.6만㎡) · 성산 지하도로',
    },
    strategySplit: {
      endUserHeadline: '마포·서대문 탄탄한 도심 직주근접 + 은평 GTX-A 체감',
      endUserPoints: [
        '마포·공덕은 3대 업무지구 15분 접근성, 연신내·불광은 GTX-A로 도심·강남 직결',
        '강북지하도시고속도로(성산IC) 추진 시 내부순환 고가 철거·홍제천 복원 주거환경 개선',
      ],
      investorHeadline: '상암·수색 유휴부지 가시화 + 은평·서대문 저평가 정비 선점',
      investorPoints: [
        '은평·서대문은 역세권 공공기여 30%와 통일로 성장잠재권(’26.4) 인센티브 동시 활용 가능',
        'DMC 랜드마크 ’26.下 우협 선정과 북아현·수색증산·불광 정비 속도 차별화 체크',
      ],
    },
  },
  seonam: {
    spatialHierarchy: 4.6,
    redevFeasibility: 4.7,
    policyMomentum: 4.9,
    rationale: {
      spatial: '6개 중심지(여의도 3도심 · 마곡/가산 2광역 · 목동/봉천/사당 3지역) 최다 포진',
      feasibility: '영등포·가산·봉천·사당 정비가능구역 + 강서·구로·금천 보정계수·공공기여 30%',
      momentum: '서남권 대개조 2.0(7.3조) · G3 가산·구로 · 신통84/모아37(7.3만호) · 제2세종문화회관',
    },
    strategySplit: {
      endUserHeadline: '여의도·마곡·G밸리 풍부한 일자리 + 녹지·문화 그린 프리미엄',
      endUserPoints: [
        '여의도·목동·마곡 핵심 주거와 서울초록길 48.4km·제2세종문화회관(’30)으로 문화 인프라 보강',
        '남부순환지하도로·신림~봉천터널(강남~강서 70→40분) 및 4개 신규 철도 추진 수혜',
      ],
      investorHeadline: '상급지(여의도·목동 재건축)와 저평가 레버리지(G밸리·강서/구로/금천) 이원화',
      investorPoints: [
        '여의도·목동은 35층 폐지·초고층 스카이라인 희소성, 강서·구로·금천은 보정계수·공공기여 30% 집중',
        '신통기획 84곳·가양/등촌(3.9만 세대)·서부트럭터미널(1.94조)·공군부대 선도 구역 선별',
      ],
    },
  },
  dongnam: {
    spatialHierarchy: 5.0,
    redevFeasibility: 3.7,
    policyMomentum: 4.7,
    rationale: {
      spatial: '강남(3도심) · 잠실(7광역) · 미래융합 혁신축 대한민국 최강 업무·주거 위계',
      feasibility: '강남·잠실 2025.11 정비가능구역 NEW (단, 높은 지가로 보정계수 1.0 · 공공기여 완화 제외)',
      momentum: 'G3 고덕·강일 광역도심 신규 격상 · 영동대로/GBC/잠실 MICE · 동부간선 지하화(’29)',
    },
    strategySplit: {
      endUserHeadline: '대체 불가한 일자리·학군·인프라, 고덕·강일 대안 부상',
      endUserPoints: [
        '강남·서초·송파 초격차 인프라에 더해 고덕·강일이 G3 광역도심·고덕비즈밸리로 자족성 확보',
        '동부간선 지하화(대치IC)와 9호선 연장(강동)으로 동남권 내외부 교통 흐름 개선',
      ],
      investorHeadline: '초고층 한강변 재건축 + 강남·잠실 상업 정비 + 고덕·강일 정책 격상',
      investorPoints: [
        '주택 재건축은 보정계수 수혜가 없으므로 대지지분·35층 폐지·한강 조망 희소성에 집중',
        '강남·잠실 NEW 정비가능구역(주거비율 90%)과 G3 신규 광역도심 고덕·강일/천호·길동 축 주목',
      ],
    },
  },
};

/**
 * 전체 서울 개요용 종합 스코어카드
 */
export const SEOUL_OVERVIEW_SCORECARD: RegionalScorecard = {
  spatialHierarchy: 4.7,
  redevFeasibility: 4.4,
  policyMomentum: 4.8,
  rationale: {
    spatial: '2040 3도심·7광역·12지역 + 4대 혁신축 → G3 4대 광역도심으로 진화',
    feasibility: '정비가능구역 14곳(NEW 3) + 보정계수(1.0~2.0) + 11개구 역세권 공공기여 30%',
    momentum: 'G3 서울플랜 86.1조 (강북 2.0 16조 · 서남 2.0 7.3조 · 신통 2.0 31만 호)',
  },
  strategySplit: {
    endUserHeadline: '교통 착공·개통 가시권(’27~’30)과 녹지·수변 체감 거점 우선',
    endUserPoints: [
      '동북선·서울아레나(’27), 동부간선 지하화·서울역 북부(’29), 제2세종문화회관(’30) 등 실체적 완공 시점 체크',
      '직주근접 핵심지(도심·강남·여의도)와 합리적 자족거점(마곡·고덕강일·광운대·상암) 비교',
    ],
    investorHeadline: '3층 레이어 중첩 거점(8+1) 중심 옥석 가리기',
    investorPoints: [
      '비강남권(노도강·금관구·은평·중랑)은 보정계수 2.0 + 공공기여 30% + 23.3조 재정투입 3중 수혜',
      '핵심지(용산·여의도·강남·잠실)는 정비가능구역 NEW·35층 폐지·MICE 랜드마크 희소성 집중',
    ],
  },
};

/**
 * 22개 중심지별 Layer 3 실행정보 및 3중 중첩(Triple-Overlap) 근거
 */
export const HUB_LAYER3_INFO: Record<string, HubLayer3Info> = {
  'seoul-dosim': {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 도심권',
    budgetTag: '강북 16조 공유',
    keyExecutionProjects: [
      '서울역 북부역세권(최고 39층 5개동·2,000명 MICE, ’24.11 착공→’29.6 준공)',
      '세운지구 남북녹지축(종묘~퇴계로 13.6만㎡ 녹지, ’26 세운광장 녹지화 준공)',
      '성장거점형 복합개발(일반상업 최대 1,300%, ’26.6 공모)',
    ],
    timelineHighlight: '’26 세운광장 준공 · ’29.6 서울역 북부역세권 준공',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '325개 전역 일반상업 상향 확대 적용(종로·중구 공시지가 60% 초과로 공공기여 30% 완화 제외)',
  },
  yongsan: {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 용산서울코어',
    budgetTag: '강북 16조 · 3중 중첩',
    keyExecutionProjects: [
      '용산서울코어(용산국제업무지구): 글로벌 비즈니스·첨단기술·자연 입체 융합 거점',
      '성장거점형 복합개발(광역중심·환승역세권 반경 500m 최대 1,300%) 적용 가능',
      '경부선 지하화·GTX-B·신분당선 연계 국가상징공간 실행 가속',
    ],
    timelineHighlight: '’26~’30 용산서울코어 본격 실행 · GTX-B 연계',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '325개 전역 일반상업 상향 확대 적용(용산구 공공기여 30% 완화 제외)',
    tripleOverlapReason: {
      layer1: '3도심에 준하는 국가상징거점 · 국제경쟁 혁신축 핵심 결절',
      layer2: '도시정비형 재개발 정비가능구역 14곳 (광역중심) · 개방형녹지/주거비율 90% 완화',
      layer3: '강북 전성시대 2.0(16조) 도심권 앵커 ‘용산서울코어’ & 성장거점형 복합개발(1,300%)',
      synergyVerdict: '서울 최상위 공간 위계에 정비사업 룰 완화와 용산서울코어 실행력이 결합된 국가대표 3중 수혜지',
    },
  },
  dongdaemun: {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 도심권',
    budgetTag: '강북 16조 공유',
    keyExecutionProjects: [
      '세운~DDP~청계천 도심 녹지·창조산업축 연계 활성화',
      '노후 지하철 20개역 환경개선 및 환승역세권 성장거점형 복합개발(’26.6)',
      '신설동(동대문구 접경) 일대 역세권 공공기여 30% 완화 연계 검토',
    ],
    timelineHighlight: '’26.6 성장거점형 공모 · 노후역사 환경개선 추진',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '중구·종로구 구간은 공공기여 30% 제외(인접 동대문구 신설동 구간은 30% 완화 해당)',
  },
  'cheongnyangni-wangsimni': {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 동북 핵심환승',
    budgetTag: '강북 16조 · 3중 중첩',
    keyExecutionProjects: [
      '동북선(왕십리~상계, 총사업비 1조 7,228억 원, ’27년 개통 목표)',
      '동부간선도로 지하화(월릉교~대치 1단계 ’29년 준공, 동남~동북 20분 단축)',
      '광역중심·환승역세권 성장거점형 복합개발(용적률 최대 1,300%) & 동대문구 공공기여 30% 완화',
    ],
    timelineHighlight: '’27 동북선 개통 · ’29 동부간선 지하화 준공',
    stationRelaxationApplies: true,
    stationRelaxationDetail: '동대문구(청량리권) 공공기여 50%→30% 완화 11개 자치구 포함 (성동구 왕십리는 제외)',
    tripleOverlapReason: {
      layer1: '청년첨단 혁신축 7광역중심 · GTX-B/C·KTX 강북 최강 철도 허브',
      layer2: '도시정비형 재개발 정비가능구역 14곳 (광역중심) + 동대문구 사업성 보정계수 유리',
      layer3: '강북 2.0(16조) 동북선(1.72조·’27)·동부간선 지하화(’29)·성장거점 1,300%·동대문 공공기여 30%',
      synergyVerdict: '2027~2029년 교통 개통 가시성과 동대문구 정비·역세권 완화가 겹치는 강북 최상위 환승 수혜지',
    },
  },
  'changdong-sanggye': {
    isG3MetroCore: true,
    g3MetroCoreName: '창동·상계',
    planBadge: 'G3 4대 광역도심 · 강북 2.0',
    budgetTag: '강북 16조 · 3중 중첩',
    keyExecutionProjects: [
      'G3 서울플랜 4대 광역도심 집중 육성 · S-DBC(’26.9 산단 지정, 800여 기업·생산유발 5.9조)',
      '서울아레나(2만8천 석, 공정률 53%, ’27.上 개관·연 270만 명·관광특구 육성)',
      '동북선(’27 개통)·우이신설연장선(4,690억, ’26 착공/’32 개통)·동부간선 지하화(’29)',
      '도봉로·동일로 성장잠재권 활성화(’26.4) + 노원·도봉 역세권 공공기여 30% 완화',
    ],
    timelineHighlight: '’26.9 S-DBC 지정 · ’27.上 서울아레나/동북선 · ’29 동부간선',
    stationRelaxationApplies: true,
    stationRelaxationDetail: '노원구·도봉구 모두 서울시 공시지가 60% 이하 11개 자치구 해당 (공공기여 50%→30%)',
    tripleOverlapReason: {
      layer1: '청년첨단 혁신축 7광역중심 · GTX-C·창동차량기지 초대형 가용지',
      layer2: '2025.11 정비가능구역 NEW 편입 + 서울 최고 수준 사업성 보정계수(2.0 근접)',
      layer3: 'G3 4대 광역도심 · 강북 2.0(16조) · S-DBC/서울아레나/동북선 · 노원/도봉 공공기여 30%',
      synergyVerdict: 'L1·L2(NEW+보정계수)·L3(G3 광역도심+16조) 모든 정책 카드가 최대치로 집결한 3중 중첩 최선호 거점',
    },
  },
  seongsu: {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 3대 사전협상',
    budgetTag: '삼표 기여 6천억',
    keyExecutionProjects: [
      '삼표 레미콘 부지 79층 초고층 복합시설(’26.12 착공 목표, 공공기여 약 6천억 원·유니콘 창업허브)',
      '동부간선 지하화(영동대로 연결) 및 성수 전략정비구역·준공업 복합고도화',
      '325개 전역 역세권 일반상업 상향 및 성장거점형 복합개발 연계',
    ],
    timelineHighlight: '’26.12 삼표 레미콘 부지 착공 목표',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '성동구는 325개 전역 일반상업 상향 적용(공시지가 60% 초과로 공공기여 30% 완화 제외)',
  },
  mangu: {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 동북 관문',
    budgetTag: '강북 16조 · 기여 30%',
    keyExecutionProjects: [
      '강북횡단 지하도시고속도로(신내IC 종점, 20.5km, 묵동천 복원) · 동부간선 지하화(’29)',
      '면목선 추진 및 중랑구 노후 지하철 역사 환경개선·동일로 성장잠재권 활성화(’26.4)',
      '중랑구 역세권 공공기여 50%→30% 완화 및 모아주택/신통기획 2.0 가속',
    ],
    timelineHighlight: '’26.4 성장잠재권 시행 · ’26.5 공공기여 30% · ’29 동부간선',
    stationRelaxationApplies: true,
    stationRelaxationDetail: '중랑구는 11개 공공기여 완화 자치구 포함 (50%→30%)',
  },
  mia: {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 동북2권',
    budgetTag: '강북 16조 · 기여 30%',
    keyExecutionProjects: [
      '동북선(미아사거리 경유, 1조 7,228억, ’27 개통) · 강북횡단선 재추진 · 우이신설연장선(’26 착공)',
      '도봉로 등 폭 35m 이상 간선도로변 성장잠재권 활성화사업(’26.4)',
      '강북·성북구 역세권 공공기여 50%→30% 완화 및 신통기획 2.0/모아타운 확대',
    ],
    timelineHighlight: '’26.4 성장잠재권 · ’27 동북선 개통',
    stationRelaxationApplies: true,
    stationRelaxationDetail: '강북구·성북구 모두 11개 공공기여 완화 자치구 포함 (50%→30%)',
  },
  'sangam-susaek': {
    isG3MetroCore: true,
    g3MetroCoreName: '상암·수색',
    planBadge: 'G3 4대 광역도심 · 강북 2.0',
    budgetTag: '강북 16조 · G3 광역도심',
    keyExecutionProjects: [
      'G3 서울플랜 4대 광역도심 집중 육성(서북권 균형발전·일자리 핵심)',
      '상암 DMC 랜드마크 부지 매각(’26.上 매각공고 → ’26.下 우선협상자 선정)',
      '서부운전면허시험장 부지(7.6만㎡) ’26년 지구단위계획 수립 및 첨단산업 거점 조성',
      '강북횡단 지하도시고속도로(성산IC 기점 20.5km) · 강북횡단선 재추진',
    ],
    timelineHighlight: '’26.上 DMC 공고 · ’26.下 우협 선정 · ’26 면허시험장 계획',
    stationRelaxationApplies: true,
    stationRelaxationDetail: '수색(은평구) 구간 공공기여 50%→30% 완화 적용 (상암 마포구 구간은 제외)',
  },
  'yeonsinnae-bulgwang': {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 서북 거점',
    budgetTag: '은평 공공기여 30%',
    keyExecutionProjects: [
      '통일로(폭 35m 이상) 성장잠재권 활성화사업(’26.4 시행) 직접 수혜',
      '은평구 전 역세권 일반상업 상향 + 공공기여 50%→30% 완화(’26.5)',
      '서부선·강북횡단선 연계 및 신통기획 2.0·청년미래타운 거점화',
    ],
    timelineHighlight: '’26.4 통일로 성장잠재권 · ’26.5 공공기여 30% 시행',
    stationRelaxationApplies: true,
    stationRelaxationDetail: '은평구는 11개 공공기여 완화 자치구 포함 (50%→30%)',
  },
  sinchon: {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 대학·청년축',
    budgetTag: '서대문 공공기여 30%',
    keyExecutionProjects: [
      '서부선 경전철 추진·강북횡단 지하도시고속도로 홍제천 복원 연계',
      '서대문구 역세권 공공기여 50%→30% 완화 및 G3 청년미래타운 복합거점',
      '성장거점형 복합개발(환승역세권 반경 500m 최대 1,300%) 적용 검토',
    ],
    timelineHighlight: '’26.5 공공기여 30% · ’26.6 성장거점형 공모',
    stationRelaxationApplies: true,
    stationRelaxationDetail: '서대문구는 11개 공공기여 완화 자치구 포함 (50%→30%)',
  },
  'mapo-gongdeok': {
    isG3MetroCore: false,
    planBadge: '강북 2.0 · 서북 업무축',
    budgetTag: '강북 16조 공유',
    keyExecutionProjects: [
      '공덕 4중 환승역세권 성장거점형 복합개발(반경 500m 최대 1,300%) 적용 가능',
      '강북횡단 지하도시고속도로(성산 연계) 및 마포 한강 수변·업무 고도화',
      '325개 전역 역세권 일반상업 상향 및 신통기획 2.0 도심 직주근접 공급',
    ],
    timelineHighlight: '’26.6 성장거점형 복합개발 운영기준·공모',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '마포구는 325개 전역 일반상업 상향 적용(공시지가 60% 초과로 공공기여 30% 완화 제외)',
  },
  'yeouido-yeongdeungpo': {
    isG3MetroCore: false,
    planBadge: '서남권 대개조 2.0 · 도심 코어',
    budgetTag: '서남 7.3조 · 3중 중첩',
    keyExecutionProjects: [
      '여의도공원 ‘제2세종문화회관’ 건립(2030년 개관 목표) 및 여의도공원 재구조화',
      '동여의도 주차장 부지 사전협상(여의도 금융중심지 고도화 개발)',
      '국회대로 지하화(7.6km 중 4.1km 지하차도+상부 테마공원) · 서부선 추진',
      '당산공영주차장 양육친화주택(아이사랑홈) 및 준공업지역 혁신',
    ],
    timelineHighlight: '’26~’30 동여의도 사전협상·국회대로 지하화 · ’30 제2세종문화회관',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '영등포구는 325개 전역 일반상업 상향 적용(공시지가 60% 초과로 공공기여 30% 완화 제외)',
    tripleOverlapReason: {
      layer1: '3도심(국제금융중심지) · 국제경쟁 혁신축 핵심 한강 글로벌 코어',
      layer2: '영등포 도심 정비가능구역 14곳 · 준공업 산업복합형 용적률 400%/상한 2배',
      layer3: '서남권 대개조 2.0(7.3조) 제2세종문화회관(’30)·동여의도 사전협상·국회대로 지하화',
      synergyVerdict: '3도심 금융 위계와 영등포 준공업 정비 룰, 서남권 7.3조 문화·교통 투자가 결합된 한강 서부 3중 수혜지',
    },
  },
  magok: {
    isG3MetroCore: false,
    planBadge: '서남권 대개조 2.0 · R&D 거점',
    budgetTag: '서남 7.3조 · 강서 기여 30%',
    keyExecutionProjects: [
      '마곡산업단지 유보지 복합용지 전환(피지컬AI 거점) + 마곡형 R&D센터 4개소 건립',
      '김포공항 혁신지구 및 주변 고도지구 완화 · 마곡나루역 펀스테이션(서울식물원 러닝 거점)',
      '남부순환지하도로(개화동 기점 15km, 강남~강서 70→40분) · 가양/등촌 39,792세대 통합정비',
      '개화산역 공영주차장 민자 복합개발(행정복합·시니어타운) & 강서구 공공기여 30% 완화',
    ],
    timelineHighlight: '’26~’30 마곡 R&D 4개소 · 가양/등촌 통합정비 · 남부순환지하도로',
    stationRelaxationApplies: true,
    stationRelaxationDetail: '강서구는 11개 공공기여 완화 자치구 포함 (50%→30%)',
  },
  'gasan-daerim': {
    isG3MetroCore: true,
    g3MetroCoreName: '가산·구로',
    planBadge: 'G3 4대 광역도심 · 서남권 2.0',
    budgetTag: '서남 7.3조 · 3중 중첩',
    keyExecutionProjects: [
      'G3 서울플랜 4대 광역도심(가산·구로) 집중 육성 · G밸리 국가산단계획 전면 재정비',
      '교학사·마리오아울렛 특별계획구역 복합개발 · 지산 119곳 지원시설 15~20%→30% 확대 · 옥외광고물 특정구역',
      '금천 공군부대 공간혁신구역 선도사업(컴팩트시티) · 온수산단/기술인재사관학교(연 500명)·고척 서울 테크 스페이스',
      '가산디지털단지역 펀스테이션·G밸리 가로숲/공유정원 · 구로/금천 역세권 공공기여 30% 완화',
    ],
    timelineHighlight: '’26~’30 G밸리 재정비·공군부대 선도·서남권 7.3만호 착공',
    stationRelaxationApplies: true,
    stationRelaxationDetail: '구로구·금천구 모두 11개 공공기여 완화 자치구 포함 (50%→30%)',
    tripleOverlapReason: {
      layer1: '국제경쟁 혁신축 7광역중심 · G밸리 첨단IT 융복합 산업 거점',
      layer2: '정비가능구역 14곳(광역중심) + 구로·금천 사업성 보정계수 최상위 + 준공업 혁신',
      layer3: 'G3 4대 광역도심(가산·구로) · 서남권 2.0(7.3조) · G밸리/공군부대/온수 · 공공기여 30%',
      synergyVerdict: '창동·상계와 함께 서울 양대 비강남 3중 호재 핵심 거점으로, 산업·정비·제도 완화가 동시에 폭발하는 지역',
    },
  },
  mokdong: {
    isG3MetroCore: false,
    planBadge: '서남권 대개조 2.0 · 서남1권',
    budgetTag: '서부트럭 1.94조',
    keyExecutionProjects: [
      '서부트럭터미널(10.4만㎡) 도시첨단물류단지(민간투자 약 1조 9,400억 원 · 신정체육센터·복합문화)',
      '목동운동장·유수지 스포츠·문화·업무 복합화 · 목동선/강북횡단선 조속 추진',
      '국회대로 지하화(4.1km 지하차도+상부 테마공원) · 서부간선 5차로 확장 · 신목동역 펀스테이션',
    ],
    timelineHighlight: '’26~’30 서부트럭터미널 착공·국회대로 상부공원·목동 재건축',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '양천구는 325개 전역 일반상업 상향 적용(공시지가 60% 초과로 공공기여 30% 완화 제외)',
  },
  bongcheon: {
    isG3MetroCore: false,
    planBadge: '서남권 대개조 2.0 · 관악S밸리',
    budgetTag: '서남 7.3조 공유',
    keyExecutionProjects: [
      '남부순환지하도로(개화동~신림동 15km) + 신림~봉천터널 연계 서남권 지하고속도로 완성',
      '서부선·난곡선 조속 추진 · 관악S밸리 벤처창업거점 고도화',
      '봉천천·도림천2지류(신림1·2구역 연계) 생태하천 복원 · 관악산 자연휴양림·서울초록길',
    ],
    timelineHighlight: '’26~’30 신림~봉천터널·봉천천 복원·서부선 추진',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '관악구는 325개 전역 일반상업 상향 적용(공공기여 30% 완화 11개구 외)',
  },
  'sadang-isu': {
    isG3MetroCore: false,
    planBadge: '서남권 대개조 2.0 · 남부 관문',
    budgetTag: '서남 7.3조 공유',
    keyExecutionProjects: [
      '남부여성발전센터 부지 양육친화주택(아이사랑홈, 당산 포함 580세대) 조성',
      '남부순환지하도로·신림~봉천터널 연계 동서축 교통 분산 및 325개 역세권 상업 상향',
      '서남권 신속통합기획 84곳·모아타운 37곳(동작권 정비구역 포함) 가속',
    ],
    timelineHighlight: '’26~’30 신통기획·모아타운 착공 · 양육친화주택 건립',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '동작구는 325개 전역 일반상업 상향 적용(공공기여 30% 완화 11개구 외)',
  },
  gangnam: {
    isG3MetroCore: false,
    planBadge: 'G3 글로벌 코어 · 동남권',
    budgetTag: 'G3 86.1조 · 3중 중첩',
    keyExecutionProjects: [
      '영동대로 광역복합환승센터(GTX-A/C)·현대차 GBC 국제교류복합지구 완성 가속',
      '동부간선도로 지하화(월릉교~영동대로/대치IC 1단계 ’29년 준공)',
      '고속버스터미널 등 사전협상 공공기여 현금(광역 70%) 활용 광역 균형발전 선순환',
      '강남 도심 2025.11 정비가능구역 NEW 연계 상업지역 주거비율 90%·시니어주택 +200%',
    ],
    timelineHighlight: '’26~’30 영동대로·GBC 본격화 · ’29 동부간선 지하화 준공',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '강남·서초구는 325개 전역 일반상업 상향 적용(공공기여 30% 완화 제외)',
    tripleOverlapReason: {
      layer1: '3도심(국제업무중심지) · 미래융합 혁신축 핵심 코어',
      layer2: '2025.11 정비가능구역 NEW 편입(2035 노후도 89% · 평균 필지 630㎡) · 주거비율 90%',
      layer3: 'G3 서울플랜(86.1조) 글로벌 비즈니스 앵커 · 영동대로/GBC · 동부간선 지하화(’29)',
      synergyVerdict: '국내 최상위 업무 위계에 2025.11 정비가능구역 NEW 편입과 G3 글로벌 MICE 투자가 겹친 초격차 3중 거점',
    },
  },
  jamsil: {
    isG3MetroCore: false,
    planBadge: 'G3 MICE 코어 · 동남권',
    budgetTag: 'G3 86.1조 · 3중 중첩',
    keyExecutionProjects: [
      '잠실 스포츠·MICE 민간투자사업 및 한강·탄천 수변 복합공간 본격 추진',
      '2025.11 정비가능구역 NEW 편입에 따른 잠실 상업·준주거 고밀 복합정비 가속',
      '신속통합기획 2.0 연계 잠실 대단지 계획적 정비 및 325개 역세권 활성화',
    ],
    timelineHighlight: '’26~’30 잠실 MICE 착공 및 정비가능구역 통합마스터플랜',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '송파구는 325개 전역 일반상업 상향 적용(공공기여 30% 완화 제외)',
    tripleOverlapReason: {
      layer1: '미래융합 혁신축 7광역중심 · 국제교류복합지구 MICE 앵커',
      layer2: '2025.11 정비가능구역 NEW 편입(광역중심) · 개방형녹지/관광숙박 +100% 완화',
      layer3: 'G3 서울플랜(86.1조) 글로벌 MICE·스포츠 랜드마크 실행 가속',
      synergyVerdict: '국제교류복합지구 확장성과 2025.11 NEW 정비가능구역 지정이 맞물린 동남권 MICE 3중 수혜지',
    },
  },
  'suseo-munjeong': {
    isG3MetroCore: false,
    planBadge: 'G3 첨단·모빌리티 축',
    budgetTag: 'G3 86.1조 공유',
    keyExecutionProjects: [
      '수서역 환승센터 복합개발·수서차량기지 입체복합화·로봇 클러스터 조성',
      'GTX-A·SRT 결절 및 위례과천선·위례신사선 광역교통망 연계 실행',
      '신통기획 2.0 수서·일원·가락 노후단지 순차 정비 및 325개 역세권 상향',
    ],
    timelineHighlight: '’26~’30 수서역 환승센터·로봇 클러스터 추진',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '강남·송파구는 325개 전역 일반상업 상향 적용(공공기여 30% 완화 제외)',
  },
  'cheonho-gildong': {
    isG3MetroCore: false,
    planBadge: 'G3 고덕·강일 광역도심 연계축',
    budgetTag: 'G3 동부축 · 3중 중첩',
    keyExecutionProjects: [
      'G3 4대 광역도심 신규 지정 ‘고덕·강일’과 직결되는 동부 관문 상업·정비 축',
      '천호·성내 재정비촉진 및 천호대로·양재대로 역세권 고밀복합개발 가속',
      '9호선 연장(강동하남남양주선)·고덕비즈밸리 배후 주거 및 신통기획 2.0/모아주택 확대',
    ],
    timelineHighlight: '’26~’30 고덕·강일 G3 광역도심 연계 & 9호선 연장 추진',
    stationRelaxationApplies: false,
    stationRelaxationDetail: '강동구는 325개 전역 일반상업 상향 적용(공공기여 30% 완화 제외)',
    tripleOverlapReason: {
      layer1: '동남권 동부 관문 12지역중심 · 천호~고덕 한강 수변·업무 연계축',
      layer2: '도시정비형 재개발 정비가능구역 14곳(지역중심) · 일반상업 600→880%·주거 90%',
      layer3: 'G3 4대 광역도심 ‘고덕·강일’ 신규 지정 직접 연계 · 고덕비즈밸리·9호선 연장 모멘텀',
      synergyVerdict: '기존 14개 정비가능구역에 인접 고덕·강일의 G3 4대 광역도심 격상이 더해진 동남권 동부 3중 수혜 축',
    },
  },
};

/**
 * 3중 호재 중첩 핵심 거점 ID 목록 (8개 중심지 + 1개 G3 단독 광역도심 고덕·강일)
 */
export const TRIPLE_OVERLAP_HUB_IDS: readonly string[] = [
  'changdong-sanggye',
  'yongsan',
  'yeouido-yeongdeungpo',
  'gasan-daerim',
  'gangnam',
  'jamsil',
  'cheongnyangni-wangsimni',
  'cheonho-gildong',
] as const;

export const TRIPLE_OVERLAP_G3_STANDALONE_IDS: readonly string[] = ['godeok-gangil'] as const;

/**
 * 주요 중심지 개별 스코어카드 (나머지 중심지는 소속 권역 스코어카드 + 중심지 위계 보정으로 자동 계산)
 */
export const HUB_SCORECARD_OVERRIDES: Partial<Record<string, RegionalScorecard>> = {
  'changdong-sanggye': G3_METRO_CORE_MAP['changdong-sanggye'].scorecard,
  'gasan-daerim': G3_METRO_CORE_MAP['gasan-guro'].scorecard,
  'sangam-susaek': G3_METRO_CORE_MAP['sangam-susaek'].scorecard,
  yongsan: {
    spatialHierarchy: 5.0,
    redevFeasibility: 4.3,
    policyMomentum: 4.9,
    rationale: {
      spatial: '3도심에 준하는 국가상징거점 · 한강·국제경쟁 혁신축 심장',
      feasibility: '정비가능구역 14곳 · 한남/정비창 전면 정비 · 개방형녹지 완화',
      momentum: '강북 2.0 도심 앵커 용산서울코어 · GTX-B · 경부선 지하화 추진',
    },
    strategySplit: {
      endUserHeadline: '서울 최상위 입지·용산공원 조망, 장기 거주 가치 독보적',
      endUserPoints: [
        '광화문·여의도·강남 3대 도심을 모두 최단거리로 연결하는 유일무이한 중심 입지',
        '대규모 공사 기간과 높은 진입 비용·토지거래허가 실거주 요건 감안 필요',
      ],
      investorHeadline: '도심 유일 초대형 가용지(용산서울코어) + 정비가능구역 장기 보유',
      investorPoints: [
        '공시지가 보정계수보다 정비가능구역 용적률·초고층 스카이라인 희소성이 핵심',
        '한강로·정비창 전면·이촌·효창 등 용산서울코어 직접 수혜 구역 단계별 접근',
      ],
    },
  },
  'yeouido-yeongdeungpo': {
    spatialHierarchy: 4.9,
    redevFeasibility: 4.5,
    policyMomentum: 4.8,
    rationale: {
      spatial: '3도심(국제금융중심지) · 한강 글로벌 혁신코어',
      feasibility: '영등포 정비가능구역 14곳 + 35층 폐지 초고층 재건축 + 준공업 복합 400%',
      momentum: '서남권 2.0 7.3조 · 제2세종문화회관(’30) · 동여의도 사전협상 · 국회대로 지하화',
    },
    strategySplit: {
      endUserHeadline: '한강·여의도공원 문화 랜드마크와 최상위 금융 직주근접',
      endUserPoints: [
        '2030년 제2세종문화회관 개관과 국회대로 상부공원으로 문화·녹지 인프라 급상승',
        '여의도·영등포·당산·신길 등 예산대별 직주근접 주거 스펙트럼 다양',
      ],
      investorHeadline: '여의도 초고층 재건축 희소성 + 영등포/문래 준공업 용적률 레버리지',
      investorPoints: [
        '여의도는 금융특화·35층 폐지 초고층 재건축, 영등포는 정비가능구역·준공업 복합에 집중',
        'GTX-B·신안산선·서부선 환승 결절지 인접 상업·주거 복합 자산 중장기 유망',
      ],
    },
  },
  gangnam: {
    spatialHierarchy: 5.0,
    redevFeasibility: 4.2,
    policyMomentum: 4.7,
    rationale: {
      spatial: '대한민국 최강 국제업무 3도심 · 미래융합 혁신축 코어',
      feasibility: '2025.11 정비가능구역 NEW 편입(2035 노후도 89%) · 상업 주거비율 90%',
      momentum: 'G3 글로벌 허브 · 영동대로 복합환승/GBC · 동부간선 지하화(’29 대치IC)',
    },
    strategySplit: {
      endUserHeadline: '일자리·학군·교통 절대 우위, 한강변/역세권 최상급 거주',
      endUserPoints: [
        '영동대로 환승센터·동부간선 지하화(’29)로 광역 접근성 한 단계 더 강화',
        '재건축 이주·공사 시기조절과 토지거래허가 구역 여부를 사전 확인 필요',
      ],
      investorHeadline: '강남 NEW 정비가능구역 소규모 필지 통합 + 초고층 재건축 선별',
      investorPoints: [
        '평균 필지 630㎡ 노후 상업지구는 NEW 정비가능구역(주거 90%·시니어주택 +200%) 수혜',
        '주거 재건축은 보정계수 1.0 구간이므로 대지지분·입지 희소성이 확실한 핵심 단지만 선별',
      ],
    },
  },
  jamsil: {
    spatialHierarchy: 4.7,
    redevFeasibility: 4.3,
    policyMomentum: 4.7,
    rationale: {
      spatial: '국제교류복합지구 MICE 앵커 · 미래융합축 7광역중심',
      feasibility: '2025.11 정비가능구역 NEW 편입 · 관광숙박(+100%)/개방형녹지 완화',
      momentum: 'G3 잠실 스포츠·MICE 민간투자사업 · 한강·탄천 수변 거점화',
    },
    strategySplit: {
      endUserHeadline: '한강·석촌호수·올림픽공원 쾌적성과 강남 직결 대단지 생활권',
      endUserPoints: [
        '스포츠·전시·문화·쇼핑 인프라가 집약된 서울 최고 수준의 패밀리 실거주 환경',
        '잠실5단지·장미 등 대단지 정비 속도와 토지거래허가 변동성 체크 필요',
      ],
      investorHeadline: '2025.11 NEW 정비가능구역 + MICE 랜드마크 확장 수요 포착',
      investorPoints: [
        '신규 편입된 잠실 광역중심 상업·준주거 구역의 고밀 복합개발 인센티브 주목',
        '삼성~잠실 MICE 벨트 완공 시 업무·숙박·배후 주거 임대수요 동반 상승 기대',
      ],
    },
  },
  'cheongnyangni-wangsimni': {
    spatialHierarchy: 4.6,
    redevFeasibility: 4.6,
    policyMomentum: 4.9,
    rationale: {
      spatial: 'GTX-B/C·KTX·동북선 강북 최대 교통 결절 7광역중심',
      feasibility: '정비가능구역 14곳 + 동대문구 보정계수 유리 & 역세권 공공기여 30% 완화',
      momentum: '강북 2.0 16조 · 동북선(1.72조·’27 개통) · 동부간선 지하화(’29) · 성장거점 1,300%',
    },
    strategySplit: {
      endUserHeadline: '2027년 동북선 개통·초고층 신축 타운 형성으로 생활편의 급상승',
      endUserPoints: [
        '도심·강남·성수를 모두 15~25분대 접근하는 강북 최강 철도 환승 실거주 입지',
        '왕십리·행당 완성형 주거와 청량리·전농 신축 정비지 중 라이프스타일별 선택 가능',
      ],
      investorHeadline: '성장거점형 1,300% + 동대문 공공기여 30% + GTX 환승 시너지',
      investorPoints: [
        '환승역세권 500m 내 성장거점형 복합개발과 동대문구 공공기여 30% 완화 직접 수혜',
        '주거 공급 집중 대비 홍릉 바이오·업무시설 안착 속도를 함께 점검하며 역초근접 선별',
      ],
    },
  },
  'cheonho-gildong': {
    spatialHierarchy: 4.2,
    redevFeasibility: 4.4,
    policyMomentum: 4.7,
    rationale: {
      spatial: '동남권 동부 관문 12지역중심 · G3 고덕·강일 광역도심 직결축',
      feasibility: '정비가능구역 14곳(지역중심) · 일반상업 600→880%·주거비율 90% 완화',
      momentum: 'G3 4대 광역도심 고덕·강일 신규 지정 연계 · 고덕비즈밸리 · 9호선 연장',
    },
    strategySplit: {
      endUserHeadline: '5·8호선 환승·한강 접근성 + 동남권 합리적 실거주 진입지',
      endUserPoints: [
        '잠실·강남 접근성이 우수하면서 천호·성내 정비로 구도심 이미지가 빠르게 신축화',
        '인접 고덕비즈밸리 일자리와 한강 수변축 재정비로 동부 생활권 완성도 향상',
      ],
      investorHeadline: '정비가능구역 14곳 + G3 고덕·강일 광역도심 격상 동반 수혜',
      investorPoints: [
        '천호대로·양재대로 역세권 고밀복합과 천호·성내 촉진지구 정비사업 탄력 기대',
        '강동·하남 입주 소화 이후 9호선 연장·고덕강일 G3 격상 효과의 중장기 재평가 주목',
      ],
    },
  },
};

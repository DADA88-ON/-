import type {
  AllowableIncentiveItem,
  CalculatorPreset,
  DonationUpperFarFormula,
  FeasibilityGuidelineDetail,
  HousingFarTableRow,
  HousingMacroStats2030,
  HousingRedevDesignationRules,
  HousingRegionFeasibility,
  HousingRevisionHighlight,
  HumanTown20Summary,
  RegionId,
  UpzoningContributionRow,
  UrbanRedevelopmentZone,
} from '../types/planning';

/**
 * 2026년 2월 서울시 공고 — 2025년 서울시 평균 공시지가 기준
 * (정비사업 사업성 보정계수 산정 기준)
 */
export const SEOUL_AVG_LAND_PRICE_2025 = {
  reconstruction: 8_043_979,
  redevelopment: 6_302_982,
  announcedDate: '2026년 2월 공고',
  baseYear: '2025년 서울시 평균 공시지가',
  reconstructionBasis: '표준지 중 아파트 2·3종 일반주거지역 대지 면적 가중평균',
  redevelopmentBasis: '표준지 중 1·2종 일반주거지역 대지 면적 가중평균',
} as const;

export interface FarSystemRow {
  zoneType: string;
  baseFar: string;
  allowableFar: string;
  upperFar: string;
  note: string;
}

export interface IncentiveChangeItem {
  id: string;
  title: string;
  revisionTag: string;
  benefit: string;
  detail: string;
}

/**
 * 2030 도시·주거환경정비기본계획 (도시정비형 재개발부문 2026.2 개정판)
 * 2025.11.06 변경 고시(제2025-608호) 및 2026.01 변경 고시(제2026-27호) 반영
 */
export const URBAN_REDEVELOPMENT_COMMON_RULES = {
  documentTitle: '2030 도시·주거환경정비기본계획 (도시정비형 재개발부문 · 2026.2 개정판)',
  revisionHistory: '2023.2 고시 → 2024.8 변경 → 2025.11 변경 고시(제2025-608호) → 2026.1 변경 고시(제2026-27호)',
  designationRequirements: [
    {
      label: '적용 대상 범역',
      value: '14개 정비가능구역 내 상업·준주거·준공업지역',
      detail: '별도 정비예정구역 지정 절차 없이 정비계획 수립 시 구역지정 의제',
    },
    {
      label: '노후·불량건축물 요건',
      value: '준공 30년 이상 60% 이상',
      detail: '중심지 내 노후·저밀 필지 정비 활성화 기준',
    },
    {
      label: '최소 구역 면적',
      value: '2,000㎡ 이상',
      detail: '통합마스터플랜 수립 의무화 (소단위 정비지구 별도 기준)',
    },
    {
      label: '공공기여 순부담률',
      value: '평균 15% 수준',
      detail: '기반시설 및 정책시설 제공에 따라 상한용적률 연동 산정',
    },
  ],
  farTable: [
    {
      zoneType: '일반상업지역',
      baseFar: '600%',
      allowableFar: '880% (+280%p)',
      upperFar: '법적용적률 2배 이하',
      note: '상한 산정 시 허용 캡 800% 적용 · 소단위관리 600% / 660%',
    },
    {
      zoneType: '준주거지역',
      baseFar: '300%',
      allowableFar: '440% (+140%p)',
      upperFar: '법적용적률 2배 이하',
      note: '상한 산정 시 허용 캡 400% 적용 · 공공주택 복합 시 500%',
    },
    {
      zoneType: '준공업지역 (산업복합형)',
      baseFar: '245~305% / 산업 400%',
      allowableFar: '265~325% / 산업 400%',
      upperFar: '530~650% / 상한 2배',
      note: '2024.11 신설 · 분할개발 복합부지 공동주택 230/250/400%',
    },
  ] as FarSystemRow[],
  incentiveChanges: [
    {
      id: 'open-green',
      title: '개방형녹지 개편 & 건폐율 완화',
      revisionTag: '2025.11 개편',
      benefit: '최대 +100~150% · 높이 +30m',
      detail: '의무 30% 삭제 및 도심부 건폐율 50→60% 완화. 도심부 30% 초과 시 계수 2.0(최대 100%), 도심부 외 20% 정량 50%+초과 계수 1.0(최대 150%), 심의 시 추가높이 30m 완화.',
    },
    {
      id: 'senior-housing',
      title: '시니어주택 도입 인센티브 신설',
      revisionTag: '2025.11 신설',
      benefit: '최대 +200% · 높이 +30m',
      detail: '지상 연면적 20% 이상 도입 시 +100%, 50% 이상 도입 시 최대 +200% 용적률 완화 및 추가높이 30m 완화.',
    },
    {
      id: 'housing-ratio',
      title: '상업지역 주거비율 90% 일괄 완화',
      revisionTag: '2025.11 확대',
      benefit: '주거 최대 90% (비주거 10%↑)',
      detail: '기존 지역 차등을 폐지해 전 지역 상업지역 주거비율을 최대 90% 이하로 완화(세종대로변 주거 주용도 불허).',
    },
    {
      id: 'hotel-office',
      title: '호텔 · 업무전용빌딩 도입 확대',
      revisionTag: '2025.11 확대',
      benefit: '호텔 최대 +100% · 업무 +100%',
      detail: '3성급 이상(연면적 10%↑) 도입 시 4성급↑ 최대 +100%·3성급 최대 +50%. 도심부 외 업무전용(오피스텔 제외) 50%↑ 시 60/80/최대 +100%.',
    },
    {
      id: 'maternity-wedding',
      title: '산후조리원 · 예식장 무상임대',
      revisionTag: '2025.11 신설',
      benefit: '정률 최대 +200%',
      detail: '저출생 대응 생활필수시설을 공공 무상임대로 제공할 경우 정률 최대 200% 용적률 인센티브 부여.',
    },
    {
      id: 'circular-joint',
      title: '순환형 정비사업 & 구역간 공동개발',
      revisionTag: '2025.11 신설',
      benefit: '순환 최대 +200% · 공동 +100%',
      detail: '기존 세입자 수용 20%↑ +100%, 50%↑ 최대 +200%. 1만㎡ 이상 구역간 공동개발 추진 시 최대 +100%.',
    },
    {
      id: 'water-sewage',
      title: '방재 및 구역 내 노후 상·하수도 개량',
      revisionTag: '2026.1 신설',
      benefit: '방재 +20% · 관로개량 최대 +20%',
      detail: '방재 4개 항목 이상(접한도로 노후관거 개량 의무) 충족 시 +20%, 구역 내 노후 상·하수관로 개량 시 최대 +20% 추가 완화.',
    },
  ] as IncentiveChangeItem[],
};

/**
 * 22개 중심지별 도시정비형 재개발 정비가능구역(14곳) 매핑
 * - 도심 (2): 영등포, 강남(NEW)
 * - 광역중심 (5): 용산, 청량리·왕십리, 가산·대림, 잠실(NEW), 창동·상계(NEW)
 * - 지역중심 (7): 신촌, 연신내·불광, 사당·이수, 성수, 봉천, 천호·길동, 동대문
 */
export const URBAN_REDEVELOPMENT_BY_HUB: Record<string, UrbanRedevelopmentZone> = {
  // === 3도심 ===
  'seoul-dosim': {
    hubId: 'seoul-dosim',
    isTarget14: false,
    isNew202511: false,
    targetTier: 'none',
    designationStatusLabel: '기정 정비구역 · 정비예정구역 별도 관리',
    zoneFocus: '기정 42개 정비구역(309지구) + 동대문 일대(108.2만㎡)·남대문로5가(1.8만㎡) 약 110만㎡ 정비예정구역 재지정 관리',
    farHighlight: '일반상업 기준 600% / 허용 880% · 개방형녹지 30% 초과 시 계수 2.0(최대 100%) & 건폐율 60%',
    incentiveHighlights: [
      '도심부 건폐율 50%→60% 완화 & 개방형녹지 의무 30% 삭제',
      '세종대로변 주거 주용도 불허(역사·상징가로 관리 원칙)',
      '순환형 정비사업 도입 시 기존 세입자 수용 최대 +200%',
    ],
    nonTargetReason: '정비가능구역 14곳과 별도로 기정 42개 정비구역(309지구) 및 약 110만㎡ 정비예정구역 체계로 직접 관리되는 도심 핵심부입니다.',
    investorNote: '세운·을지로·남대문로5가 등 기정 구역 및 예정구역은 녹지생태도심 개방형녹지 인센티브와 높이 완화가 핵심 변수입니다.',
  },
  'yeouido-yeongdeungpo': {
    hubId: 'yeouido-yeongdeungpo',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'dosim',
    designationStatusLabel: '정비가능구역 (도심 2곳 중 1 · 영등포)',
    zoneFocus: '영등포 도심 상업·준주거·준공업 노후 소규모 필지 중심 정비가능구역 지정 (여의도는 평균필지 2,730㎡ 대형필지로 지구단위계획 별도 관리)',
    farHighlight: '일반상업 600% / 허용 880% · 준공업 산업복합형 기준 245~305% / 상한 530~650%',
    incentiveHighlights: [
      '도심부 외 업무전용빌딩(50%↑) 도입 시 최대 +100% 인센티브',
      '준공업지역 분할·복합개발 용적률 상향(2024.11 신설 기준)',
      '상업지역 주거비율 최대 90% 완화 및 개방형녹지 최대 +150%',
    ],
    investorNote: '여의도는 금융중심 지구단위계획으로, 영등포역·문래 일대는 정비가능구역 도시정비형 재개발로 투트랙 접근이 유효합니다.',
  },
  gangnam: {
    hubId: 'gangnam',
    isTarget14: true,
    isNew202511: true,
    targetTier: 'dosim',
    designationStatusLabel: '2025.11 신규 정비가능구역 (도심)',
    agingRate2025: '53%',
    agingRate2035: '89%',
    avgParcelSizeSqm: 630,
    zoneFocus: '테헤란로·강남대로변 상업지역 중심 — 평균필지 630㎡의 노후 중소형 빌딩 밀집 구간을 통합마스터플랜 기반으로 고밀 재편',
    farHighlight: '일반상업 기준 600% / 허용 880% / 상한 법적용적률 2배 이하 (허용 캡 800%)',
    incentiveHighlights: [
      '2025.11 변경 고시로 도심 정비가능구역 신규 편입(예정구역 절차 생략)',
      '업무전용빌딩(최대 +100%) · 4성급↑ 호텔(최대 +100%) 도입 수혜',
      '구역간 공동개발(1만㎡↑ 최대 +100%) · 개방형녹지(+150% · 높이 +30m)',
    ],
    investorNote: '노후도가 2025년 53%에서 2035년 89%로 급증하는 테헤란로 이면 중소형 오피스·상업 필지의 공동개발 프리미엄이 부각됩니다.',
  },

  // === 7광역중심 ===
  yongsan: {
    hubId: 'yongsan',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'gwangyeok',
    designationStatusLabel: '정비가능구역 (광역중심 5곳 중 1)',
    zoneFocus: '용산역·한강대로·남영·삼각지 일대 상업·준주거지역 — 용산국제업무지구 배후 복합기능 고도화',
    farHighlight: '일반상업 600% / 허용 880% · 준주거 300% / 허용 440%',
    incentiveHighlights: [
      '주거비율 최대 90% 완화 적용(상업지역 복합주거 사업성 제고)',
      '4성급 이상 호텔 도입 시 최대 +100%, 시니어주택 최대 +200%',
      '개방형녹지 최대 +150% 및 추가높이 30m 완화 심의 적용',
    ],
    investorNote: '용산정비창 개발과 맞물려 한강대로변 정비가능구역은 고밀 주상복합·업무·호텔 복합개발의 핵심 파이프라인입니다.',
  },
  'cheongnyangni-wangsimni': {
    hubId: 'cheongnyangni-wangsimni',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'gwangyeok',
    designationStatusLabel: '정비가능구역 (광역중심 5곳 중 2)',
    zoneFocus: '청량리·왕십리 GTX 광역환승권 상업·준주거지역 노후 상권 및 시장 배후지 복합정비',
    farHighlight: '일반상업 600% / 허용 880% · 준주거 300% / 허용 440%',
    incentiveHighlights: [
      '상업지역 주거비율 최대 90% 일괄 완화로 고밀 주상복합 유리',
      '순환형 정비사업(세입자 수용 최대 +200%) 및 노후 상·하수도 개량(+20%)',
      '업무전용빌딩·시니어주택 도입 시 용적률 대폭 상향',
    ],
    investorNote: '동북권 최대 교통 결절점의 상업지역 주거비율 90% 완화와 주변 주거지 사업성 보정계수 수혜가 동시에 작동하는 구간입니다.',
  },
  'changdong-sanggye': {
    hubId: 'changdong-sanggye',
    isTarget14: true,
    isNew202511: true,
    targetTier: 'gwangyeok',
    designationStatusLabel: '2025.11 신규 정비가능구역 (광역중심)',
    agingRate2025: '68%',
    agingRate2035: '91%',
    avgParcelSizeSqm: 736,
    zoneFocus: '서울아레나·창동차량기지 개발과 연계한 노원역·창동역 남측 소규모 상업·준주거 필지(평균 736㎡) 집중 정비',
    farHighlight: '일반상업 기준 600% / 허용 880% · 준주거 기준 300% / 허용 440%',
    incentiveHighlights: [
      '2025.11 변경 고시 신규 편입 — 노후도 2025년 68%→2035년 91% 최고 수준',
      '서울아레나 배후 3·4성급 호텔(최대 +50~100%) 및 업무전용(+100%) 유리',
      '주거비율 90% 완화 + 시니어주택(+200%) + 구역 내 관로 개량(+20%)',
    ],
    investorNote: '신규 3곳 중 노후도가 가장 높고(68%→91%) 서울아레나·GTX-C 호재와 직결되어 역세권 상업필지 재평가 여지가 큽니다.',
  },
  'sangam-susaek': {
    hubId: 'sangam-susaek',
    isTarget14: false,
    isNew202511: false,
    targetTier: 'none',
    designationStatusLabel: '비대상 · 도시(택지)개발구역(미준공)',
    zoneFocus: '상암 DMC 택지개발 및 수색역세권 특별계획구역 중심의 계획적 개발 관리',
    farHighlight: '개별 지구단위계획 및 특별계획구역 지침 적용',
    incentiveHighlights: [
      '수색역 철도부지·차량기지 입체복합개발은 별도 도시개발·지구단위계획 추진',
      '인접 노후 주거지는 주거환경정비사업(보정계수·신속통합기획) 적용',
    ],
    nonTargetReason: '상암·수색 광역중심은 도시(택지)개발구역(미준공) 성격으로 도시정비형 재개발 정비가능구역 14곳에서 제외되었습니다.',
    investorNote: '상암 DMC 상업용지보다는 수색·증산 재정비촉진지구 및 인접 노후 주거지 정비사업의 사업성 보정계수 효과를 점검해야 합니다.',
  },
  magok: {
    hubId: 'magok',
    isTarget14: false,
    isNew202511: false,
    targetTier: 'none',
    designationStatusLabel: '비대상 · 도시개발구역(미준공)',
    zoneFocus: '마곡 도시개발구역(MICE·R&D 클러스터) 완성 단계로 노후 시가지 정비 대상 아님',
    farHighlight: '마곡 도시개발사업 실시계획 및 지구단위계획 적용',
    incentiveHighlights: [
      '신규 개발지구로 30년 이상 노후도 요건 비해당',
      '인접 방화·공항동·화곡 등 강서구 노후 주거지는 주거환경정비사업 보정계수 수혜',
    ],
    nonTargetReason: '마곡 광역중심은 도시개발구역(미준공)으로 신규 조성이 진행 중이어서 정비가능구역 14곳에서 제외되었습니다.',
    investorNote: '마곡 일자리 확장의 수혜는 마곡 지구 내부보다 인접 방화뉴타운·가양·등촌 등 저지가 노후 주거지 정비사업으로 파급됩니다.',
  },
  'gasan-daerim': {
    hubId: 'gasan-daerim',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'gwangyeok',
    designationStatusLabel: '정비가능구역 (광역중심 5곳 중 3)',
    zoneFocus: 'G밸리 배후 가산·대림 역세권 준공업·상업·준주거지역 복합정비',
    farHighlight: '준공업 산업복합형 기준 245~305% / 허용 265~325% / 상한 530~650% · 일반상업 600%/880%',
    incentiveHighlights: [
      '2024.11 신설 준공업 산업복합형(분할·복합개발) 용적률 체계 직접 적용',
      '업무전용빌딩(최대 +100%) 및 직주근접 주거비율 90% 완화 활용',
      '구역 내 노후 상·하수관로 개량 최대 +20%(2026.1 신설) 적합',
    ],
    investorNote: '준공업 규제 완화와 산업복합형 용적률 상향이 결합되어 G밸리 인접 노후 공장·역세권 필지의 복합개발 사업성이 개선됩니다.',
  },
  jamsil: {
    hubId: 'jamsil',
    isTarget14: true,
    isNew202511: true,
    targetTier: 'gwangyeok',
    designationStatusLabel: '2025.11 신규 정비가능구역 (광역중심)',
    agingRate2025: '43%',
    agingRate2035: '76%',
    avgParcelSizeSqm: 830,
    zoneFocus: '강남 도심·국제교류복합지구 연계 잠실역·방이·석촌 일대 상업·준주거 노후 필지(평균 830㎡) 복합개발',
    farHighlight: '일반상업 기준 600% / 허용 880% · 준주거 기준 300% / 허용 440%',
    incentiveHighlights: [
      '2025.11 변경 고시로 광역중심 정비가능구역 신규 편입',
      '국제교류복합지구·잠실 MICE 연계 4성급↑ 호텔(+100%) · 업무전용(+100%)',
      '개방형녹지 최대 +150%(추가높이 30m) 및 구역간 공동개발(+100%)',
    ],
    investorNote: '잠실 아파트 재건축은 고지가로 보정계수 수혜가 제한적이지만, 상업·준주거 정비가능구역 신규 지정으로 중심지 복합개발 축이 열렸습니다.',
  },

  // === 12지역중심 ===
  dongdaemun: {
    hubId: 'dongdaemun',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'jiyeok',
    designationStatusLabel: '정비가능구역 (지역중심 7곳 중 1)',
    zoneFocus: 'DDP·동대문·신설동 일대 상업·준주거지역 패션·뷰티 복합기능 및 노후 상가 정비',
    farHighlight: '일반상업 600% / 허용 880% · 준주거 300% / 허용 440%',
    incentiveHighlights: [
      '도심부 인접 순환형 정비사업(세입자 수용 최대 +200%) 적용 유리',
      '관광 수요 연계 3·4성급 호텔(+50~100%) 및 개방형녹지 인센티브',
      '상업지역 주거비율 최대 90% 완화 및 노후 관로 개량(+20%)',
    ],
    investorNote: '영세 도심제조·상권 세입자 비중이 높은 지역 특성상 2025.11 신설된 순환형 정비 인센티브(+200%) 활용 여부가 핵심입니다.',
  },
  seongsu: {
    hubId: 'seongsu',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'jiyeok',
    designationStatusLabel: '정비가능구역 (지역중심 7곳 중 2)',
    zoneFocus: '성수역·뚝섬 일대 준공업·상업지역 IT·창조산업 및 복합업무 공간 고도화',
    farHighlight: '준공업 산업복합형 245~305% / 상한 530~650% · 준주거 300% / 허용 440%',
    incentiveHighlights: [
      '준공업 산업복합형(산업부지 400%, 상한 2배)으로 오피스·지식산업 고밀화',
      '업무전용빌딩 도입 시 최대 +100% 및 개방형녹지 최대 +150%',
      '구역간 공동개발(1만㎡↑ 최대 +100%)로 대형 앵커 오피스 조성 가능',
    ],
    investorNote: '성수동 준공업지역은 산업복합형 용적률 상향과 업무전용빌딩 인센티브를 결합한 프라임 오피스·복합개발 수혜가 뚜렷합니다.',
  },
  mangu: {
    hubId: 'mangu',
    isTarget14: false,
    isNew202511: false,
    targetTier: 'none',
    designationStatusLabel: '비대상 · 재정비촉진지구 중심 관리',
    zoneFocus: '상봉·망우 재정비촉진지구 및 역세권 지구단위계획 중심 정비 추진',
    farHighlight: '재정비촉진계획(상봉재정비촉진지구) 기준 적용',
    incentiveHighlights: [
      '기존 상봉·망우 재정비촉진계획으로 상업·주상복합 정비 진행',
      '주변 중랑구 노후 저층주거지는 주거환경정비사업 보정계수 최대 2.0 수혜권',
    ],
    nonTargetReason: '망우 지역중심은 상봉 재정비촉진지구 중심으로 이미 별도 정비체계가 작동하고 있어 정비가능구역 14곳에서 제외되었습니다.',
    investorNote: '중랑구 평균 공시지가가 서울시 평균 대비 크게 낮아 망우·면목·중화 일대 주택정비형 재개발·모아타운의 사업성 보정 효과가 큽니다.',
  },
  mia: {
    hubId: 'mia',
    isTarget14: false,
    isNew202511: false,
    targetTier: 'none',
    designationStatusLabel: '비대상 · 재정비촉진지구 중심 관리',
    zoneFocus: '미아·길음 재정비촉진지구 중심의 주거·상업 정비 추진',
    farHighlight: '미아 재정비촉진계획 및 역세권 지구단위계획 적용',
    incentiveHighlights: [
      '재정비촉진지구 내 촉진계획 변경 및 사업성 보정계수 적용 주목',
      '북한산 고도지구·자연경관지구 인접 구역은 기준용적률 최대 20%p 완화 수혜',
    ],
    nonTargetReason: '미아 지역중심은 미아 재정비촉진지구 중심으로 관리되어 도시정비형 재개발 정비가능구역 14곳에서 제외되었습니다.',
    investorNote: '강북구·성북구 일대는 저지가 보정계수(최대 2.0)와 높이규제지역(고도지구) 기준용적률 20%p 완화가 동시에 작용하는 대표 수혜지입니다.',
  },
  'yeonsinnae-bulgwang': {
    hubId: 'yeonsinnae-bulgwang',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'jiyeok',
    designationStatusLabel: '정비가능구역 (지역중심 7곳 중 3)',
    zoneFocus: 'GTX-A 연신내역·불광역 상업·준주거지역 노후 역세권 고밀복합개발',
    farHighlight: '일반상업 600% / 허용 880% · 준주거 300% / 허용 440%',
    incentiveHighlights: [
      'GTX-A 개통 수혜 역세권 상업지역 주거비율 최대 90% 완화',
      '시니어주택(+200%) · 산후조리원·예식장 공공임대(+200%) 등 생활복합 인센티브',
      '개방형녹지 최대 +150% 및 추가높이 30m 완화 활용',
    ],
    investorNote: 'GTX-A 연신내역 일대는 상업지역 고밀 정비가능구역과 배후 은평구 저지가 주거정비(보정계수 상위권)의 시너지가 기대됩니다.',
  },
  sinchon: {
    hubId: 'sinchon',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'jiyeok',
    designationStatusLabel: '정비가능구역 (지역중심 7곳 중 4)',
    zoneFocus: '신촌·이대·홍대 인접 상업·준주거지역 청년·창업·관광 복합정비',
    farHighlight: '일반상업 600% / 허용 880% · 준주거 300% / 허용 440%',
    incentiveHighlights: [
      '관광·대학 수요 기반 3·4성급 호텔 도입 인센티브(최대 +50~100%)',
      '상업지역 주거비율 최대 90% 완화로 청년·도심형 복합주거 공급 유리',
      '구역 내 노후 상·하수관로 개량 최대 +20%(2026.1 신설) 적용',
    ],
    investorNote: '신촌·마포 일대 노후 상업필지는 호텔·주거 90% 완화 인센티브를 통한 중소규모 복합개발 재편 가능성이 커졌습니다.',
  },
  'mapo-gongdeok': {
    hubId: 'mapo-gongdeok',
    isTarget14: false,
    isNew202511: false,
    targetTier: 'none',
    designationStatusLabel: '기정 정비구역 유지 (마포로 1~5구역)',
    zoneFocus: '마포로 1~5구역 등 기정 도시정비형 재개발구역 유지 관리 (기준높이 150m, 재재개발 특례)',
    farHighlight: '기정 구역 기준높이 150m · 현황용적률 초과 재재개발 시 허용용적률 800% 상향 특례',
    incentiveHighlights: [
      '마포로 1~5구역 기정 정비구역 체계 유지 및 기준높이 150m 확보',
      '현황용적률 초과 노후 빌딩 재재개발 시 800% 상향 특례 적용',
      '개방형녹지·업무전용빌딩 등 2025.11 개정 인센티브 연계 가능',
    ],
    nonTargetReason: '마포·공덕은 이미 마포로 1~5구역 등 기정 정비구역으로 지정·관리되고 있어 신규 정비가능구역 14곳 목록과 구분됩니다.',
    investorNote: '기정 정비구역 내 미시행 지구와 노후 오피스 재재개발(800% 특례)의 사업성 개선 폭을 중심으로 추적해야 합니다.',
  },
  mokdong: {
    hubId: 'mokdong',
    isTarget14: false,
    isNew202511: false,
    targetTier: 'none',
    designationStatusLabel: '비대상 · 지구단위계획 별도 관리',
    zoneFocus: '평균필지규모 대(3,026㎡) 중심상업지구로 목동택지 지구단위계획 별도 관리',
    farHighlight: '목동 중심지구 지구단위계획 및 아파트 재건축(주거환경정비) 별도 적용',
    incentiveHighlights: [
      '중심상업지구는 대형필지(평균 3,026㎡)로 지구단위계획 통해 고밀화',
      '목동 신시가지 1~14단지는 2030 주거환경정비사업(현황용적률·종상향 공공기여 10%) 핵심 대상',
    ],
    nonTargetReason: '목동 중심지는 평균필지 면적이 3,026㎡로 대형화되어 있어 소규모 필지 위주의 정비가능구역 14곳에서 제외하고 지구단위계획으로 관리합니다.',
    investorNote: '목동 투자 포인트는 도시정비형 재개발이 아닌 신시가지 1~14단지 재건축의 종상향 공공기여율 10% 기준 및 신속통합기획 속도입니다.',
  },
  bongcheon: {
    hubId: 'bongcheon',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'jiyeok',
    designationStatusLabel: '정비가능구역 (지역중심 7곳 중 5)',
    zoneFocus: '서울대입구·봉천역 남부순환로변 상업·준주거지역 노후 역세권 복합정비',
    farHighlight: '일반상업 600% / 허용 880% · 준주거 300% / 허용 440%',
    incentiveHighlights: [
      '상업지역 주거비율 최대 90% 완화 — 청년·직주근접 복합주거 사업성 제고',
      '시니어주택(+200%) · 산후조리원·예식장(+200%) 도입 인센티브',
      '배후 관악구 구릉지 재개발의 입체공원 상한용적률 완화 및 보정계수 수혜',
    ],
    investorNote: '남부순환로 상업지역 정비가능구역과 배후 관악구 저지가·구릉지 재개발(보정계수+입체공원)이 맞물리는 서남권 핵심 축입니다.',
  },
  'sadang-isu': {
    hubId: 'sadang-isu',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'jiyeok',
    designationStatusLabel: '정비가능구역 (지역중심 7곳 중 6)',
    zoneFocus: '사당·이수 광역환승권 상업·준주거지역 복합환승 및 노후 상권 재편',
    farHighlight: '일반상업 600% / 허용 880% · 준주거 300% / 허용 440%',
    incentiveHighlights: [
      '사당역 복합환승센터 연계 업무전용(+100%) · 호텔(+50~100%) 인센티브',
      '상업지역 주거비율 최대 90% 완화 및 개방형녹지 최대 +150%',
      '침수 취약 이력 대응 방재(+20%) · 구역 내 노후 상·하수도 개량(+20%) 적합',
    ],
    investorNote: '2026.1 신설된 방재 및 노후 상·하수관로 개량 인센티브(합산 최대 +40%)가 사당·이수 저지대 정비사업의 실질 카드가 됩니다.',
  },
  'suseo-munjeong': {
    hubId: 'suseo-munjeong',
    isTarget14: false,
    isNew202511: false,
    targetTier: 'none',
    designationStatusLabel: '비대상 · 노후도 기준 미달',
    agingRate2025: '20%',
    agingRate2035: '34%',
    zoneFocus: '문정 법조·비즈밸리 및 수서역세권 공공주택지구 등 신축 비중이 높아 노후도 요건 미달',
    farHighlight: '수서역세권 지구단위계획 및 개별 공공개발사업 지침 적용',
    incentiveHighlights: [
      '상업·업무지 노후도가 2025년 20%(2035년 34%)로 정비요건(60%) 미달',
      '인근 수서·일원 노후 아파트 단지는 주거환경정비사업(재건축)으로 별도 추진',
    ],
    nonTargetReason: '수서·문정 지역중심은 노후도가 2025년 20%(2035년 34%)로 구역지정 기준(60%)에 미달해 정비가능구역 14곳에서 제외되었습니다.',
    investorNote: '수서역 환승센터·로봇클러스터 등 기반시설 호재와 인근 수서·일원·가락 노후 아파트 재건축 현황용적률 인정 여부를 별도 점검해야 합니다.',
  },
  'cheonho-gildong': {
    hubId: 'cheonho-gildong',
    isTarget14: true,
    isNew202511: false,
    targetTier: 'jiyeok',
    designationStatusLabel: '정비가능구역 (지역중심 7곳 중 7)',
    zoneFocus: '천호대로·양재대로변 노후 상업·준주거지역 동부 광역연계 복합정비',
    farHighlight: '일반상업 600% / 허용 880% · 준주거 300% / 허용 440%',
    incentiveHighlights: [
      '상업지역 주거비율 최대 90% 완화 및 천호재정비촉진지구 연계 시너지',
      '개방형녹지 최대 +150%(추가높이 30m) · 구역간 공동개발(+100%)',
      '강동구 내 상대적 저지가 구역의 주거정비 사업성 보정계수 보완 효과',
    ],
    investorNote: '동남권 중 공시지가 부담이 상대적으로 낮은 천호·길동은 상업 정비가능구역과 배후 주거정비가 함께 속도를 내는 구간입니다.',
  },
};

export interface HousingRuleCard {
  id: string;
  title: string;
  badge: string;
  formulaOrMetric: string;
  summary: string;
  details: string[];
}

/**
 * 2030 서울특별시 도시·주거환경정비기본계획 (주거환경정비사업 부문)
 * 본보고서 및 2025.6 / 2026 변경 고시 · 사업성 개선 세부기준 핵심 룰
 */
export const HOUSING_REDEVELOPMENT_COMMON_RULES: HousingRuleCard[] = [
  {
    id: 'feasibility-factor',
    title: '사업성 보정계수 (최대 2.0)',
    badge: '허용용적률 최대 2배',
    formulaOrMetric: '보정계수 = clamp(서울 평균 공시지가 ÷ 대상지 공시지가 + α + β, 1.00, 2.00)',
    summary: '서울 평균 공시지가 대비 지가가 낮은 구역일수록 허용용적률 인센티브를 최대 2배(20%p→40%p)까지 확대해 공공임대 물량을 일반분양으로 전환합니다.',
    details: [
      '2026.2 공고(2025년 기준): 재건축 8,043,979원/㎡ · 재개발 6,302,982원/㎡ (PDF 원문 2023년: 7,192,258 / 5,861,129원/㎡)',
      '기준시점 3원칙: 사업시행인가 직전 년도 원칙 · 최초 정비계획은 주민공람 직전 년도 · 기 구역지정은 고시 후 최초 변경공람/변경인가 신청 전년도',
      '재건축 α·β 가산(각 소수 셋째자리 올림 후 합산) · 상한 친환경 인센티브 보정계수는 공시지가 계수만 적용(α·β 제외, 0~2.0)',
      '적용 대상: 주거지역 및 준공업지역(준공업은 도시계획 조례 용적률 범위까지 적용 · 상업지역 제외)',
    ],
  },
  {
    id: 'current-far',
    title: '현황용적률 인정 (과밀단지·노후저층)',
    badge: '재건축 허용 · 재개발 기준',
    formulaOrMetric: '재건축 허용용적률 인정(3종 최대 300%) · 재개발 기준용적률 직선보간',
    summary: '이미 기존 용적률이 높아 사업성이 막혔던 과밀 아파트와 노후 저층주거지에 현황용적률을 인정해 추가 분담금 부담을 낮춥니다.',
    details: [
      '재건축: 현황용적률이 허용 초과 시 현황을 허용용적률로 인정(2종 최대 250%, 3종 300%, 3종→준주거 400%·법적상한 현황×125% 최대 500%)',
      '재건축 과밀단지도 허용총량 20% 범위 내 사업성 보정계수 추가 적용(장수명 우수↑·친환경 1단계 상향 조건)',
      '재개발(1·2종일반): 조례용적률 초과 건축물 대지면적 비율(0~50%↑)에 따라 기준용적률 1종 150~200%, 2종 190~250% 인정',
    ],
  },
  {
    id: 'height-zone-upzoning',
    title: '높이규제지역 완화 & 종상향 공공기여 10%',
    badge: '고도·자연경관지구 확대',
    formulaOrMetric: '기준용적률 최대 +20%p 완화 · 종상향 기본 공공기여율 10%',
    summary: '최고고도지구·자연경관지구·전체 1종일반주거지 등 규제지역에도 기준용적률 완화를 확대하고, 종상향 공공기여 기준을 합리화했습니다.',
    details: [
      '최고고도지구·자연경관지구·1종일반주거지역 적정 범위 내 기준용적률 최대 20%p 완화 적용',
      '용도지역 1단계 상향 원칙(요건 충족 시 심의로 2단계↑), 자연경관지구 4층·16m 범위 내 건폐율·높이 별도 완화',
      '종상향 기본 공공기여율 10% 기준 — 높이규제지역(고도·경관·국가유산·구릉지 등)·과밀단지 최대용적률 제한 시 비례 감경(10% × 실제확보÷법상증가, 예: 20/50 → 4%)',
      '건물 기부채납 계수 0.7→1.0 상향(공공임대·전략육성시설) · 기타·현금 0.7',
    ],
  },
  {
    id: '3d-park',
    title: '입체공원 도입 시 상한용적률 완화',
    badge: '2025.6 변경 고시',
    formulaOrMetric: '입체공원 상한(+%p) = (기준)허용용적률 × 1.2 × [보정계수] × α입체공원',
    summary: '구릉지·경사지형 또는 공원 충분·규제 불리 구역에서 신속통합기획 자문을 통해 입체공원을 조성·제공하면 상한용적률 인센티브를 추가 합산합니다.',
    details: [
      '우선 대상: ① 주변 공원 충분+경사지형 입체복합화 ② 도시규제·입지·건축 제약 사업여건 개선 구역',
      '건축물 하부 공공주차장·생활SOC와 상부 공원을 입체 복합화해 가용 대지면적 손실 최소화',
      '허용용적률 인센티브 12개 항목 개편 병행: 공공보행통로(최대 10%p), 열린단지(5%p), 층간소음 1급 5%/2급 3%',
      '친환경 ZEB·녹색건축 7.5%p(보정 시 최대 15%p), 장수명주택 최우수 15% / 우수 10%',
    ],
  },
];

/**
 * 5대 권역별 주거환경정비사업 사업성 보정계수 유불리 해석
 */
export const HOUSING_FEASIBILITY_BY_REGION: Record<RegionId, HousingRegionFeasibility> = {
  dosim: {
    regionId: 'dosim',
    advantageLevel: '제한적',
    relativePriceLabel: '서울 평균 상회 (종로·중구·용산 핵심지 고지가)',
    estimatedFactorRange: '1.00 ~ 1.25 (일부 외곽 구릉지 1.35↑)',
    representativePriceReconstruction: 9_800_000,
    representativePriceRedevelopment: 6_800_000,
    summary: '용산·도심 핵심지는 공시지가가 서울 평균을 상회해 지가 기반 보정계수는 1.00~1.15 수준으로 제한적이지만, 남산·북한산 인접 구릉지·고도지구 정비구역은 높이규제 완화와 입체공원 인센티브가 실질 변수입니다.',
    keyDrivers: [
      '핵심지(용산·한남·서빙고)는 일반분양가 여력이 높아 보정계수보다 종상향·높이 완화가 수익성 핵심',
      '종로·중구 구릉지 및 고도지구 인접 노후 주거지는 기준용적률 +20%p 완화 및 입체공원 적용 검토 유리',
      '소규모 대지(2만㎡ 미만) 재건축 단지는 α 가산(+0.10~0.20)으로 보정계수 부분 보완 가능',
    ],
    cautionNote: '고지가 구역은 보정계수 1.00 적용이 일반적이므로 공공임대 감소 효과보다 도심부 분양성·기반시설 순부담률을 우선 점검해야 합니다.',
    reconstruction2030Count: 31,
    existingEligibleCount: 13,
    overcrowdedCount: 4,
    overcrowdedRatioPct: 30.8,
    overcrowdedHighlights: '종로 2 · 중구 1 · 용산 1',
    residentialAreaSqKm: 27,
    livingZonesCount: 11,
  },
  dongbuk: {
    regionId: 'dongbuk',
    advantageLevel: '매우 유리',
    relativePriceLabel: '서울 평균 대비 현저히 낮음 (노·도·강·중랑·성북)',
    estimatedFactorRange: '1.55 ~ 2.00 (최대 상한 도달 구역 다수)',
    representativePriceReconstruction: 4_100_000,
    representativePriceRedevelopment: 3_600_000,
    summary: '노원·도봉·강북·중랑 등 서울 평균 공시지가 대비 지가가 가장 낮은 구역이 밀집해 사업성 보정계수 최대 2.0 적용 수혜가 5대 권역 중 가장 큽니다. 허용용적률 확대와 일반분양 물량 증가(+10%p)가 사업성 회복의 핵심 촉매입니다.',
    keyDrivers: [
      '상계·중계·창동 노후 택지 재건축: 저지가 보정계수(1.8~2.0) + 현황용적률 인정(과밀단지) 동시 적용 가능',
      '강북·성북·도봉 고도지구·구릉지 재개발: 보정계수 1.6~2.0 + 높이규제 기준용적률 +20%p + 입체공원 3중 수혜',
      '3종일반 기준 공공임대 25%→15% 축소 및 분양 275%→285% 전환으로 조합원 분담금 절감 폭 극대화',
    ],
    cautionNote: '성수·왕십리 한강변 등 동북권 내 고지가 일부 구역은 지가 수준이 서울 평균에 근접하므로 구역별 공시지가 확인이 필수입니다.',
    reconstruction2030Count: 329,
    existingEligibleCount: 144,
    overcrowdedCount: 56,
    overcrowdedRatioPct: 38.9,
    overcrowdedHighlights: '도봉 18 · 노원 12 · 광진 8 등 (2030 신규 노원 126 · 도봉 51)',
    residentialAreaSqKm: 93,
    livingZonesCount: 36,
  },
  seobuk: {
    regionId: 'seobuk',
    advantageLevel: '유리',
    relativePriceLabel: '은평·서대문 저지가 / 마포 평균~상회 (권역 내 양극화)',
    estimatedFactorRange: '1.25 ~ 1.85 (마포 1.00~1.20)',
    representativePriceReconstruction: 5_600_000,
    representativePriceRedevelopment: 4_300_000,
    summary: '은평구·서대문구 노후 주거지와 구릉지 재개발 구역은 서울 평균 대비 낮은 공시지가로 보정계수 1.4~1.85 수준의 뚜렷한 사업성 개선이 기대됩니다. 반면 마포구 한강·역세권 핵심지는 보정계수보다 입지 프리미엄 중심 구조입니다.',
    keyDrivers: [
      '은평(불광·갈현·대조)·서대문(홍제·북가좌): 지가 보정계수 + 구릉지 입체공원 상한용적률 완화 결합',
      '북한산·인왕산 인접 자연경관지구·고도지구 구역은 기준용적률 +20%p 완화 직접 수혜',
      '서대문·은평 중소규모 노후 아파트 재건축은 지가 보정 + α·β 가산 시 상한 2.0 근접 가능',
    ],
    cautionNote: '마포구 핵심지(아현·공덕·합정)는 공시지가가 높아 보정계수 효과가 제한적이며, 구역별 공시지가 편차가 큰 권역입니다.',
    reconstruction2030Count: 57,
    existingEligibleCount: 19,
    overcrowdedCount: 9,
    overcrowdedRatioPct: 47.4,
    overcrowdedHighlights: '은평 4 · 서대문 4 · 마포 1 (5대 권역 중 과밀비율 최고)',
    residentialAreaSqKm: 42,
    livingZonesCount: 14,
  },
  seonam: {
    regionId: 'seonam',
    advantageLevel: '유리',
    relativePriceLabel: '금천·관악·구로·강서 저지가 / 목동·여의도 고지가',
    estimatedFactorRange: '1.40 ~ 2.00 (목동·여의도 1.00~1.15)',
    representativePriceReconstruction: 5_200_000,
    representativePriceRedevelopment: 4_000_000,
    summary: '구로·금천·관악·강서·동작 외곽의 노후 저층주거지와 소규모 노후 아파트는 서울 평균 대비 공시지가가 낮아 보정계수 1.5~2.0의 강력한 사업성 개선 구간에 해당합니다. 여의도·목동은 고지가 대신 종상향·현황용적률 룰이 핵심입니다.',
    keyDrivers: [
      '관악(신림·봉천)·금천(시흥·독산)·구로·강서(방화·화곡): 저지가 보정계수 1.5~2.0 + 구릉지 입체공원 시너지',
      '영등포·구로 준공업 배후 노후 단지는 재개발·재건축 보정계수와 준공업 용적률 완화(최대 400%) 병행',
      '목동 신시가지·여의도 재건축은 보정계수보다 종상향 공공기여율 10% 기준과 현황용적률 인정이 핵심 변수',
    ],
    cautionNote: '서남권은 여의도·목동(고지가)과 금천·관악·구로(저지가)의 지가 격차가 크므로 자치구·생활권별 보정계수를 분리 계산해야 합니다.',
    reconstruction2030Count: 294,
    existingEligibleCount: 132,
    overcrowdedCount: 53,
    overcrowdedRatioPct: 40.2,
    overcrowdedHighlights: '영등포 16 · 구로 13 · 동작 8 · 관악 7 (신규 강서 76 · 영등포 60)',
    residentialAreaSqKm: 76,
    livingZonesCount: 33,
  },
  dongnam: {
    regionId: 'dongnam',
    advantageLevel: '제한적',
    relativePriceLabel: '강남·서초·송파 초고지가 / 강동 평균 근접',
    estimatedFactorRange: '1.00 ~ 1.15 (강동 외곽 1.25~1.45)',
    representativePriceReconstruction: 13_500_000,
    representativePriceRedevelopment: 6_200_000,
    summary: '강남·서초·송파는 공시지가가 서울 평균을 크게 상회해 지가 기반 사업성 보정계수는 대부분 하한(1.00)이 적용됩니다. 대신 기존 고밀 재건축 단지의 현황용적률 인정과 종상향 공공기여 10% 기준, 강동구 외곽의 부분 보정 효과가 핵심입니다.',
    keyDrivers: [
      '강남·서초·송파 과밀 노후 아파트: 보정계수 대신 현황용적률 인정(3종 최대 300%, 준주거 400%)이 실질 카드',
      '소규모 대지(2만㎡ 미만) 또는 전용 85㎡ 불가 고밀 재건축 단지는 α·β 가산 시 제한적 상향 가능',
      '강동구(천호·길동·암사 등) 노후 저층 재개발은 서울 평균(630만원/㎡) 이하 구간에서 보정계수 1.2~1.45 기대',
    ],
    cautionNote: '강남 3구는 보정계수 수혜가 사실상 없으나 높은 일반분양가가 사업성을 견인하며, 2025.11 강남·잠실 정비가능구역 신규 편입이 상업지 투자 포인트입니다.',
    reconstruction2030Count: 164,
    existingEligibleCount: 129,
    overcrowdedCount: 27,
    overcrowdedRatioPct: 20.9,
    overcrowdedHighlights: '서초 10 · 송파 8 · 강남 5 · 강동 4 (신규 강남 56 · 송파 44)',
    residentialAreaSqKm: 74,
    livingZonesCount: 22,
  },
};

export const CALCULATOR_PRESETS: CalculatorPreset[] = [
  {
    id: 'preset-dongbuk',
    regionId: 'dongbuk',
    label: '동북권 (노원·도봉·강북)',
    subLabel: '저지가 최대 수혜',
    reconstructionPrice: 4_100_000,
    redevelopmentPrice: 3_600_000,
    sampleSiteAreaSqm: 15_000,
    sampleAvgExclusiveSqm: 74,
  },
  {
    id: 'preset-seonam',
    regionId: 'seonam',
    label: '서남권 (관악·구로·금천)',
    subLabel: '중·저지가 수혜',
    reconstructionPrice: 5_200_000,
    redevelopmentPrice: 4_000_000,
    sampleSiteAreaSqm: 18_000,
    sampleAvgExclusiveSqm: 78,
  },
  {
    id: 'preset-seobuk',
    regionId: 'seobuk',
    label: '서북권 (은평·서대문)',
    subLabel: '서울 평균 하회',
    reconstructionPrice: 5_600_000,
    redevelopmentPrice: 4_300_000,
  },
  {
    id: 'preset-dosim',
    regionId: 'dosim',
    label: '도심권 (종로·중구·용산)',
    subLabel: '평균 상회 · 규제완화 중심',
    reconstructionPrice: 9_800_000,
    redevelopmentPrice: 6_800_000,
  },
  {
    id: 'preset-dongnam',
    regionId: 'dongnam',
    label: '동남권 (강남·서초·송파)',
    subLabel: '고지가 · 현황용적률 중심',
    reconstructionPrice: 13_500_000,
    redevelopmentPrice: 8_200_000,
  },
];

export const TARGET_14_COUNTS = {
  total: 14,
  dosim: 2,
  gwangyeok: 5,
  jiyeok: 7,
  new202511: 3,
} as const;

export const SEOUL_RECONSTRUCTION_STATS_2030 = {
  totalNew2030Count: 875,
  totalNew2030AreaSqKm: 23.99,
  totalExistingEligibleCount: 437,
  totalOvercrowdedCount: 149,
  totalOvercrowdedRatioPct: 34.1,
  northOfHanOvercrowded: '69/176 (39.2%)',
  southOfHanOvercrowded: '80/261 (30.6%)',
  remodelingOvercrowdedNote: '리모델링 추진 76개 중 과밀 63개(86%)',
} as const;

export const HOUSING_202506_REVISION_HIGHLIGHTS: HousingRevisionHighlight[] = [
  {
    id: 'height-zone-contribution',
    badge: '2025.6.26 신설',
    title: '높이규제지역 용도지역 상향 시 공공기여율 비례 완화',
    summary:
      '고도·경관지구·국가유산주변·구릉지·도시자연공원/학교 인접지 등 높이규제로 1단계 종상향 후에도 최대 개발가능 용적률이 상향 법적상한 미만이면 추가 확보 용적률에 비례해 공공기여율 감경 (신통기획 시 추가 완화 가능).',
    formulaOrExample: '1종→2종 법상 200→250%(+50%p) 중 220%(+20%p) 확보 시 공공기여 10% → 4% (10% × 20/50)',
  },
  {
    id: '3d-park-incentive',
    badge: '2025.6.26 신설',
    title: '입체공원 조성·제공 상한용적률 인센티브 신설',
    summary:
      '위원회 심의·신통기획 자문으로 입체공원 조성 시 상한용적률에 사업성 보정계수 연동 인센티브 추가. 우선 대상: ① 주변 공원 충분+경사지형 입체복합화 ② 도시규제·입지·건축 제약 사업여건 개선 구역.',
    formulaOrExample: '입체공원 상한(+%p) = (기준)허용용적률 × 1.2 × [보정계수] × α입체공원 (예: 2종 210% × 1.2 × 1.5 × α입체공원)',
  },
  {
    id: 'station-semi-residential',
    badge: '2025.6.26 구체화',
    title: '역세권 준주거 용도지역 상향 기준 구체화',
    summary:
      '승강장 경계 250m 이내(간선도로변 접한 경우 위원회 심의로 최대 350m 완화), 서울시 평균 공시지가 미만 구역 우선 적용(평균 이상이라도 역세권 기능·기반시설·토지이용 활성화 고려 시 조정 가능; 일자리·돌봄 등 시 정책시설 연계 전제).',
    formulaOrExample: '승강장 경계 250m(간선도로변 최대 350m) · 평균 공시지가 미만 우선',
  },
  {
    id: 'consent-timing',
    badge: '2025.6.26 명확화',
    title: '정비구역 지정 주민동의율 확보 시점 명확화',
    summary:
      '토지등소유자 1/2↑ 및 토지면적 1/2↑ 동의율은 정비구역 지정 고시 전까지 확보. 입안 전 동의율 확인 후 반대동의율이 입안재검토(민간 20%↑/공공 25%↑) 또는 입안취소(민간 25%↑ 또는 면적 1/2↑ / 공공 30%↑ 또는 면적 1/2↑) 해당 시 조치.',
    formulaOrExample: '동의율(소유자·면적 각 1/2↑) 지정 고시 전 확보 · 반대 민간 20% 재검토 / 25% 취소',
  },
  {
    id: 'reconstruction-transition',
    badge: '2025.6.26 보완',
    title: '재건축 경과규정 보완 (2025·2030 병행 적용)',
    summary:
      '’24.9.26. 시행일 이전 종전 「2025 정비기본계획」으로 주민공람한 단지도 종전 기준(현황용적률=기준용적률)을 유지하면서 2030 기본계획의 사업성 보정계수·건물 기부채납계수 등 완화 규정 병행 적용 가능.',
    formulaOrExample: '2025 기준(현황=기준용적률) 유지 + 2030 보정계수·건물 기부채납계수(1.0) 병행',
  },
];

export const HOUSING_FAR_SYSTEM_TABLE: HousingFarTableRow[] = [
  {
    zone: '1종일반',
    baseFar: '150%',
    allowableFar: '150%',
    upperFar: '200%',
    legalUpperFar: '200%',
    note: '기존 150→200·최대 5층 이하·+20%p 완화 시 170%',
  },
  {
    zone: '2종(7층)',
    baseFar: '170%',
    allowableFar: '190%',
    upperFar: '250%',
    legalUpperFar: '250%',
    note: '정비사업 시 2종일반 간주·공공기여 제외',
  },
  {
    zone: '2종일반',
    baseFar: '190%',
    allowableFar: '210%',
    upperFar: '250%',
    legalUpperFar: '250%',
    note: '허용 +10→+20%p 확대, 보정 시 최대 +40%p',
  },
  {
    zone: '3종일반',
    baseFar: '210%',
    allowableFar: '230%',
    upperFar: '250%',
    legalUpperFar: '300%',
    note: '역세권 뉴;홈 법상 120% 최대 360%',
  },
  {
    zone: '준주거',
    baseFar: '300%',
    allowableFar: '320%',
    upperFar: '400%',
    legalUpperFar: '500%',
    note: '역세권 250m·간선도로변 최대 350m 상향',
  },
  {
    zone: '준공업(공장 10%↓)',
    baseFar: '210%',
    allowableFar: '230%',
    upperFar: '250%',
    legalUpperFar: '400%',
    note: '주거·준공업 보정계수 적용 대상',
  },
  {
    zone: '상업(재건축)',
    baseFar: '400%',
    allowableFar: '420%',
    upperFar: '800%',
    legalUpperFar: '-',
    note: '비주거 20%→10%↑ 완화 가능',
  },
];

export const UPZONING_PUBLIC_CONTRIBUTION_TABLE: UpzoningContributionRow[] = [
  {
    step: '1단계 상향',
    rate: '10% 이상',
    changeNote: '기존 1종→2종·3종→준주거 15%에서 10%로 통일 하향',
  },
  {
    step: '2단계 상향',
    rate: '20% 이상',
    changeNote: '위원회 심의 인정 시 2단계 상향 허용',
  },
  {
    step: '3단계 상향',
    rate: '30% 이상',
    changeNote: '역세권·전략거점 등 다단계 상향 기준',
  },
  {
    step: '높이규제·과밀 제한',
    rate: '비례 감경',
    changeNote: '10% × 실제확보÷법상증가 (예: 20/50 → 4%)',
  },
  {
    step: '건물 기부채납 계수',
    rate: '1.0 (상향)',
    changeNote: '공공임대·전략육성시설 0.7→1.0 / 기타·현금 0.7',
  },
];

export const ALLOWABLE_INCENTIVE_12_ITEMS: AllowableIncentiveItem[] = [
  {
    category: '보행중심',
    name: '공공보행통로',
    baseBonus: '최대 10%p',
    detail: '수변친화 중복불가',
  },
  {
    category: '보행중심',
    name: '열린단지',
    baseBonus: '5%p',
    detail: '담장 미설치·개방형 배치',
  },
  {
    category: '세대맞춤형',
    name: 'BF(장애물 없는 생활환경)',
    baseBonus: '3~5%p',
    detail: '최우수 5% / 우수 4% / 일반 3%',
  },
  {
    category: '세대맞춤형',
    name: '돌봄시설',
    baseBonus: '최대 5%p',
    detail: '어린이집·키움센터 등',
  },
  {
    category: '세대맞춤형',
    name: '고령서비스시설',
    baseBonus: '최대 5%p',
    detail: '시니어 친화·여가복지시설',
  },
  {
    category: '세대맞춤형',
    name: '층간소음 저감',
    baseBonus: '3~5%p',
    detail: '바닥충격음 1급 5% / 2급 3%',
  },
  {
    category: '환경친화·안전',
    name: '친환경 건축물',
    baseBonus: '최대 7.5%p',
    detail: 'ZEB1 7.5%(15%)~ZEB5 5.5%(11%)·녹색 최우수 3%(6%), 보정 시 최대 15%p',
  },
  {
    category: '환경친화·안전',
    name: '우수디자인+장수명주택',
    baseBonus: '10~15%p',
    detail: '장수명 최우수 15% / 우수 10%',
  },
  {
    category: '환경친화·안전',
    name: '수변친화',
    baseBonus: '5%p',
    detail: '지천·수변 연계 공간 조성',
  },
  {
    category: '환경친화·안전',
    name: '방재안전',
    baseBonus: '최대 5%p',
    detail: '저류·침수방지·내진 등',
  },
  {
    category: '기타',
    name: '역사문화보전',
    baseBonus: '3%p',
    detail: '지역 역사·문화자원 보전 연계',
  },
  {
    category: '기타',
    name: '지역특화(미래전략)',
    baseBonus: '최대 5%p',
    detail: 'UAM·로봇·미래전략시설 등',
  },
];

/**
 * 2030 주거환경정비기본계획 (2025.6.26 변경 고시 제348호) 매크로 현황 (p.6, p.86, 표 45·48·75)
 */
export const HOUSING_MACRO_STATS_2030: HousingMacroStats2030 = {
  totalResidentialAreaSqKm: 313,
  totalLivingZonesCount: 116,
  livingZonesChangeNote: '기존 108→116개',
  redevOngoingCount: 102,
  redevOngoingAreaHa: 815,
  redevFastTrackCount: 47,
  redevAvgDurationLabel: '129.2개월(약 10.7년)',
  reconOngoingCount: 173,
  reconTopDistrictsNote: '서초 31 · 강남 29 · 영등포 21',
  reconAvgDurationLabel: '13년 3개월(준공 88개소)',
};

/**
 * 기부채납 상한용적률 산식 (본보고서 p.171, p.263)
 */
export const DONATION_UPPER_FAR_FORMULA: DonationUpperFarFormula = {
  formula: '상한용적률 = (기준)허용용적률 × {1 + 1.3×가중치×α토지 + (0.7 또는 1.0)×α건축물 + 0.7×α현금}',
  coeffRentalAndStrategic: '공공임대주택·전략육성시설 건축물 1.0',
  coeffOtherBuilding: '기타 건축물 0.7',
  coeffCash: '현금 기부채납 0.7',
  reference: '2030 주거환경정비기본계획(2025.6.26 변경) p.171·263',
};

/**
 * 주택정비형 재개발 구역지정 요건(표 70) · 소형주택 완화(표 56) · 동의율 절차(p.211)
 */
export const HOUSING_REDEV_DESIGNATION_RULES: HousingRedevDesignationRules = {
  mandatory: [
    { label: '구역 면적', value: '10,000㎡ 이상' },
    { label: '노후·불량건축물 동수', value: '60% 이상' },
  ],
  optionalNote: '아래 4개 중 1개↑ 충족 (노후동수 75%↑ 시 선택 충족 간주)',
  optional: [
    { label: '호수밀도', value: '60호/ha 이상' },
    { label: '과소필지', value: '40% 이상' },
    { label: '접도율 (’24.5.20 개정)', value: '40% 이하 (폭 4m→6m↑ 도로)', highlight: true },
    { label: '노후도 연면적', value: '60% 이상' },
  ],
  smallHousingNote: '소형주택 기준용적률 완화 최대 20%p (최고고도·자연경관·전역 1종 제한 폐지)',
  smallHousingTiers: [
    { area: '전용 40㎡ 이하', maxBonus: '최대 10%p' },
    { area: '40~50㎡ 이하', maxBonus: '최대 15%p' },
    { area: '50~60㎡ 이하', maxBonus: '최대 10%p' },
  ],
  consentSteps: [
    {
      stage: '입안요청 (사전검토)',
      requirement: '30% 이상',
      note: '기존 10%→30% 상향',
    },
    {
      stage: '정비구역 지정 동의율',
      requirement: '소유자·면적 각 1/2↑',
      note: '지정 고시 전 확보',
    },
    {
      stage: '조합직접설립 특례',
      requirement: '토지등소유자 과반수',
      note: '추진위원회 생략 가능',
    },
  ],
};

/**
 * 소규모정비형 주거환경개선사업 — 휴먼타운 2.0 전환 (본보고서 p.340~375)
 */
export const SMALL_SCALE_IMPROVEMENT_HUMAN_TOWN: HumanTown20Summary = {
  transitionNote: '기존 관리형 주거환경개선(72개소) → 소규모정비형(휴먼타운 2.0) 패러다임 전환',
  blindSpotAreaSqKm: 38.2,
  targetZonesBy2030: 30,
  annualPaceNote: '연평균 4개소 지정',
  perZoneSupportLabel: '구역당 최대 100억',
  totalSupportLabel: '총 3,000억 공공지원',
  linkageNote: '휴먼타운 2.0 + 국토부 뉴빌리지 사업 연계 추진',
  densitySpecialNote: '특별건축구역·건축협정 등 타법 밀도 완화 특례 적용 시 용적률 120% 완화',
};

/**
 * 「안정적 주택공급과 시민 주거안정을 위한 정비사업 사업성 개선방안 세부기준」(서울시 별도 방침)
 * - 2024.09.26. 고시 「2030 도시·주거환경정비기본계획」의 사업성 보정계수, 현황용적률 인정, 친환경 인센티브 보정계수(보정비율) 세부 운영기준
 */
export const FEASIBILITY_GUIDELINE_DETAILS: FeasibilityGuidelineDetail = {
  documentTitle: '정비사업 사업성 개선방안 세부기준 (서울시 방침)',
  basisNote:
    '’24.09.26. 「2030 도시·주거환경정비기본계획」 고시에 따른 별도 방침. 기본계획 일반기준을 따르되 본 방침을 우선 적용합니다.',
  landPriceTimingRules: [
    {
      label: '원칙 (사업시행인가)',
      criterion: '사업시행인가 직전 년도 공시지가(면적 가중평균)를 기준으로 보정계수 산출',
    },
    {
      label: '최초 정비계획 수립 시',
      criterion: '정비계획 주민공람 직전 년도 공시지가를 기준으로 산정',
    },
    {
      label: '2030 기본계획 고시 전 기 구역지정',
      criterion:
        '기본계획 고시 이후 최초 정비계획 변경 주민공람 또는 최초 사업시행계획 변경인가 신청일의 전년도 공시지가 기준',
    },
  ],
  historicalAvgComparison: {
    pdfBaseYear: '2023년 기준 (세부기준 PDF 원문)',
    pdfReconstructionAvg: 7_192_258,
    pdfRedevelopmentAvg: 5_861_129,
    activeBaseYear: '2025년 기준 (2026.2 서울시 공고 · 계산기 적용)',
    activeReconstructionAvg: 8_043_979,
    activeRedevelopmentAvg: 6_302_982,
    reconstructionSampleDesc: '표준지 중 아파트이면서 2·3종 일반주거지역 대지 200여 개소 면적 가중평균',
    redevelopmentSampleDesc:
      '표준지 중 1·2종 일반주거지역 대지 면적 가중평균 (대상구역은 모든 용도지역 대지[지목] 기준, β 향후 검토)',
  },
  ecoAndUpperFarRules: [
    {
      title: '친환경 인센티브 보정계수(보정비율) : 0 ~ 2.0 (α·β 제외)',
      detail:
        '상한용적률의 친환경 인센티브에는 허용용적률의 공시지가 보정계수만 적용하며(α·β 제외), 하한 1.0 제한 없이 0~2.0 범위를 그대로 적용합니다.',
    },
    {
      title: '허용용적률 상승량만큼 상한용적률 상승 (상한 총량 동일)',
      detail:
        '예시(3종일반, 보정계수 2.0): 기준/허용/상한/법상 210/230/250/300% → 210/250/270/300%로 허용(+20%p) 상승분만큼 상한도 +20%p 이동합니다.',
    },
    {
      title: '상한용적률 인센티브 산정 기준 허용용적률',
      detail:
        '기부채납 등에 따른 상한용적률 인센티브 산정 시 적용하는 허용용적률은 기준용적률 완화·현황용적률·사업성 보정계수를 적용하지 않았을 때의 값(3종일반 230%)으로 산정합니다.',
    },
    {
      title: '준공업지역 적용 한도 및 특별건축구역 지양',
      detail:
        '사업성 보정계수·현황용적률 인정은 주거지역 및 준공업지역에 한해 적용하며, 준공업지역은 도시정비법 제11조에 따라 도시계획 조례 용적률 범위까지 적용(용적률 완화 목적의 특별건축구역 지정 원칙적 지양).',
    },
  ],
  overcrowdedReconFarTable: [
    {
      zone: '제2종일반주거지역',
      baseFar: '190%',
      allowableFar: '현황용적률 (최대 250%)',
      upperFar: '허용용적률 + 20% (최대 270%)',
      legalMaxFar: '250%',
    },
    {
      zone: '제3종일반주거지역',
      baseFar: '210%',
      allowableFar: '현황용적률 (최대 300%)',
      upperFar: '허용용적률 + 20% (최대 320%)',
      legalMaxFar: '300%',
    },
    {
      zone: '3종일반 → 준주거',
      baseFar: '210%',
      allowableFar: '현황용적률 (최대 400%)',
      upperFar: '400%',
      legalMaxFar: '허용용적률의 125% (최대 500%)',
    },
    {
      zone: '준주거지역',
      baseFar: '300%',
      allowableFar: '현황용적률 (최대 500%)',
      upperFar: '허용용적률 + 20% (최대 500%)',
      legalMaxFar: '500%',
    },
    {
      zone: '준공업지역',
      baseFar: '210%',
      allowableFar: '현황용적률 (최대 조례용적률)',
      upperFar: '허용용적률 + 20% (최대 270%)',
      legalMaxFar: '400%',
    },
  ],
  overcrowdedReconFormula: {
    allowableTotalFormula: '허용용적률 총량 = 현황용적률 − 기준용적률',
    itemRateFormula: '항목별 인센티브요율 = 기본계획 인센티브율 × (허용용적률 총량 ÷ 20%)',
    upperFarFormula3Type:
      '(과밀단지) 상한용적률 = 허용용적률 + (230% × 1.3 × 가중치 × α토지 + 230% × 0.7 × α현금·건축물)',
    upzoningContributionFormula:
      '종상향 공공기여율 = 기본계획상 종상향 공공기여율 × (실제 최대용적률 증가량 ÷ 기본계획상 최대용적률 증가량)',
    upzoningExample:
      '예시) 3종일반 → 준주거 종상향 시 최대 용적률을 400%만 허용하면: 10% × (100% ÷ 200%) = 5%',
  },
  overcrowdedReconSpecialRules: [
    '보정계수 추가 허용: 허용용적률 총량 중 20% 범위까지 사업성 보정계수 적용 가능 (예: 현황 270% + 계수 2.0 → 허용 290%, 계수 1.5 → 허용 280%)',
    '고밀 재건축 의무요건: 장수명주택 ‘우수’등급 이상 의무화 + 친환경 기준 법적 의무기준보다 1단계 상향 적용',
    '역세권 뉴;홈(도시정비법 제66조제2항제1호): 법적상한용적률의 120%까지 허용 (3종일반 300% + 60% = 360%)',
    '허용 300% 이상 과밀단지: 용도지역 상향하여 현황용적률까지 허용 인정하되, 최대 용적률은 현황용적률의 125%로 제한(현황의 25%만 추가)',
  ],
  overcrowdedReconFootnotes: [
    '현황용적률이 법적상한용적률을 초과하더라도 시행자(조합)가 원할 경우 용도지역 유지 가능(법적상한용적률까지만 허용용적률 적용 가능)',
    '위 표의 허용용적률은 사업성 보정계수까지 적용된 허용용적률을 뜻함',
  ],
  redevOverlapCases: [
    {
      id: 'overlap-above',
      category: 'overlap',
      title: '완화 범위 이상 (2종 초과 30%)',
      condition: '현황 226% > 완화 범위(210%) · 미적용',
      rawCalculated: '226%',
      appliedBaseFar: '226%',
      allowableFar: '246% (250%)',
      upperFar: '250%',
      legalMaxFar: '250%',
      note: '소수점 첫째자리 올림 · 괄호는 사업성 보정계수 적용 시 최대 허용용적률',
    },
    {
      id: 'overlap-within',
      category: 'overlap',
      title: '완화 범위 이내 (2종 초과 15%)',
      condition: '현황 208% < 완화 범위(210%) · 최대 210%',
      rawCalculated: '208%',
      appliedBaseFar: '210%',
      allowableFar: '230% (250%)',
      upperFar: '250%',
      legalMaxFar: '250%',
      note: '현황용적률이 기준용적률 완화(+20%p) 이내인 경우에 한해 완화 범위 내 중복 허용',
    },
  ],
  redevUpzoningCapCases: [
    {
      id: 'upzone-1to2',
      category: 'upzone',
      title: '1종일반 → 2종일반 (초과 45%)',
      condition: '변경 후 2종 기준(190%) 초과 불가',
      rawCalculated: '195%',
      appliedBaseFar: '190%(O) / 195%(X)',
      allowableFar: '210% (230%)',
      upperFar: '250%',
      legalMaxFar: '250%',
      note: '2종일반 용적률 체계 190/210/250/250%와의 형평성 유지',
    },
    {
      id: 'upzone-2to3',
      category: 'upzone',
      title: '2종일반 → 3종일반 (초과 40%)',
      condition: '변경 후 3종 기준(210%) 초과 불가',
      rawCalculated: '240%',
      appliedBaseFar: '210%(O) / 240%(X)',
      allowableFar: '230% (250%)',
      upperFar: '300%*',
      legalMaxFar: '300%',
      note: '*완화 적용 시 상한은 최대 법적상한까지 가능(기존 상한 인센티브량 3종 20%p 유지)',
    },
  ],
  redevAdditionalNotes: [
    '현황용적률 및 사업성 보정계수를 적용한 구역에서 순부담에 따른 상한용적률 인센티브 구간이 없거나 부족하면 용도지역 (일부)상향을 검토할 수 있으며, 상향이 어려워도 위원회 인정 기반시설은 설치해야 합니다.',
    '기준용적률 완화, 현황용적률 인정, 사업성 보정계수 적용 시 상한용적률은 해당 용도지역(용도지역이 상향된 경우 상향된 용도지역)의 법적상한용적률까지 적용 가능합니다.',
  ],
  adminRules: {
    target: '재건축사업 및 주택정비형 재개발사업',
    detachedHouseRule: '단독주택재건축사업은 주택정비형 재개발사업 기준 적용',
    promotionDistrictRule: '재정비촉진지구 내 사업은 향후 별도 기준(안)을 마련하여 적용 예정',
    effectiveDate: '즉시 시행',
    transitionalRule:
      '기존 정비구역도 적용 가능. 단, 착공 이후 사업장은 기 계획된 공공기여량 최대한 유지 및 일반분양에 지장이 없는 범위 내에서 적용 가능',
  },
};


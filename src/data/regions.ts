import type { RegionData, RegionId } from '../types/planning';
import { REGION_LAYER3_PLANS, REGION_SCORECARDS } from './layer3';

const RAW_REGIONS: RegionData[] = [
  {
    id: 'dosim',
    name: '도심권',
    shortName: '도심권',
    englishCode: 'CBD · CENTRAL',
    districts: ['종로구', '중구', '용산구'],
    directionQuote: '첨단과 전통이 공존하는 미래 도심 재탄생',
    svgPath:
      'M 442 188 L 476 198 L 494 248 L 515 300 L 544 336 L 548 378 L 534 418 L 536 466 L 495 488 L 445 480 L 386 442 L 408 412 L 426 368 L 412 318 L 425 260 Z',
    labelPos: { x: 506, y: 404 },
    fillTint: '#EEF2FF',
    hoverTint: '#E0E7FF',
    activeTint: '#C7D2FE',
    accentColor: '#3730A3',
    corridorIds: ['global_finance'],
    relatedGoalIds: ['hub_innovation', 'infra_3d', 'beyond_zoning', 'walkable_city'],
    keyMetrics: {
      hubCountLabel: '1도심 · 1광역 · 1지역',
      primaryAxis: '국제경쟁 혁신축 · 4+1 도심축',
      coreTheme: '녹지생태도심 · 용산 국제업무 · 경부선 지하화',
    },
    investment: {
      visionSummary:
        '서울도심(3도심)과 3도심에 준하는 국가상징거점 용산(7광역중심), 창조산업 지원거점 동대문(12지역중심)이 결합된 수도 서울의 핵심 권역입니다. 북악산~청와대~광화문~서울역~용산~한강을 잇는 국가중심공간과 4+1 도심 발전축을 중심으로 국제 비즈니스·역사문화·도심형 주거가 공존하는 복합도심으로 재편됩니다.',
      infraCatalysts: [
        '서울역~용산역 경부선 철도 지하화 및 상부 선형공원 조성으로 동서 단절 해소',
        '용산정비창 국제업무지구·MICE 개발, 캠프킴·수송부 복합업무·국제관광문화 거점화',
        '광역급행철도 GTX-A(광화문·시청 신설 제안 검토)·GTX-B(용산, 종로3가·동대문 신설 검토) 및 신분당선 서북부연장',
        '종묘~세운상가~퇴계로~남산~용산공원~한강 남북녹지축 복원 및 녹지생태도심 정비 인센티브',
        '강변북로 재구조화, 용산 남북축 지하도로 검토 및 용산 UAM 복합환승센터 구상',
      ],
      promisingAssets: [
        '프라임 업무·상업 복합시설',
        '세운·용산 도시정비형 재개발',
        '도심 직주근접 주상복합·신축 주거',
        '역세권 고밀 복합개발 자산',
      ],
      investmentOneLiner:
        '일률적 높이 규제 완화와 녹지생태도심 인센티브, 용산·서울역 입체복합개발이 맞물려 서울 내 최상위 핵심 자산의 희소성과 용적률 레버리지가 동시 확대되는 권역입니다.',
      risks: [
        '한양도성·궁궐·한옥밀집지역 등 역사문화재 주변 경관·보존 규제와의 정합성 검토 필요',
        '경부선 지하화, 용산공원 조성, 캠프킴 이전 등 중앙정부 협의 및 장기간 재원 조달 변수',
        '세운·충무로·동대문 도심 제조업(귀금속·인쇄·패션) 영세사업자 보호 및 임대산업시설 의무 비율',
      ],
    },
    layer2Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 2 · Layer 2 연동 예정',
      plannedTopics: [
        '녹지생태도심 재창조 전략(건폐율 축소 + 공개공지 확대 → 용적률·높이 완화)',
        '도시정비형 재개발사업 주거비율 상향 및 공공기여 기준',
        '용산·세운·한남 일대 정비구역별 사업성 보정계수',
      ],
      previewNote:
        '2단계에서 「2030 도시·주거환경정비기본계획」의 도심 정비사업 용적률·공공기여 룰이 이 영역에 연동됩니다.',
    },
    layer3Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 3 · Layer 3 연동 예정',
      plannedTopics: [
        '용산국제업무지구 단계별 착공·분양 마일스톤 및 앵커 테넌트 유치 현황',
        '세운지구 녹지축 선도사업 실행 스케줄',
        '강북·도심권 대개조 핵심 재정 투입 사업 트래킹',
      ],
      previewNote:
        '3단계에서 2026 G3·서울 대개조 실행전략의 구체적 착공 일정과 정책 모멘텀이 반영됩니다.',
    },
  },
  {
    id: 'dongbuk',
    name: '동북권',
    shortName: '동북권',
    englishCode: 'NE · NORTHEAST',
    districts: ['성동구', '광진구', '동대문구', '중랑구', '성북구', '강북구', '도봉구', '노원구'],
    directionQuote: '신성장·교통경제거점으로의 도약을 통한 균형발전 도모',
    svgPath:
      'M 442 188 L 472 148 L 506 118 L 540 74 L 575 44 L 618 52 L 665 62 L 698 118 L 718 178 L 732 242 L 762 286 L 754 344 L 758 392 L 742 424 L 696 464 L 635 448 L 575 445 L 536 466 L 534 418 L 548 378 L 544 336 L 515 300 L 494 248 L 476 198 Z',
    labelPos: { x: 540, y: 170 },
    fillTint: '#F1F5F9',
    hoverTint: '#E2E8F0',
    activeTint: '#CBD5E1',
    accentColor: '#1E3A8A',
    corridorIds: ['youth_tech'],
    relatedGoalIds: ['hub_innovation', 'infra_3d', 'waterfront', 'walkable_city'],
    keyMetrics: {
      hubCountLabel: '2광역 · 3지역중심',
      primaryAxis: '청년첨단 혁신축 (바이오·의료·ICT)',
      coreTheme: 'GTX-B/C 결절 · 동부간선 지하화 · 노후택지 정비',
    },
    investment: {
      visionSummary:
        '청량리·왕십리와 창동·상계 2대 광역중심, 성수·망우·미아 3개 지역중심이 「청년첨단 혁신축(창동·상계—광운대—홍릉—청량리·왕십리—성수·건대)」으로 연결됩니다. 베드타운 성격에서 벗어나 바이오·의료 R&D, ICT·지식기반, K-POP 문화산업과 광역철도 허브가 결합된 동북부 신경제거점으로 도약합니다.',
      infraCatalysts: [
        '청량리역 광역환승센터·철도 상부 입체복합개발 및 GTX-B/C·KTX 동북부 연장(수서~청량리~광운대~창동~의정부)',
        '창동차량기지·도봉운전면허시험장 이전 대규모 가용지 복합개발 및 창동 서울아레나 조성',
        '동부간선도로(중랑천 구간) 지하화 및 지상부 수변·문화녹지축 재편, 강변북로 재구조화',
        '광운대 역세권 물류부지 신경제거점 개발 및 성수 삼표레미콘 부지·서울숲·한강 랜드마크화',
        '동북선·면목선·우이신설 연장선·강북횡단선 및 4·7호선 급행화로 교통 소외지역 해소',
      ],
      promisingAssets: [
        '노원 상계·중계 대규모 노후 택지 재건축',
        '청량리·광운대·창동 역세권 복합개발 주거·업무',
        '성수 준공업지역 지식산업·상업·수변 랜드마크',
        '경전철·GTX 신규 환승역세권 정비구역',
      ],
      investmentOneLiner:
        '서울 내 최대 규모의 철도·차량기지 가용지(창동·광운대·청량리)와 30년 초과 노후 택지(노원 33.9%)가 집중되어, 교통망 확충과 선제적 정비계획이 결합될 때 가장 큰 체질 개선이 기대되는 권역입니다.',
      risks: [
        '창동차량기지·면허시험장 이전, 경원선·4호선 지상구간 입체화 등 사업 기간 장기화 리스크',
        '노원 상계·중계 등 대단지 재건축 시 낮은 용적률 여유 및 공사비 상승에 따른 분담금 변수',
        '북한산·도봉산·수락산 구릉지 연접부 경관·고도 관리 기준 및 경전철(강북횡단선 등) 예타 변동성',
      ],
    },
    layer2Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 2 · Layer 2 연동 예정',
      plannedTopics: [
        '노원 상계·중계 노후계획도시 정비기본계획 및 사업성 보정계수 최대 적용 구간',
        '동북권 역세권 활성화사업(용도지역 상향 + 공공기여) 적용 사례',
        '모아타운·신속통합기획 집중 구역 분포',
      ],
      previewNote:
        '2단계에서 동북권 노후 택지지구와 저층주거지의 정비사업 사업성 개선 룰이 상세 반영됩니다.',
    },
    layer3Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 3 · Layer 3 연동 예정',
      plannedTopics: [
        '강북권 대개조 프로젝트(창동·상계 S-DBC, 광운대 역세권, 동부간선 지하화) 공정률',
        '성수 삼표부지 사전협상 및 수변 랜드마크 실행 타임라인',
        '청량리·왕십리 복합환승센터 국비·시비 매칭 현황',
      ],
      previewNote:
        '3단계에서 2026 강북권 대개조 실행전략 및 핵심 앵커 사업의 연도별 마일스톤이 업데이트됩니다.',
    },
  },
  {
    id: 'seobuk',
    name: '서북권',
    shortName: '서북권',
    englishCode: 'NW · NORTHWEST',
    districts: ['은평구', '서대문구', '마포구'],
    directionQuote: '지역 연계 강화 및 특화산업 육성을 통한 창조문화거점 구축',
    svgPath:
      'M 442 188 L 425 260 L 412 318 L 426 368 L 408 412 L 386 442 L 328 420 L 265 385 L 195 342 L 212 305 L 252 268 L 302 212 L 340 158 L 395 145 Z',
    labelPos: { x: 310, y: 262 },
    fillTint: '#F8FAFC',
    hoverTint: '#E2E8F0',
    activeTint: '#CBD5E1',
    accentColor: '#4338CA',
    corridorIds: ['culture_media', 'global_finance'],
    relatedGoalIds: ['hub_innovation', 'waterfront', 'infra_3d', 'walkable_city'],
    keyMetrics: {
      hubCountLabel: '1광역 · 3지역중심',
      primaryAxis: '감성문화 혁신축 · 국제경쟁 혁신축 연계',
      coreTheme: '상암·수색 통합 · GTX-A 연신내 · 경의선 지하화',
    },
    investment: {
      visionSummary:
        '상암·수색 광역중심과 연신내·불광, 신촌, 마포·공덕 3개 지역중심으로 구성되며, 상암 DMC—마곡—김포공항을 잇는 「감성문화 혁신축」과 마포·공덕을 경유하는 「국제경쟁 혁신축」이 교차합니다. 방송·디지털미디어, 대학 캠퍼스 창업, 금융·핀테크 지원 기능이 결합된 창조문화거점으로 육성됩니다.',
      infraCatalysts: [
        '수색역세권·철도차량기지 복합개발 및 경의선 단절 해소(마포~은평 연계), 상암~난지도~마곡 연결 강화',
        'GTX-A 연신내역 광역거점화 및 서울혁신파크 부지 업무·상업·주거·창업 경제문화타운 조성',
        '경의중앙선(수색·가좌~북아현~신촌~서울역) 지선 지하화 검토 및 상부공원·신촌 창업플랫폼 구축',
        '서부운전면허시험장·은평공영차고지·마포농수산물시장 저이용 유휴부지 복합개발',
        '서부선·강북횡단선·대장홍대선·통일로 지하화 및 홍제천·불광천·마포새빛문화숲 수변 거점화',
      ],
      promisingAssets: [
        '마포·공덕 직주근접 신축 아파트 및 오피스',
        '상암·수색 철도부지 인접 재개발·복합상업',
        '연신내·불광 GTX-A 역세권 복합주거',
        '신촌·홍대·가좌 청년 임대·창업 상업시설',
      ],
      investmentOneLiner:
        '마포·공덕의 도심·여의도 직주근접 프리미엄이 견고한 가운데, 수색역세권 통합개발과 GTX-A 연신내·서울혁신파크가 은평·서대문의 저평가 일자리 공백을 메우는 구조입니다.',
      risks: [
        '은평구 일대 폭우 재해취약성(개발사업 진행 및 순인구 증가 요인) 및 경사지 방재 비용 고려',
        '신분당선 서북부연장·서부선·강북횡단선 등 신규 철도 노선의 사업성·민자 협상 지연 리스크',
        '서울혁신파크 및 서부운전면허시험장 개발 방식·공공성 비율 조정에 따른 착공 시점 변동',
      ],
    },
    layer2Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 2 · Layer 2 연동 예정',
      plannedTopics: [
        '마포·서대문·은평 구릉지 및 저층주거지 정비사업 규제 완화 룰',
        '북아현·수색증산·불광 일대 재정비촉진지구 용적률 인센티브',
        '대학가(신촌·홍대) 청년·도심형 복합주거 기준',
      ],
      previewNote:
        '2단계에서 서북권 재개발·신속통합기획 구역의 높이·용적률 적용 기준이 추가됩니다.',
    },
    layer3Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 3 · Layer 3 연동 예정',
      plannedTopics: [
        '상암 재창조(대관람차·수변문화·DMC 랜드마크) 실행 로드맵',
        '서울혁신파크 복합개발 민간사업자 공모 및 일정',
        '강변북로 지하화·입체화 서북권 구간 추진 계획',
      ],
      previewNote:
        '3단계에서 서북권 핵심 유휴부지 및 상암·수색 통합 프로젝트의 실행 전략이 연동됩니다.',
    },
  },
  {
    id: 'seonam',
    name: '서남권',
    shortName: '서남권',
    englishCode: 'SW · SOUTHWEST',
    districts: ['강서구', '양천구', '구로구', '금천구', '영등포구', '동작구', '관악구'],
    directionQuote: '교육·문화자원을 기반으로 신산업 기반 혁신',
    svgPath:
      'M 105 290 L 195 342 L 265 385 L 328 420 L 386 442 L 445 480 L 495 488 L 494 542 L 502 594 L 484 646 L 422 668 L 362 672 L 320 648 L 288 608 L 252 588 L 196 566 L 152 548 L 164 502 L 128 466 L 82 422 L 58 372 Z',
    labelPos: { x: 184, y: 514 },
    fillTint: '#EFF6FF',
    hoverTint: '#DBEAFE',
    activeTint: '#BFDBFE',
    accentColor: '#1D4ED8',
    corridorIds: ['global_finance', 'culture_media'],
    relatedGoalIds: ['hub_innovation', 'infra_3d', 'beyond_zoning', 'future_mobility'],
    keyMetrics: {
      hubCountLabel: '1도심 · 2광역 · 3지역중심',
      primaryAxis: '국제경쟁 혁신축 · 감성문화 혁신축',
      coreTheme: '여의도 금융코어 · 준공업 혁신 · 경부·경인선 지하화',
    },
    investment: {
      visionSummary:
        '여의도·영등포(3도심)와 마곡·가산대림(2광역중심), 목동·봉천·사당이수(3지역중심) 등 총 6개 중심지가 포진한 서울 최대 다핵 산업권역입니다. 국제디지털금융(여의도), R&D(마곡), IoT·제조융합(G밸리), 산학벤처(관악S밸리)가 결합되며 준공업지역 유연화와 대규모 이전적지 개발이 핵심 동력입니다.',
      infraCatalysts: [
        '여의도 국제디지털금융 혁신코어(용산 연계), 여의도역 GTX-B 복합환승센터, UAM 시범노선(도심~김포공항)',
        '영등포~신도림 경부선·경인선 지상철도 단계적 지하화 및 국회대로 지하화·올림픽대로 여의도구간 입체화',
        '구로차량기지 이전적지·공군부대 이전부지·온수산업단지·서부트럭터미널·시흥유통센터 첨단 복합개발',
        '김포공항 도시재생혁신지구·통합연계환승센터와 마곡 R&D·MICE 클러스터 기능 연계',
        '양천구 목동 대규모 노후 아파트 선제적 정비관리 및 목동유수지·운동장 복합문화·스타트업 거점화',
      ],
      promisingAssets: [
        '여의도·목동 초고층·대단지 재건축 아파트',
        '영등포·문래·가산 준공업 복합개발(업무·주거)',
        '마곡·김포공항 R&D·MICE 배후 상업·업무',
        '신안산선·서부선·신림선 신규 역세권 주거',
      ],
      investmentOneLiner:
        '35층 규제 폐지·Beyond Zoning의 최대 수혜지인 여의도·목동 재건축과 준공업지역(영등포·G밸리·온수) 고도화가 맞물려 주거와 일자리 가치가 동반 재평가되는 권역입니다.',
      risks: [
        '구로차량기지 이전지 협의 지연 및 경부선·경인선 지하화 재원 확보의 중장기 불확실성',
        '서남권~동남권 간 지하철 2·9호선 및 서부간선·남부순환로 상습 혼잡 해소 시점',
        '준공업지역 내 과도한 주거비율 제한 원칙(산업기능 유지 의무)과 공항 고도제한(강서·양천 일부)',
      ],
    },
    layer2Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 2 · Layer 2 연동 예정',
      plannedTopics: [
        '여의도·목동 재건축 35층 폐지 이후 정성적 스카이라인·용적률 심의 기준',
        '준공업지역 공동주택 용적률 완화 및 산업·주거 복합비율 룰',
        '노량진·신길·가리봉·독산 노후주거지 정비사업 현황',
      ],
      previewNote:
        '2단계에서 여의도·목동 정비사업 룰과 준공업지역 용적률 완화 기준이 상세 연동됩니다.',
    },
    layer3Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 3 · Layer 3 연동 예정',
      plannedTopics: [
        '서남권 대개조 구상(준공업지역 혁신·서부트럭터미널·김포공항 혁신지구) 실행 과제',
        '여의도 금융중심 지구단위계획 및 한강 수변문화지구 선도사업',
        '신안산선·GTX-B 개통 타임라인별 수혜 구간 분석',
      ],
      previewNote:
        '3단계에서 2026 서남권 대개조 핵심 프로젝트와 실행 일정이 연결됩니다.',
    },
  },
  {
    id: 'dongnam',
    name: '동남권',
    shortName: '동남권',
    englishCode: 'SE · SOUTHEAST',
    districts: ['서초구', '강남구', '송파구', '강동구'],
    directionQuote: '글로벌 경쟁력 강화 및 기존 주거지의 계획적 관리 도모',
    svgPath:
      'M 495 488 L 536 466 L 575 445 L 635 448 L 696 464 L 742 424 L 794 368 L 848 356 L 864 404 L 834 448 L 816 496 L 824 544 L 778 598 L 732 628 L 678 644 L 638 686 L 588 696 L 540 662 L 484 646 L 502 594 L 494 542 Z',
    labelPos: { x: 604, y: 642 },
    fillTint: '#EEF2FF',
    hoverTint: '#E0E7FF',
    activeTint: '#C7D2FE',
    accentColor: '#312E81',
    corridorIds: ['future_convergence'],
    relatedGoalIds: ['hub_innovation', 'infra_3d', 'future_mobility', 'beyond_zoning'],
    keyMetrics: {
      hubCountLabel: '1도심 · 1광역 · 2지역중심',
      primaryAxis: '미래융합 혁신축 (AI·R&D·로봇·MICE)',
      coreTheme: '국제교류복합지구 · 경부간선 입체화 · 양재 AI·수서 로봇',
    },
    investment: {
      visionSummary:
        '강남(3도심), 잠실(7광역중심), 수서·문정 및 천호·길동(2지역중심)으로 구성된 대한민국 최고 수준의 업무·MICE·주거 권역입니다. 강남~삼성—잠실—양재 R&D·개포 포이밸리—수서·문정을 잇는 「미래융합 혁신축」을 통해 글로벌 비즈니스와 AI·로봇·미래모빌리티 생태계를 통합합니다.',
      infraCatalysts: [
        '코엑스·영동대로 복합개발·현대차 GBC·서울의료원·잠실운동장·SETEC 연계 국제교류복합지구 조성',
        '경부간선도로(양재~한남) 입체복합화 및 잠원·반포·서초 IC 상부 업무·문화 거점 창출',
        '삼성역 광역복합환승센터(GTX-A/C·SRT 통합운영 검토·UAM) 및 잠실 UAM 터미널·강일역 복합환승센터',
        '양재 AI R&D 혁신지구(특별개발진흥지구 검토), 수서 로봇산업 거점·차량기지 복합개발, 고덕비즈밸리 연계',
        '반포대로 문화축(세빛섬~고속버스터미널 복합개발~정보사부지~예술의전당) 및 한강·탄천 친수공간 재편',
      ],
      promisingAssets: [
        '압구정·반포·잠실·대치·개포 한강변·역세권 재건축',
        '테헤란로·영동대로·경부IC 프라임 오피스·복합상업',
        '수서·문정·양재·고덕 첨단업무·지식산업·직주근접 주거',
        '천호·길동 역세권 고밀복합 및 정비사업',
      ],
      investmentOneLiner:
        '국제교류복합지구·경부간선도로 입체화·GTX-A/C로 글로벌 핵심 업무기능이 동서·남북으로 확장되며, 35층 폐지 이후 한강변·초역세권 정비자산의 가치 격차가 더욱 공고해지는 권역입니다.',
      risks: [
        '노후 아파트 재건축이 지역 주택시장에 미치는 파급효과를 고려한 규모·시기 조절(계획적 정비) 변수',
        '토지거래허가구역·공공기여 비율·임대주택 의무화 등 강력한 시장 안정화 및 개발이익 환수 장치',
        '현대차 GBC 설계 변경, 위례신사선·위례과천선 등 광역철도 민자·재정 협의에 따른 일정 변동',
      ],
    },
    layer2Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 2 · Layer 2 연동 예정',
      plannedTopics: [
        '압구정·잠실·대치·반포 한강변 스카이라인(35층 폐지) 및 공공기여(수변 공공공간) 기준',
        '동남권 노후 공공임대단지 순차 재건축 및 자족형 복합단지 룰',
        '강남·서초·송파·강동 정비구역별 용적률 상한 및 임대비율',
      ],
      previewNote:
        '2단계에서 동남권 핵심 재건축 단지의 높이·공공기여·시기조절 룰이 연동됩니다.',
    },
    layer3Slot: {
      status: 'upcoming',
      phaseLabel: 'Phase 3 · Layer 3 연동 예정',
      plannedTopics: [
        '영동대로 지하공간 복합개발·잠실 스포츠·MICE 민간투자사업 착공 현황',
        '경부간선도로 지하화 선도구간 및 고속버스터미널·수서역세권 복합개발 실행 전략',
        '강동 고덕비즈밸리·강동하남남양주선 개통 일정 트래킹',
      ],
      previewNote:
        '3단계에서 2026 G3 글로벌 허브·동남권 메가 프로젝트 실행 스케줄이 반영됩니다.',
    },
  },
];

export const REGIONS: RegionData[] = RAW_REGIONS.map((region) => ({
  ...region,
  layer3: REGION_LAYER3_PLANS[region.id],
  scorecard: REGION_SCORECARDS[region.id],
}));

export const REGION_MAP: Record<RegionId, RegionData> = REGIONS.reduce(
  (acc, region) => {
    acc[region.id] = region;
    return acc;
  },
  {} as Record<RegionId, RegionData>,
);

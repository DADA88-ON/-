import type { RegionId } from '../types/planning';
import type { SnapshotCardData } from './blogArchiveLogic';
import { getRegionLivingZonePlan } from './livingZoneLogic';

export type BlogTonePreset = 'investment' | 'enduser' | 'policy';

export interface BlogTonePresetOption {
  id: BlogTonePreset;
  label: string;
  shortDesc: string;
  guidance: string;
}

export const BLOG_TONE_PRESETS: BlogTonePresetOption[] = [
  {
    id: 'investment',
    label: '실전 투자 리포트',
    shortDesc: '사업성·용적률·호재 중첩 중심',
    guidance:
      '부동산 투자 애널리스트 시선으로 3층 레이어(2040 공간위계 × 2030 정비사업성 × 2026 실행예산)의 교차 레버리지, 유망 자산 유형, 사업성 보정계수·분담금 리스크를 명료하고 논리적으로 해설하세요.',
  },
  {
    id: 'enduser',
    label: '실거주 입지 해설',
    shortDesc: '교통·생활인프라·주거환경 변화',
    guidance:
      '내 집 마련 및 갈아타기 실수요자 시선으로 출퇴근 교통망 개선, 공원·수변·생활SOC 확충, 노후 단지 정비에 따른 향후 5~10년 정주 여건 변화와 주의점을 친근하고 알기 쉽게 풀어쓰세요.',
  },
  {
    id: 'policy',
    label: '정책·정비사업 요약',
    shortDesc: '최신 고시·규제 완화 핵심 정리',
    guidance:
      '서울시 도시계획·정비기본계획 최신 변경 고시와 2026 실행계획의 핵심 룰 변화(정비가능구역, 보정계수, 역세권 규제 완화, 권역 대개조 예산)를 독자가 한눈에 이해할 수 있게 체계적으로 브리핑하세요.',
  },
];

export interface SnapshotSectionFlags {
  showHeader: boolean;
  showThreeLayerMatrix: boolean;
  showPointsAndRisks: boolean;
  showScoreBars: boolean;
  showWatermarkFooter: boolean;
}

export interface BlogGenerationPayload {
  cardData: SnapshotCardData;
  regionId: RegionId | 'all';
  hubId: string | null;
  customTopic: string;
  tone: BlogTonePreset;
  watermarkText: string;
  visibleSections: SnapshotSectionFlags;
  livingZoneDigest?: string;
}

export interface GeneratedBlogSection {
  heading: string;
  body: string;
  bullets: string[];
}

export interface GeneratedBlogPost {
  titles: string[];
  subtitle: string;
  intro: string;
  imagePlacementNote: string;
  sections: GeneratedBlogSection[];
  checklist: string[];
  closing: string;
  hashtags: string[];
}

export const BLOG_POST_JSON_SCHEMA = {
  type: 'object',
  properties: {
    titles: {
      type: 'array',
      description: '네이버 블로그 검색 노출과 클릭률을 고려한 추천 제목 3개',
      items: { type: 'string' },
    },
    subtitle: {
      type: 'string',
      description: '포스팅 핵심을 한 문장으로 요약하는 부제',
    },
    intro: {
      type: 'string',
      description: '독자의 시선을 끌고 글의 배경과 결론 방향을 제시하는 도입부 (2~3문단)',
    },
    imagePlacementNote: {
      type: 'string',
      description: '함께 저장한 860px 요약 인포그래픽 카드를 본문 어느 위치에 어떤 캡션과 함께 넣으면 좋은지 1~2문장 가이드',
    },
    sections: {
      type: 'array',
      description: '본문 핵심 소제목 섹션 3~4개',
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string', description: '섹션 소제목' },
          body: { type: 'string', description: '충실한 해설 본문 (2~4문장, 줄바꿈 포함 가능)' },
          bullets: {
            type: 'array',
            description: '독자가 빠르게 스캔할 수 있는 핵심 요약 포인트 2~4개',
            items: { type: 'string' },
          },
        },
        required: ['heading', 'body', 'bullets'],
      },
    },
    checklist: {
      type: 'array',
      description: '임장·투자·실거주 의사결정 전 반드시 확인할 체크리스트 3~4개',
      items: { type: 'string' },
    },
    closing: {
      type: 'string',
      description: '핵심 결론 정리 및 독자 소통(댓글·이웃추가 유도) 마무리 멘트',
    },
    hashtags: {
      type: 'array',
      description: '네이버 블로그 검색 최적화 해시태그 8~10개 (# 기호 제외)',
      items: { type: 'string' },
    },
  },
  required: [
    'titles',
    'subtitle',
    'intro',
    'imagePlacementNote',
    'sections',
    'checklist',
    'closing',
    'hashtags',
  ],
} as const;

/**
 * Generates 3 tailored topic quick-pick suggestions aligned with the active snapshot card.
 */
export function buildSuggestedTopics(
  cardData: SnapshotCardData,
  regionId: RegionId | 'all',
): string[] {
  const cleanTitle = cardData.title
    .replace(/^★\s*/, '')
    .replace(/\s*3-Layer 투자 리포트$/, '')
    .replace(/\s*3층 레이어 투자 리포트$/, '')
    .trim();

  if (regionId === 'dongnam' && cardData.slug === 'dongnam') {
    return [
      '동남권 2030 주거생활권(강남·서초·송파·강동) 재건축 핵심 축 비교',
      '강남·잠실 정비가능구역 NEW 지정과 고덕·강일 G3 광역도심 격상 의미',
      '동남권 실거주 갈아타기 vs 정비사업 투자, 지금 체크할 3가지 변수',
    ];
  }

  if (cardData.slug === 'seoul-all-overview') {
    return [
      '2026 G3 서울플랜(86.1조) + 3층 레이어 중첩 핵심 수혜지 TOP 정리',
      '사업성 보정계수 2.0과 325개 역세권 규제 완화, 강북·서남권 판도 변화',
      '2040 기본계획부터 2026 대개조 2.0까지: 서울 부동산 입지 지도 읽는 법',
    ];
  }

  if (cardData.isTripleOverlap) {
    return [
      `${cleanTitle} 3중 호재 중첩 분석: 2040·2030·2026 정책이 만나는 이유`,
      `${cleanTitle} 실거주 vs 투자 관점 핵심 체크포인트와 리스크 점검`,
      `${cleanTitle} 정비사업 룰 변화와 향후 5년 입지 가치 재평가 포인트`,
    ];
  }

  return [
    `${cleanTitle} 3-Layer 핵심 정리: 공간위계·정비사업성·2026 실행계획`,
    `${cleanTitle} 실거주 관점에서 본 교통·주거환경 변화와 유의사항`,
    `${cleanTitle} 정비사업 사업성과 유망 자산 유형 핵심 브리핑`,
  ];
}

/**
 * Extracts a concise summary of 2030 living zone plans when available (currently Dongnam 4 districts / 22 zones).
 */
export function buildLivingZoneDigest(regionId: RegionId | 'all'): string | undefined {
  const plan = getRegionLivingZonePlan(regionId);
  if (!plan) return undefined;

  const districtLines = plan.districtSummaries.map((district) => {
    const sampleZones = plan.livingZones
      .filter((z) => z.districtName === district.districtName)
      .slice(0, 3)
      .map((z) => `${z.name}(${z.dongs.slice(0, 3).join('·')})`)
      .join(', ');
    return `- ${district.districtName} (${district.zoneCount}개 생활권): ${district.managementFocus} / 대표 생활권: ${sampleZones}`;
  });

  return [
    `[${plan.documentTitle} 요약 (${plan.totalZones}개 주거생활권 · ${plan.totalDongs}개 행정동)]`,
    plan.commonDirectionSummary,
    ...districtLines,
  ].join('\n');
}

/**
 * Builds grounded system instruction & user prompt synced to the exact 860px Snapshot Card and custom topic.
 */
export function buildBlogGenerationPrompt(payload: BlogGenerationPayload): {
  systemInstruction: string;
  userPrompt: string;
} {
  const toneOption =
    BLOG_TONE_PRESETS.find((t) => t.id === payload.tone) ?? BLOG_TONE_PRESETS[0];

  const activeSections: string[] = [];
  if (payload.visibleSections.showHeader) activeSections.push('카드 헤더(대상·종합점수·3-Layer 뱃지)');
  if (payload.visibleSections.showThreeLayerMatrix) activeSections.push('3-Layer 핵심 정책 매트릭스');
  if (payload.visibleSections.showPointsAndRisks) activeSections.push('핵심 투자 포인트 TOP 3 & 리스크 체크 TOP 2');
  if (payload.visibleSections.showScoreBars) activeSections.push('3축 정량 평가 지표 바(공간위계·정비사업성·정책모멘텀)');
  if (payload.visibleSections.showWatermarkFooter) activeSections.push('하단 워터마크 출처');

  const trimmedTopic = payload.customTopic.trim();
  const channelName = payload.watermarkText.trim() || '서울 도시계획 3-Layer 투자 리포트';
  const { cardData } = payload;

  const systemInstruction = [
    '당신은 서울 도시계획·정비사업(재건축/재개발)·입지 분석에 정통한 대한민국 상위 1% 부동산 전문 블로그 에디터입니다.',
    '사용자가 방금 구성한 [860px 블로그 캡처 카드 데이터]와 [지정 주제]에 100% 일치하는 네이버 블로그 발행용 완성 원고를 한국어로 작성합니다.',
    `[집필 톤 & 관점] ${toneOption.label}: ${toneOption.guidance}`,
    '[엄수 원칙]',
    '1. 반드시 제공된 캡처 카드 데이터와 기준일(2026.12), 수치, 사업명, 평가 점수를 근거로 작성하고, 제공되지 않은 가짜 수치나 허위 시세·분양가를 지어내지 마세요.',
    '2. 네이버 블로그 모바일·PC 독자가 읽기 편하도록 문단을 짧고 명료하게 구성하고, 각 섹션마다 핵심 요점(bullets)을 정리하세요.',
    '3. 과장된 투자 권유("무조건 오른다", "지금 당장 매수") 대신 객관적인 기회 요인과 리스크 체크를 균형 있게 서술하세요.',
    '4. 반드시 지정된 JSON 스키마만 출력하고 마크다운 코드블록이나 추가 설명을 붙이지 마세요.',
  ].join('\n');

  const promptParts: string[] = [
    '아래 [블로그 캡처 카드 데이터]에 딱 맞는 완성도 높은 네이버 블로그 포스팅을 생성해 주세요.',
    '',
    '=== [1. 사용자 요청 주제 및 채널 정보] ===',
    trimmedTopic
      ? `- 사용자 지정 핵심 주제: "${trimmedTopic}" (이 주제를 포스팅 전체의 중심 축으로 삼아 캡처 카드의 사실 데이터를 유기적으로 연결하세요.)`
      : `- 사용자 지정 핵심 주제: (미입력 — 아래 캡처 카드의 대상 지역/거점과 3-Layer 핵심 데이터를 중심으로 가장 매력적인 블로그 포스팅을 구성하세요.)`,
    `- 글 스타일 프리셋: ${toneOption.label} (${toneOption.shortDesc})`,
    `- 블로그 채널/워터마크명: ${channelName}`,
    `- 현재 캡처 카드에 켜져 있는 구성 요소: ${activeSections.length > 0 ? activeSections.join(', ') : '전체 요약 기준'}`,
    '',
    '=== [2. 860px 블로그 캡처 카드 근거 데이터] ===',
    `- 대상명: ${cardData.title}`,
    `- 부제/권역 범위: ${cardData.subtitle} (${cardData.scopeLabel})`,
    `- 분석 기준일: ${cardData.analysisDate}`,
    `- 3중 호재 중첩 여부: ${cardData.isTripleOverlap ? '예 (Layer 1·2·3 핵심 정책 3중 중첩 수혜지)' : '아니오'}`,
    `- G3 4대 광역도심 해당 여부: ${cardData.isG3Core ? '예' : '아니오'}`,
    `- 활성 레이어 뱃지: ${cardData.layerBadges.join(' | ')}`,
    `- 종합 점수: ${cardData.compositeScore.toFixed(1)} / 5.0`,
    `  * 공간 위계(2040): ${cardData.scorecard.spatialHierarchy.toFixed(1)}/5.0 — ${cardData.scorecard.rationale.spatial}`,
    `  * 정비 사업성(2030): ${cardData.scorecard.redevFeasibility.toFixed(1)}/5.0 — ${cardData.scorecard.rationale.feasibility}`,
    `  * 최신 정책 모멘텀(2026): ${cardData.scorecard.policyMomentum.toFixed(1)}/5.0 — ${cardData.scorecard.rationale.momentum}`,
    `- 실거주 전략 요약: ${cardData.scorecard.strategySplit.endUserHeadline} — ${cardData.scorecard.strategySplit.endUserPoints.join(' / ')}`,
    `- 투자 전략 요약: ${cardData.scorecard.strategySplit.investorHeadline} — ${cardData.scorecard.strategySplit.investorPoints.join(' / ')}`,
    '',
    '[Layer 1 · 2040 서울도시기본계획]',
    `- 헤드라인: ${cardData.layer1Summary.headline}`,
    `- 상세: ${cardData.layer1Summary.detail}`,
    '',
    '[Layer 2 · 2030 도시·주거환경정비기본계획]',
    `- 헤드라인: ${cardData.layer2Summary.headline}`,
    `- 상세: ${cardData.layer2Summary.detail}`,
    '',
    '[Layer 3 · 2026 G3 서울플랜 & 권역 대개조 2.0]',
    `- 헤드라인: ${cardData.layer3Summary.headline}`,
    `- 상세: ${cardData.layer3Summary.detail}`,
    '',
    '[핵심 투자 포인트 TOP 3]',
    ...cardData.investmentPoints.map((pt, idx) => `${idx + 1}. ${pt}`),
    '',
    '[리스크 체크 TOP 2]',
    ...cardData.riskChecks.map((r, idx) => `R${idx + 1}. ${r}`),
  ];

  if (payload.livingZoneDigest && payload.livingZoneDigest.trim()) {
    promptParts.push('', '=== [3. 추가 세부 주거생활권 계획 데이터] ===', payload.livingZoneDigest.trim());
  }

  return {
    systemInstruction,
    userPrompt: promptParts.join('\n'),
  };
}

/**
 * Safely parses and validates the structured JSON string returned by Gemini.
 */
export function parseGeneratedBlogPost(rawText: string): GeneratedBlogPost {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned) {
    throw new Error('모델 응답이 비어 있습니다.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('생성된 블로그 응답을 JSON 형식으로 해석하지 못했습니다.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('블로그 생성 응답 구조가 올바르지 않습니다.');
  }

  const record = parsed as Record<string, unknown>;

  const titles = Array.isArray(record.titles)
    ? record.titles
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim())
    : [];

  const subtitle = typeof record.subtitle === 'string' ? record.subtitle.trim() : '';
  const intro = typeof record.intro === 'string' ? record.intro.trim() : '';
  const imagePlacementNote =
    typeof record.imagePlacementNote === 'string' && record.imagePlacementNote.trim()
      ? record.imagePlacementNote.trim()
      : '도입부 직후에 함께 다운로드한 860px 요약 인포그래픽 카드를 배치해 독자가 전체 핵심을 먼저 파악할 수 있도록 구성하세요.';

  const sections: GeneratedBlogSection[] = Array.isArray(record.sections)
    ? record.sections
        .filter((sec): sec is Record<string, unknown> => Boolean(sec && typeof sec === 'object'))
        .map((sec) => ({
          heading: typeof sec.heading === 'string' ? sec.heading.trim() : '',
          body: typeof sec.body === 'string' ? sec.body.trim() : '',
          bullets: Array.isArray(sec.bullets)
            ? sec.bullets
                .filter((b): b is string => typeof b === 'string' && b.trim().length > 0)
                .map((b) => b.trim())
            : [],
        }))
        .filter((sec) => sec.heading.length > 0 && sec.body.length > 0)
    : [];

  const checklist = Array.isArray(record.checklist)
    ? record.checklist
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim())
    : [];

  const closing = typeof record.closing === 'string' ? record.closing.trim() : '';

  const hashtags = Array.isArray(record.hashtags)
    ? record.hashtags
        .filter((tag): tag is string => typeof tag === 'string' && tag.trim().length > 0)
        .map((tag) => tag.trim().replace(/^#+/, '').replace(/\s+/g, ''))
        .filter((tag) => tag.length > 0)
    : [];

  if (titles.length === 0 || !intro || sections.length === 0) {
    throw new Error('블로그 원고 필수 항목(제목·도입부·본문 섹션)이 누락되었습니다.');
  }

  return {
    titles,
    subtitle,
    intro,
    imagePlacementNote,
    sections,
    checklist,
    closing,
    hashtags,
  };
}

/**
 * Formats a GeneratedBlogPost into clean plain text ready to paste into Naver Blog SmartEditor.
 */
export function formatBlogPostForNaver(
  post: GeneratedBlogPost,
  selectedTitleIndex: number,
  watermarkText: string,
): string {
  const safeIdx =
    selectedTitleIndex >= 0 && selectedTitleIndex < post.titles.length
      ? selectedTitleIndex
      : 0;
  const activeTitle = post.titles[safeIdx] ?? post.titles[0] ?? '';
  const channel = watermarkText.trim() || '서울 도시계획 3-Layer 투자 리포트';

  const lines: string[] = [activeTitle];

  if (post.subtitle) {
    lines.push('', post.subtitle);
  }

  lines.push('', post.intro);
  lines.push('', `[📸 860px 요약 인포그래픽 카드 삽입 위치]`, `※ ${post.imagePlacementNote}`);

  post.sections.forEach((sec, index) => {
    lines.push('', `■ ${index + 1}. ${sec.heading}`, sec.body);
    if (sec.bullets.length > 0) {
      lines.push('');
      sec.bullets.forEach((bullet) => {
        lines.push(`• ${bullet}`);
      });
    }
  });

  if (post.checklist.length > 0) {
    lines.push('', '■ 핵심 체크리스트 & 유의사항');
    post.checklist.forEach((item, idx) => {
      lines.push(`${idx + 1}) ${item}`);
    });
  }

  if (post.closing) {
    lines.push('', '■ 마치며', post.closing);
  }

  lines.push('', `— ${channel} (기준일 2026.12)`);

  if (post.hashtags.length > 0) {
    lines.push('', post.hashtags.map((tag) => `#${tag}`).join(' '));
  }

  return lines.join('\n');
}

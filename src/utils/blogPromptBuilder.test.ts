import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSnapshotCardData } from './blogArchiveLogic.ts';
import {
  buildBlogGenerationPrompt,
  buildLivingZoneDigest,
  buildSuggestedTopics,
  formatBlogPostForNaver,
  parseGeneratedBlogPost,
  type GeneratedBlogPost,
} from './blogPromptBuilder.ts';

test('buildSuggestedTopics returns 3 contextual topics for Dongnam, triple-overlap hub, and Seoul overview', () => {
  const dongnamCard = buildSnapshotCardData('dongnam', null);
  const dongnamTopics = buildSuggestedTopics(dongnamCard, 'dongnam');
  assert.equal(dongnamTopics.length, 3);
  assert.ok(dongnamTopics[0].includes('2030 주거생활권'));

  const changdongCard = buildSnapshotCardData('dongbuk', 'changdong-sanggye');
  const changdongTopics = buildSuggestedTopics(changdongCard, 'dongbuk');
  assert.equal(changdongTopics.length, 3);
  assert.ok(changdongTopics[0].includes('창동'));

  const allCard = buildSnapshotCardData('all', null);
  const allTopics = buildSuggestedTopics(allCard, 'all');
  assert.equal(allTopics.length, 3);
  assert.ok(allTopics[0].includes('G3 서울플랜'));
});

test('buildLivingZoneDigest returns structured Dongnam summary and undefined for regions without detailed plan', () => {
  const dongnamDigest = buildLivingZoneDigest('dongnam');
  assert.ok(dongnamDigest);
  assert.ok(dongnamDigest.includes('강남구'));
  assert.ok(dongnamDigest.includes('강동구'));
  assert.ok(dongnamDigest.includes('22개 주거생활권'));

  assert.equal(buildLivingZoneDigest('all'), undefined);
});

test('buildBlogGenerationPrompt embeds snapshot card facts, custom topic, tone preset, and living zone digest', () => {
  const cardData = buildSnapshotCardData('dongnam', null);
  const livingZoneDigest = buildLivingZoneDigest('dongnam');
  const { systemInstruction, userPrompt } = buildBlogGenerationPrompt({
    cardData,
    regionId: 'dongnam',
    hubId: null,
    customTopic: '동남권 2030 재건축 유망지 비교',
    tone: 'investment',
    watermarkText: '강남부동산 리서치랩',
    visibleSections: {
      showHeader: true,
      showThreeLayerMatrix: true,
      showPointsAndRisks: true,
      showScoreBars: true,
      showWatermarkFooter: true,
    },
    livingZoneDigest,
  });

  assert.ok(systemInstruction.includes('실전 투자 리포트'));
  assert.ok(userPrompt.includes('동남권 2030 재건축 유망지 비교'));
  assert.ok(userPrompt.includes('강남부동산 리서치랩'));
  assert.ok(userPrompt.includes(cardData.layer1Summary.headline));
  assert.ok(userPrompt.includes(cardData.layer2Summary.headline));
  assert.ok(userPrompt.includes(cardData.layer3Summary.headline));
  assert.ok(userPrompt.includes('22개 주거생활권'));
});

test('parseGeneratedBlogPost parses valid JSON, strips code fences, normalizes hashtags, and rejects broken payloads', () => {
  const raw = [
    '```json',
    JSON.stringify({
      titles: ['제목 1', '제목 2', '제목 3'],
      subtitle: '핵심 요약 부제',
      intro: '도입부 내용입니다.',
      imagePlacementNote: '도입부 바로 아래에 860px 카드를 삽입하세요.',
      sections: [
        {
          heading: '2040 공간 위계 변화',
          body: '핵심 해설 본문입니다.',
          bullets: ['포인트 A', '포인트 B'],
        },
      ],
      checklist: ['분담금 확인', '착공 일정 확인'],
      closing: '읽어주셔서 감사합니다.',
      hashtags: ['#서울부동산', '동남권 재건축', '##G3서울플랜'],
    }),
    '```',
  ].join('\n');

  const post = parseGeneratedBlogPost(raw);
  assert.equal(post.titles.length, 3);
  assert.deepEqual(post.hashtags, ['서울부동산', '동남권재건축', 'G3서울플랜']);

  assert.throws(() => parseGeneratedBlogPost('not json'), /JSON/);
  assert.throws(() => parseGeneratedBlogPost('{"titles":[],"intro":"","sections":[]}'), /필수 항목/);
});

test('formatBlogPostForNaver formats selected title, image cue, sections, checklist, watermark, and hashtags', () => {
  const sample: GeneratedBlogPost = {
    titles: ['1번 제목', '2번 선택 제목', '3번 제목'],
    subtitle: '3층 레이어로 읽는 입지 분석',
    intro: '서울 도시계획의 3가지 축이 겹치는 핵심 거점을 정리합니다.',
    imagePlacementNote: '도입부 직후에 860px 인포그래픽 카드를 배치하세요.',
    sections: [
      {
        heading: '핵심 정책 중첩 포인트',
        body: '2040 기본계획과 2030 정비 룰, 2026 실행예산이 동시에 맞물립니다.',
        bullets: ['정비가능구역 지정', '사업성 보정계수 적용'],
      },
    ],
    checklist: ['추진 일정 점검'],
    closing: '궁금한 지역은 댓글로 남겨주세요.',
    hashtags: ['서울도시계획', '재건축'],
  };

  const text = formatBlogPostForNaver(sample, 1, '내 블로그 채널');
  assert.ok(text.startsWith('2번 선택 제목'));
  assert.ok(text.includes('[📸 860px 요약 인포그래픽 카드 삽입 위치]'));
  assert.ok(text.includes('■ 1. 핵심 정책 중첩 포인트'));
  assert.ok(text.includes('• 정비가능구역 지정'));
  assert.ok(text.includes('— 내 블로그 채널 (기준일 2026.12)'));
  assert.ok(text.includes('#서울도시계획 #재건축'));
});

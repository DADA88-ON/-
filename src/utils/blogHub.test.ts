import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BLOG_POST_ENTRIES, BLOG_POSTS } from '../data/blogPosts';
import { REGIONS } from '../data/regions';
import {
  BLOG_CATEGORIES,
  buildSnapshotCardData,
  filterBlogPosts,
  getBlogCategoryCounts,
} from './blogArchiveLogic';
import {
  POPULAR_COMPARE_PRESETS,
  compareTwoHubs,
  getComparableHubOptions,
} from './hubCompareLogic';
import { getRelatedBlogPosts } from './mapLogic';

describe('Blog Archive Hub Dataset & Filtering Logic', () => {
  it('provides structured posts across all 5 regions and all 4 required categories', () => {
    assert.ok(BLOG_POST_ENTRIES.length >= 15);
    assert.equal(BLOG_POSTS.length, BLOG_POST_ENTRIES.length);

    const validCategories = new Set(BLOG_CATEGORIES);
    for (const post of BLOG_POSTS) {
      assert.ok(validCategories.has(post.category), `Invalid category on ${post.id}`);
      assert.ok(post.url.startsWith('https://'), `Expected https url on ${post.id}`);
      assert.ok(post.tags.length >= 2, `Expected >=2 tags on ${post.id}`);
      assert.ok(post.date.length >= 8, `Missing date on ${post.id}`);
      assert.ok(post.summary.length >= 30, `Summary too short on ${post.id}`);
    }

    for (const region of REGIONS) {
      const regionSpecific = BLOG_POSTS.filter((p) => p.regionId === region.id);
      assert.ok(
        regionSpecific.length >= 2,
        `Expected >= 2 dedicated posts for region ${region.id}, got ${regionSpecific.length}`,
      );
    }
  });

  it('filters posts accurately by region, category, and keyword search', () => {
    const dongbukRecon = filterBlogPosts(BLOG_POSTS, {
      regionId: 'dongbuk',
      category: '재건축',
      searchQuery: '',
    });
    assert.ok(dongbukRecon.some((p) => p.id === 'post-dongbuk-changdong-sdbc'));

    const searchGodeok = filterBlogPosts(BLOG_POSTS, {
      regionId: 'all',
      category: 'all',
      searchQuery: '고덕비즈밸리',
    });
    assert.equal(searchGodeok.length, 1);
    assert.equal(searchGodeok[0].hubId, 'godeok-gangil');

    const counts = getBlogCategoryCounts(BLOG_POSTS, 'all');
    assert.equal(
      counts.재건축 + counts.재개발 + counts.입지분석 + counts.정책해설,
      counts.all,
    );

    const empty = filterBlogPosts(BLOG_POSTS, {
      regionId: 'all',
      category: 'all',
      searchQuery: '존재하지않는키워드xyz999',
    });
    assert.equal(empty.length, 0);
  });

  it('matches standalone G3 hub godeok-gangil directly in getRelatedBlogPosts', () => {
    const godeokPosts = getRelatedBlogPosts(BLOG_POSTS, 'dongnam', 'godeok-gangil');
    assert.ok(godeokPosts.length >= 1);
    assert.equal(godeokPosts[0].id, 'post-dongnam-godeok-gangil-g3');
  });
});

describe('Blog Snapshot Studio (860px Card) Data Builder', () => {
  it('builds complete 3-layer card data for Seoul overview, region, hub, and standalone G3 core', () => {
    const cases: Array<[Parameters<typeof buildSnapshotCardData>[0], string | null]> = [
      ['all', null],
      ['dongbuk', null],
      ['dongbuk', 'changdong-sanggye'],
      ['dongnam', 'godeok-gangil'],
    ];

    for (const [regionId, hubId] of cases) {
      const card = buildSnapshotCardData(regionId, hubId);
      assert.equal(card.analysisDate, '2026.12');
      assert.equal(card.investmentPoints.length, 3);
      assert.equal(card.riskChecks.length, 2);
      assert.ok(card.layer1Summary.headline.length > 0);
      assert.ok(card.layer2Summary.headline.length > 0);
      assert.ok(card.layer3Summary.headline.length > 0);
      assert.ok(card.compositeScore >= 1 && card.compositeScore <= 5);
    }

    const godeokCard = buildSnapshotCardData('dongnam', 'godeok-gangil');
    assert.equal(godeokCard.isG3Core, true);
    assert.equal(godeokCard.isTripleOverlap, true);
  });
});

describe('Quick VS (1:1 Hub Comparison) Logic', () => {
  it('exposes 23 comparable hubs (22 statutory + standalone godeok-gangil) and valid presets', () => {
    const options = getComparableHubOptions();
    assert.equal(options.length, 23);
    const ids = new Set(options.map((o) => o.id));
    assert.ok(ids.has('godeok-gangil'));
    assert.ok(ids.has('changdong-sanggye'));
    assert.ok(ids.has('yeouido-yeongdeungpo'));
    assert.ok(ids.has('yongsan'));

    for (const preset of POPULAR_COMPARE_PRESETS) {
      assert.ok(ids.has(preset.leftId), `Preset leftId missing: ${preset.leftId}`);
      assert.ok(ids.has(preset.rightId), `Preset rightId missing: ${preset.rightId}`);
    }
  });

  it('compares 고덕·강일 vs 창동·상계 and 여의도·영등포 vs 용산 cleanly across all 3 layers', () => {
    const res1 = compareTwoHubs('godeok-gangil', 'changdong-sanggye');
    assert.equal(res1.left.isG3Core, true);
    assert.equal(res1.right.isG3Core, true);
    assert.equal(res1.right.layer2.isNew202511, true);
    assert.equal(res1.winners.feasibility, 'right');

    const res2 = compareTwoHubs('yeouido-yeongdeungpo', 'yongsan');
    assert.equal(res2.left.isTripleOverlap, true);
    assert.equal(res2.right.isTripleOverlap, true);
    assert.ok(res2.left.layer3.keyProjects.length >= 2);
    assert.ok(res2.right.layer3.keyProjects.length >= 2);
  });
});

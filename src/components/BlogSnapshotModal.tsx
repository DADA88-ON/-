import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileText,
  Hash,
  Loader2,
  PenLine,
  Printer,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { HUBS } from '../data/hubs';
import { G3_METRO_CORES } from '../data/layer3';
import { REGIONS } from '../data/regions';
import type { RegionId } from '../types/planning';
import { buildSnapshotCardData } from '../utils/blogArchiveLogic';
import {
  BLOG_TONE_PRESETS,
  buildLivingZoneDigest,
  buildSuggestedTopics,
  formatBlogPostForNaver,
  type BlogTonePreset,
  type GeneratedBlogPost,
  type SnapshotSectionFlags,
} from '../utils/blogPromptBuilder';
import { exportNodeToPng } from '../utils/snapshotExport';

interface BlogSnapshotModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRegionId: RegionId | 'all';
  initialHubId: string | null;
  watermarkText: string;
  onChangeWatermark: (next: string) => void;
}

const DEFAULT_OPTIONS: SnapshotSectionFlags = {
  showHeader: true,
  showThreeLayerMatrix: true,
  showPointsAndRisks: true,
  showScoreBars: true,
  showWatermarkFooter: true,
};

function encodeTargetValue(regionId: RegionId | 'all', hubId: string | null): string {
  if (hubId) return `hub:${hubId}`;
  if (regionId !== 'all') return `region:${regionId}`;
  return 'all';
}

function decodeTargetValue(value: string): {
  regionId: RegionId | 'all';
  hubId: string | null;
} {
  if (value === 'all') return { regionId: 'all', hubId: null };
  if (value.startsWith('region:')) {
    return { regionId: value.replace('region:', '') as RegionId, hubId: null };
  }
  if (value.startsWith('hub:')) {
    const hubId = value.replace('hub:', '');
    const hub = HUBS.find((h) => h.id === hubId);
    if (hub) return { regionId: hub.regionId, hubId: hub.id };
    const core = G3_METRO_CORES.find((c) => c.id === hubId);
    if (core) return { regionId: core.regionId, hubId: core.id };
  }
  return { regionId: 'all', hubId: null };
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function BlogSnapshotModal({
  isOpen,
  onClose,
  initialRegionId,
  initialHubId,
  watermarkText,
  onChangeWatermark,
}: BlogSnapshotModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const [studioMode, setStudioMode] = useState<'card' | 'post'>('card');
  const [targetValue, setTargetValue] = useState<string>(() =>
    encodeTargetValue(initialRegionId, initialHubId),
  );
  const [options, setOptions] = useState<SnapshotSectionFlags>(DEFAULT_OPTIONS);
  const [exportStatus, setExportStatus] = useState<
    'idle' | 'exporting' | 'success' | 'fallback'
  >('idle');
  const [exportMessage, setExportMessage] = useState<string>('');

  // Blog Post Generator states
  const [customTopic, setCustomTopic] = useState<string>('');
  const [tone, setTone] = useState<BlogTonePreset>('investment');
  const [genStatus, setGenStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [genError, setGenError] = useState<string>('');
  const [generatedPost, setGeneratedPost] = useState<GeneratedBlogPost | null>(null);
  const [generatedTargetKey, setGeneratedTargetKey] = useState<string>('');
  const [selectedTitleIdx, setSelectedTitleIdx] = useState<number>(0);
  const [copyFeedback, setCopyFeedback] = useState<'none' | 'all' | 'tags'>('none');

  useEffect(() => {
    if (isOpen) {
      const nextTarget = encodeTargetValue(initialRegionId, initialHubId);
      setTargetValue(nextTarget);
      setExportStatus('idle');
      setExportMessage('');
      setCopyFeedback('none');
      if (nextTarget !== generatedTargetKey) {
        setGeneratedPost(null);
        setGenStatus('idle');
        setGenError('');
        setCustomTopic('');
        setStudioMode('card');
      }
    }
  }, [isOpen, initialRegionId, initialHubId, generatedTargetKey]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { regionId, hubId } = decodeTargetValue(targetValue);
  const cardData = buildSnapshotCardData(regionId, hubId);
  const suggestedTopics = buildSuggestedTopics(cardData, regionId);
  const livingZoneDigest = buildLivingZoneDigest(regionId);

  const toggleOption = (key: keyof SnapshotSectionFlags) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTargetChange = (nextValue: string) => {
    setTargetValue(nextValue);
    setExportStatus('idle');
    setExportMessage('');
  };

  const handleDownloadPng = async () => {
    if (studioMode !== 'card') {
      setStudioMode('card');
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    }

    if (!cardRef.current) return;
    setExportStatus('exporting');
    setExportMessage('');

    const result = await exportNodeToPng(
      cardRef.current,
      `seoul-3layer-${cardData.slug}-202612`,
    );

    if (result.ok) {
      setExportStatus('success');
      setExportMessage(`${result.filename} 저장 완료 (고해상도 2x · 1720px)`);
    } else {
      setExportStatus('fallback');
      setExportMessage(
        result.errorMessage ??
          '브라우저 정책으로 자동 PNG 변환이 제한되었습니다. 아래 인쇄/PDF 저장 또는 화면 캡처를 이용해 주세요.',
      );
    }
  };

  const handlePrintFallback = () => {
    if (studioMode !== 'card') {
      setStudioMode('card');
      setTimeout(() => window.print(), 120);
      return;
    }
    window.print();
  };

  const handleGenerateBlogPost = async (topicOverride?: string) => {
    const topicToUse = topicOverride !== undefined ? topicOverride : customTopic;
    if (topicOverride !== undefined) {
      setCustomTopic(topicOverride);
    }

    setStudioMode('post');
    setGenStatus('loading');
    setGenError('');
    setCopyFeedback('none');

    try {
      const response = await fetch('/api/blog/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardData,
          regionId,
          hubId,
          customTopic: topicToUse,
          tone,
          watermarkText,
          visibleSections: options,
          livingZoneDigest,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        post?: GeneratedBlogPost;
        error?: string;
      };

      if (!response.ok || !data.post) {
        throw new Error(
          data.error || `블로그 원고 생성 요청에 실패했습니다. (HTTP ${response.status})`,
        );
      }

      setGeneratedPost(data.post);
      setGeneratedTargetKey(targetValue);
      setSelectedTitleIdx(0);
      setGenStatus('success');
    } catch (err) {
      setGenStatus('error');
      setGenError(
        err instanceof Error
          ? err.message
          : '네트워크 오류로 블로그 원고를 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      );
    }
  };

  const handleCopyAll = async () => {
    if (!generatedPost) return;
    const formatted = formatBlogPostForNaver(
      generatedPost,
      selectedTitleIdx,
      watermarkText,
    );
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopyFeedback('all');
      setTimeout(() => setCopyFeedback('none'), 2500);
    }
  };

  const handleCopyTags = async () => {
    if (!generatedPost || generatedPost.hashtags.length === 0) return;
    const tagLine = generatedPost.hashtags.map((t) => `#${t}`).join(' ');
    const ok = await copyTextToClipboard(tagLine);
    if (ok) {
      setCopyFeedback('tags');
      setTimeout(() => setCopyFeedback('none'), 2500);
    }
  };

  const standaloneCores = G3_METRO_CORES.filter((c) => c.isStandaloneNode);
  const isPostOutOfSync =
    Boolean(generatedPost) && generatedTargetKey !== '' && generatedTargetKey !== targetValue;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="snapshot-studio-title"
        className="w-full max-w-[1360px] h-[93vh] bg-[#F1F5F9] rounded-xl border border-slate-300 shadow-2xl overflow-hidden flex flex-col print:h-auto print:border-0 print:shadow-none print:bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Studio Toolbar */}
        <div className="px-5 py-3 bg-[#0F172A] text-white flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="snapshot-studio-title"
                className="text-sm sm:text-base font-bold tracking-tight text-white leading-tight"
              >
                블로그 캡처 & 글 생성 스튜디오
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5 truncate">
                860px 요약 카드 PNG 내보내기 + 캡처 카드·주제 맞춤형 네이버 블로그 원고 자동 생성
              </p>
            </div>
          </div>

          {/* Center Mode Switcher */}
          <div
            role="tablist"
            aria-label="스튜디오 작업 뷰 전환"
            className="flex items-center gap-1 p-1 rounded-lg bg-slate-800/90 border border-slate-700 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'card'}
              onClick={() => setStudioMode('card')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                studioMode === 'card'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>860px 캡처 카드</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'post'}
              onClick={() => setStudioMode('post')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                studioMode === 'post'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
              <span>맞춤 블로그 글</span>
              {generatedPost && !isPostOutOfSync && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>

          {/* Right Toolbar Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={exportStatus === 'exporting'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {exportStatus === 'exporting' ? 'PNG 생성 중...' : 'PNG 저장'}
              </span>
            </button>

            <button
              type="button"
              onClick={handlePrintFallback}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>인쇄 · PDF</span>
            </button>

            <button
              type="button"
              aria-label="블로그 캡처 모드 닫기"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Studio Body: Left Controls + Right Canvas (Card or Generated Post) */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden print:block">
          {/* Left Configuration Rail */}
          <aside className="w-full lg:w-[356px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-5 overflow-y-auto space-y-5 print:hidden">
            {/* 1. Target Region / Hub Selector */}
            <div>
              <label
                htmlFor="snapshot-target-select"
                className="flex items-center gap-1.5 text-xs font-bold text-slate-900 mb-2"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                <span>1. 캡처 · 포스팅 대상 지역/거점</span>
              </label>
              <select
                id="snapshot-target-select"
                value={targetValue}
                onChange={(e) => handleTargetChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-600"
              >
                <option value="all">서울특별시 전체 요약</option>
                <optgroup label="5대 권역">
                  {REGIONS.map((region) => (
                    <option key={region.id} value={`region:${region.id}`}>
                      {region.name} ({region.districts.slice(0, 3).join('·')} 등)
                    </option>
                  ))}
                </optgroup>
                <optgroup label="G3 4대 광역도심 (신규)">
                  {standaloneCores.map((core) => (
                    <option key={core.id} value={`hub:${core.id}`}>
                      ★ {core.name} (동남권 G3 광역도심)
                    </option>
                  ))}
                </optgroup>
                <optgroup label="22개 중심지 (도심·광역·지역)">
                  {HUBS.map((hub) => (
                    <option key={hub.id} value={`hub:${hub.id}`}>
                      {hub.name} ({hub.tierLabel})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* 2. Topic-Driven Blog Post Generator */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>2. 맞춤 블로그 글 자동 생성</span>
                </span>
                {livingZoneDigest && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                    2030 생활권 반영
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="blog-custom-topic-input"
                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                >
                  블로그 글 주제 직접 입력 (선택)
                </label>
                <textarea
                  id="blog-custom-topic-input"
                  rows={2}
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  maxLength={200}
                  placeholder="원하는 주제를 입력하세요. 비워두면 현재 선택한 캡처 카드 기준으로 자동 작성됩니다."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 resize-none leading-relaxed"
                />
              </div>

              {/* Quick Suggested Topics */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-500">
                  현재 캡처 카드 추천 주제 (클릭 시 입력)
                </div>
                <div className="space-y-1">
                  {suggestedTopics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setCustomTopic(topic)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-md border text-[11px] leading-snug transition-colors cursor-pointer ${
                        customTopic.trim() === topic
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-950 font-semibold'
                          : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tone Preset Selector */}
              <div>
                <div className="text-[11px] font-semibold text-slate-700 mb-1.5">
                  글 스타일 · 관점 선택
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {BLOG_TONE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setTone(preset.id)}
                      className={`px-2 py-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        tone === preset.id
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-[11px] font-bold leading-tight whitespace-nowrap">
                        {preset.label.replace(' 리포트', '').replace(' 해설', '').replace(' 요약', '')}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 truncate ${
                          tone === preset.id ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {preset.id === 'investment'
                          ? '투자 중심'
                          : preset.id === 'enduser'
                            ? '실거주 중심'
                            : '정책 정리'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                data-testid="generate-blog-post-btn"
                onClick={() => handleGenerateBlogPost()}
                disabled={genStatus === 'loading'}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
              >
                {genStatus === 'loading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>맞춤 블로그 원고 작성 중...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>캡처 카드 맞춤 블로그 글 생성</span>
                  </>
                )}
              </button>
            </div>

            {/* 3. Section Toggle Checkboxes */}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900">
                  3. 캡처 카드 구성 요소
                </span>
                <button
                  type="button"
                  onClick={() => setOptions(DEFAULT_OPTIONS)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-indigo-700 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>기본값</span>
                </button>
              </div>

              <div className="space-y-1.5">
                {(
                  [
                    ['showHeader', '카드 헤더 (권역·기준일 2026.12·뱃지)'],
                    ['showThreeLayerMatrix', '3-Layer 핵심 요약 매트릭스'],
                    ['showPointsAndRisks', '핵심 투자 포인트 3가지 & 리스크 2가지'],
                    ['showScoreBars', '3축 평가 지표 바 (공간·정비·모멘텀)'],
                    ['showWatermarkFooter', '하단 커스텀 워터마크 푸터'],
                  ] as Array<[keyof SnapshotSectionFlags, string]>
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-start gap-2.5 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={options[key]}
                      onChange={() => toggleOption(key)}
                      className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer"
                    />
                    <span className="text-xs font-medium text-slate-800 leading-snug">
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* 4. Custom Watermark Input */}
            <div className="pt-4 border-t border-slate-200">
              <label
                htmlFor="snapshot-watermark-input"
                className="block text-xs font-bold text-slate-900 mb-1.5"
              >
                하단 워터마크 · 블로그 채널명
              </label>
              <input
                id="snapshot-watermark-input"
                type="text"
                value={watermarkText}
                onChange={(e) => onChangeWatermark(e.target.value)}
                placeholder="서울 도시계획 3-Layer 투자 리포트"
                maxLength={64}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
              />
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                입력한 채널명은 860px 카드 하단과 생성되는 블로그 원고 서명에 함께 반영됩니다.
              </p>
            </div>

            {/* Export Feedback Banner */}
            {exportStatus === 'success' && (
              <div
                role="status"
                className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2"
              >
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed font-medium">{exportMessage}</span>
              </div>
            )}

            {exportStatus === 'fallback' && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-2"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="leading-relaxed font-medium">{exportMessage}</span>
                </div>
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  폴백 안내: 상단 <strong>[인쇄 · PDF]</strong> 버튼을 누르거나, OS 화면 캡처로 우측 860px 카드를 직접 캡처하세요.
                </p>
              </div>
            )}
          </aside>

          {/* Right Workspace Canvas */}
          <div className="flex-1 overflow-auto p-5 sm:p-8 flex justify-center items-start bg-[#E2E8F0]/70 print:p-0 print:bg-white print:overflow-visible">
            {studioMode === 'card' ? (
              /* === VIEW A: Fixed 860px Infographic Card === */
              <div
                ref={cardRef}
                id="blog-snapshot-card"
                data-testid="blog-snapshot-card"
                className="w-[860px] shrink-0 bg-white border border-slate-300 rounded-xl overflow-hidden shadow-lg text-slate-900 print:shadow-none print:border-0"
              >
                {/* 1. Card Header */}
                {options.showHeader && (
                  <div
                    data-testid="snapshot-section-header"
                    className="px-8 py-6 bg-[#0F172A] text-white"
                  >
                    <div className="flex items-center justify-between gap-4 text-[11px] font-mono-num text-slate-300">
                      <span className="font-semibold text-amber-300 tracking-wide">
                        SEOUL URBAN PLANNING 3-LAYER RESEARCH BRIEF
                      </span>
                      <span className="font-semibold">
                        분석 기준일 {cardData.analysisDate} · {cardData.scopeLabel}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between gap-4">
                      <h3 className="text-2xl font-extrabold tracking-tight text-white leading-tight">
                        {cardData.title}
                      </h3>
                      <div className="flex items-baseline gap-1 font-mono-num shrink-0">
                        <span className="text-xs text-slate-400">종합 점수</span>
                        <span className="text-2xl font-extrabold text-amber-400">
                          {cardData.compositeScore.toFixed(1)}
                        </span>
                        <span className="text-xs text-slate-400">/ 5.0</span>
                      </div>
                    </div>

                    <p className="text-sm text-slate-200 mt-1.5 leading-relaxed">
                      {cardData.subtitle}
                    </p>

                    {/* Clean 3-Layer Badge Strip */}
                    <div className="mt-4 pt-3.5 border-t border-slate-700/80 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      {cardData.layerBadges.map((badge, idx) => (
                        <span
                          key={badge}
                          className={`px-2.5 py-1 rounded ${
                            idx === 0
                              ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/30'
                              : idx === 1
                                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                                : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                          }`}
                        >
                          {badge}
                        </span>
                      ))}
                      {cardData.isTripleOverlap && (
                        <span className="ml-auto text-amber-300 font-bold">
                          ★ 3층 레이어 중첩 핵심 수혜지
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Card Main Content */}
                <div className="p-8 space-y-6">
                  {/* 2. 3-Layer Core Summary Matrix */}
                  {options.showThreeLayerMatrix && (
                    <section data-testid="snapshot-section-matrix">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-xs font-extrabold tracking-wide text-slate-900">
                          01. 3-Layer 핵심 정책 매트릭스 (2040 · 2030 · 2026)
                        </h4>
                        <span className="text-[11px] text-slate-500">
                          공간구조 × 정비룰 × 최신 실행예산 교차 요약
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
                          <div className="h-1 w-full rounded-full bg-indigo-600 mb-3" />
                          <div className="text-[11px] font-bold text-indigo-700">
                            Layer 1 · 2040 기본계획
                          </div>
                          <div className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                            {cardData.layer1Summary.headline}
                          </div>
                          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                            {cardData.layer1Summary.detail}
                          </p>
                        </div>

                        <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
                          <div className="h-1 w-full rounded-full bg-emerald-600 mb-3" />
                          <div className="text-[11px] font-bold text-emerald-700">
                            Layer 2 · 2030 정비사업 룰
                          </div>
                          <div className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                            {cardData.layer2Summary.headline}
                          </div>
                          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                            {cardData.layer2Summary.detail}
                          </p>
                        </div>

                        <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
                          <div className="h-1 w-full rounded-full bg-amber-600 mb-3" />
                          <div className="text-[11px] font-bold text-amber-700">
                            Layer 3 · 2026 G3·대개조
                          </div>
                          <div className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                            {cardData.layer3Summary.headline}
                          </div>
                          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                            {cardData.layer3Summary.detail}
                          </p>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* 3. Top 3 Investment Points & Top 2 Risk Checks */}
                  {options.showPointsAndRisks && (
                    <section
                      data-testid="snapshot-section-points"
                      className="grid grid-cols-12 gap-5 pt-2 border-t border-slate-200"
                    >
                      <div className="col-span-7 pt-3">
                        <h4 className="text-xs font-extrabold text-slate-900 mb-3">
                          02. 핵심 투자 포인트 TOP 3
                        </h4>
                        <ol className="space-y-2.5">
                          {cardData.investmentPoints.map((point, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-xs text-slate-800 leading-relaxed"
                            >
                              <span className="font-mono-num text-[11px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200 w-5 h-5 rounded flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <span className="font-medium">{point}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="col-span-5 pt-3">
                        <h4 className="text-xs font-extrabold text-slate-900 mb-3">
                          03. 리스크 체크 TOP 2
                        </h4>
                        <ul className="space-y-2.5">
                          {cardData.riskChecks.map((risk, idx) => (
                            <li
                              key={idx}
                              className="p-3 rounded-lg bg-amber-50/70 border border-amber-200/80 text-xs text-slate-800 leading-relaxed flex items-start gap-2"
                            >
                              <span className="font-mono-num text-[11px] font-bold text-amber-800 shrink-0">
                                R{idx + 1}.
                              </span>
                              <span>{risk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>
                  )}

                  {/* 4. 3-Axis Evaluation Bars */}
                  {options.showScoreBars && (
                    <section
                      data-testid="snapshot-section-scores"
                      className="pt-5 border-t border-slate-200"
                    >
                      <div className="flex items-center justify-between mb-3.5">
                        <h4 className="text-xs font-extrabold text-slate-900">
                          04. 3축 정량 평가 지표 (5.0 만점)
                        </h4>
                        <span className="text-xs font-mono-num font-bold text-slate-700">
                          실거주 · {cardData.scorecard.strategySplit.endUserHeadline}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-5">
                        {[
                          {
                            label: '공간 위계 (2040)',
                            score: cardData.scorecard.spatialHierarchy,
                            rationale: cardData.scorecard.rationale.spatial,
                            barColor: '#4F46E5',
                            textColor: 'text-indigo-700',
                          },
                          {
                            label: '정비 사업성 (2030)',
                            score: cardData.scorecard.redevFeasibility,
                            rationale: cardData.scorecard.rationale.feasibility,
                            barColor: '#059669',
                            textColor: 'text-emerald-700',
                          },
                          {
                            label: '최신 정책 모멘텀 (2026)',
                            score: cardData.scorecard.policyMomentum,
                            rationale: cardData.scorecard.rationale.momentum,
                            barColor: '#D97706',
                            textColor: 'text-amber-700',
                          },
                        ].map((axis) => (
                          <div key={axis.label} className="space-y-1.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-bold text-slate-800">
                                {axis.label}
                              </span>
                              <span
                                className={`text-sm font-mono-num font-extrabold ${axis.textColor}`}
                              >
                                {axis.score.toFixed(1)}{' '}
                                <span className="text-[11px] font-medium text-slate-400">
                                  / 5.0
                                </span>
                              </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.min(100, (axis.score / 5) * 100)}%`,
                                  backgroundColor: axis.barColor,
                                }}
                              />
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug">
                              {axis.rationale}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* 5. Custom Watermark Footer */}
                {options.showWatermarkFooter && (
                  <footer
                    data-testid="snapshot-section-watermark"
                    className="px-8 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4 text-[11px]"
                  >
                    <span className="font-bold text-slate-900">
                      {watermarkText.trim() || '서울 도시계획 3-Layer 투자 리포트'}
                    </span>
                    <span className="text-slate-500 font-mono-num">
                      출처: 2040 서울도시기본계획 · 2030 정비기본계획(2026.2) · G3 서울플랜·대개조 2.0(2026)
                    </span>
                  </footer>
                )}
              </div>
            ) : (
              /* === VIEW B: Snapshot-Synced Blog Post Generator === */
              <div
                data-testid="blog-post-generator-canvas"
                className="w-full max-w-[860px] shrink-0 space-y-4 print:hidden"
              >
                {/* Stale Target Sync Banner */}
                {isPostOutOfSync && genStatus === 'success' && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-amber-950 font-medium">
                      좌측 대상 지역이 <strong>{cardData.title}</strong>(으)로 변경되었습니다. 새 캡처 카드에 맞춰 글을 다시 생성할까요?
                    </div>
                    <button
                      type="button"
                      onClick={() => handleGenerateBlogPost()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>새 대상으로 다시 생성</span>
                    </button>
                  </div>
                )}

                {/* Loading Skeleton */}
                {genStatus === 'loading' && (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {cardData.title} 맞춤 블로그 원고를 작성하고 있습니다...
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          캡처 카드의 3-Layer 수치·평가 지표{livingZoneDigest ? '·2030 주거생활권 데이터' : ''}와 지정 주제를 반영 중입니다.
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3 pt-2 animate-pulse">
                      <div className="h-5 bg-slate-200 rounded w-3/4" />
                      <div className="h-4 bg-slate-100 rounded w-full" />
                      <div className="h-4 bg-slate-100 rounded w-5/6" />
                      <div className="h-28 bg-slate-100 rounded-lg w-full mt-4" />
                      <div className="h-24 bg-slate-100 rounded-lg w-full" />
                    </div>
                  </div>
                )}

                {/* Error State */}
                {genStatus === 'error' && (
                  <div
                    role="alert"
                    className="bg-white border border-red-200 rounded-xl p-6 shadow-sm space-y-4"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-red-900">
                          블로그 원고를 생성하지 못했습니다
                        </h3>
                        <p className="text-xs text-red-800 leading-relaxed">{genError}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleGenerateBlogPost()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>다시 시도</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStudioMode('card')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>860px 캡처 카드로 돌아가기</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Empty State (Ready to Generate) */}
                {genStatus === 'idle' && !generatedPost && (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded">
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>캡처 카드 연동 원고 스튜디오</span>
                      </div>
                      <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                        {cardData.title} 맞춤 블로그 글 바로 생성하기
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        현재 선택한 캡처 카드의 3-Layer 핵심 요약, 투자 포인트 TOP 3, 리스크 체크, 3축 정량 점수
                        {livingZoneDigest ? ' 및 동남권 2030 주거생활권 데이터' : ''}를 바탕으로 네이버 블로그 발행용 완성 원고(추천 제목 3안 · 소제목 본문 · 860px 카드 삽입 가이드 · 해시태그)를 작성합니다.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="text-[11px] font-bold text-slate-500">선택 대상</div>
                        <div className="font-bold text-slate-900 mt-1">{cardData.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          종합 {cardData.compositeScore.toFixed(1)} / 5.0
                        </div>
                      </div>
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="text-[11px] font-bold text-slate-500">적용 주제</div>
                        <div className="font-bold text-slate-900 mt-1 line-clamp-2">
                          {customTopic.trim() || '캡처 카드 핵심 요약 자동 구성'}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="text-[11px] font-bold text-slate-500">집필 관점</div>
                        <div className="font-bold text-slate-900 mt-1">
                          {BLOG_TONE_PRESETS.find((t) => t.id === tone)?.label}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {BLOG_TONE_PRESETS.find((t) => t.id === tone)?.shortDesc}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleGenerateBlogPost()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        <span>지금 바로 블로그 글 생성하기</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStudioMode('card')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>먼저 860px 캡처 카드 확인</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Generated Blog Post Article View */}
                {generatedPost && genStatus !== 'loading' && (
                  <article
                    data-testid="generated-blog-post-article"
                    className="bg-white border border-slate-300 rounded-xl shadow-lg overflow-hidden"
                  >
                    {/* Article Action Bar */}
                    <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600 shrink-0"
                          aria-hidden="true"
                        />
                        <span>네이버 블로그 발행용 원고 생성 완료</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopyAll}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          {copyFeedback === 'all' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                              <span>전체 복사 완료!</span>
                            </>
                          ) : (
                            <>
                              <ClipboardCopy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>제목+본문+태그 전체 복사</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleCopyTags}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {copyFeedback === 'tags' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                              <span>태그 복사됨</span>
                            </>
                          ) : (
                            <>
                              <Hash className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>해시태그 복사</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleGenerateBlogPost()}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>다시 생성</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-7 sm:p-8 space-y-7 text-slate-900">
                      {/* 1. Title Selector (3 Options) */}
                      <section className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold tracking-wide text-indigo-700 uppercase">
                            추천 블로그 제목 ({generatedPost.titles.length}안 중 선택)
                          </span>
                          <span className="text-[11px] text-slate-500">
                            선택한 제목이 [전체 복사] 최상단에 반영됩니다
                          </span>
                        </div>

                        <div className="space-y-2">
                          {generatedPost.titles.map((titleOption, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedTitleIdx(idx)}
                              className={`w-full text-left px-4 py-3 rounded-lg border transition-colors flex items-start gap-3 cursor-pointer ${
                                selectedTitleIdx === idx
                                  ? 'bg-indigo-50/70 border-indigo-500 text-slate-950'
                                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              <span
                                className={`font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${
                                  selectedTitleIdx === idx
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                안 {idx + 1}
                              </span>
                              <span className="text-sm sm:text-base font-bold leading-snug">
                                {titleOption}
                              </span>
                            </button>
                          ))}
                        </div>

                        {generatedPost.subtitle && (
                          <p className="text-sm font-medium text-slate-600 pt-1">
                            {generatedPost.subtitle}
                          </p>
                        )}
                      </section>

                      {/* 2. Intro */}
                      <section className="pt-5 border-t border-slate-200 space-y-2">
                        <h4 className="text-xs font-extrabold text-slate-500">도입부</h4>
                        <p className="text-sm text-slate-800 leading-[1.85] whitespace-pre-line">
                          {generatedPost.intro}
                        </p>
                      </section>

                      {/* 3. 860px Infographic Card Placement Callout */}
                      <section className="p-4 rounded-xl bg-amber-50/80 border border-amber-300/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
                            <Camera className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                            <span>860px 요약 인포그래픽 카드 삽입 추천 위치</span>
                          </div>
                          <p className="text-xs text-amber-900 leading-relaxed">
                            {generatedPost.imagePlacementNote}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setStudioMode('card')}
                            className="px-3 py-1.5 rounded-lg border border-amber-400 bg-white hover:bg-amber-100 text-amber-950 text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            카드 보기
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadPng}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>PNG 저장</span>
                          </button>
                        </div>
                      </section>

                      {/* 4. Body Sections */}
                      <div className="space-y-6">
                        {generatedPost.sections.map((section, idx) => (
                          <section
                            key={idx}
                            className="pt-5 border-t border-slate-200 space-y-3"
                          >
                            <h4 className="text-base font-extrabold text-slate-950 flex items-baseline gap-2">
                              <span className="font-mono-num text-xs font-extrabold text-indigo-600">
                                0{idx + 1}
                              </span>
                              <span>{section.heading}</span>
                            </h4>
                            <p className="text-sm text-slate-800 leading-[1.85] whitespace-pre-line">
                              {section.body}
                            </p>
                            {section.bullets.length > 0 && (
                              <ul className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                                {section.bullets.map((bullet, bIdx) => (
                                  <li
                                    key={bIdx}
                                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-800 leading-relaxed"
                                  >
                                    <span
                                      className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>{bullet}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </section>
                        ))}
                      </div>

                      {/* 5. Checklist */}
                      {generatedPost.checklist.length > 0 && (
                        <section className="p-5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2.5">
                          <h4 className="text-xs font-extrabold text-emerald-950">
                            임장 · 의사결정 전 핵심 체크리스트
                          </h4>
                          <ol className="space-y-2">
                            {generatedPost.checklist.map((item, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed"
                              >
                                <span className="font-mono-num text-[11px] font-bold text-emerald-800 bg-white border border-emerald-200 w-5 h-5 rounded flex items-center justify-center shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ol>
                        </section>
                      )}

                      {/* 6. Closing & Watermark Signature */}
                      {generatedPost.closing && (
                        <section className="pt-5 border-t border-slate-200 space-y-2">
                          <h4 className="text-xs font-extrabold text-slate-500">마무리</h4>
                          <p className="text-sm text-slate-800 leading-[1.85] whitespace-pre-line">
                            {generatedPost.closing}
                          </p>
                          <div className="pt-2 text-xs font-bold text-slate-600">
                            — {watermarkText.trim() || '서울 도시계획 3-Layer 투자 리포트'} (기준일 {cardData.analysisDate})
                          </div>
                        </section>
                      )}

                      {/* 7. Hashtags */}
                      {generatedPost.hashtags.length > 0 && (
                        <section className="pt-5 border-t border-slate-200 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-slate-700">
                              네이버 블로그 추천 해시태그
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyTags}
                              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                            >
                              {copyFeedback === 'tags' ? '복사 완료!' : '해시태그만 복사'}
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {generatedPost.hashtags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </section>
                      )}
                    </div>
                  </article>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

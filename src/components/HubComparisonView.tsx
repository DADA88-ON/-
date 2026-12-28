import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Download,
  Printer,
  Scale,
} from 'lucide-react';
import {
  POPULAR_COMPARE_PRESETS,
  compareTwoHubs,
  getComparableHubOptions,
} from '../utils/hubCompareLogic';
import { exportNodeToPng } from '../utils/snapshotExport';

interface HubComparisonViewProps {
  watermarkText: string;
  onChangeWatermark: (next: string) => void;
  onJumpToHubOnMap: (hubId: string) => void;
}

export function HubComparisonView({
  watermarkText,
  onChangeWatermark,
  onJumpToHubOnMap,
}: HubComparisonViewProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  const hubOptions = useMemo(() => getComparableHubOptions(), []);
  const [leftHubId, setLeftHubId] = useState<string>('godeok-gangil');
  const [rightHubId, setRightHubId] = useState<string>('changdong-sanggye');

  const [exportStatus, setExportStatus] = useState<
    'idle' | 'exporting' | 'success' | 'fallback'
  >('idle');
  const [exportMessage, setExportMessage] = useState<string>('');

  const comparison = useMemo(
    () => compareTwoHubs(leftHubId, rightHubId),
    [leftHubId, rightHubId],
  );

  const handleSwap = () => {
    setLeftHubId(rightHubId);
    setRightHubId(leftHubId);
  };

  const handleDownloadPng = async () => {
    if (!sheetRef.current) return;
    setExportStatus('exporting');
    setExportMessage('');

    const result = await exportNodeToPng(
      sheetRef.current,
      `seoul-3layer-vs-${leftHubId}-vs-${rightHubId}-202612`,
    );

    if (result.ok) {
      setExportStatus('success');
      setExportMessage(`${result.filename} 저장 완료 (고해상도 2x PNG)`);
    } else {
      setExportStatus('fallback');
      setExportMessage(
        result.errorMessage ??
          '자동 PNG 변환이 제한되었습니다. [인쇄 · PDF] 또는 OS 화면 캡처를 이용해 주세요.',
      );
    }
  };

  const { left, right, winners } = comparison;

  return (
    <section
      aria-label="거점 1:1 비교 (Quick VS)"
      className="space-y-5"
    >
      {/* Top Comparison Controller Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono-num font-bold text-indigo-700 tracking-wide">
              QUICK VS · 1:1 HUB COMPARISON STUDIO
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight mt-1">
              서울 핵심 거점 1:1 3-Layer 비교표
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              22개 중심지와 G3 신규 광역도심(고덕·강일) 중 2곳을 골라 2040·2030·2026 호재를 나란히 비교하고 블로그용 PNG로 저장하세요.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={exportStatus === 'exporting'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <span>
                {exportStatus === 'exporting'
                  ? '비교표 PNG 생성 중...'
                  : 'PNG 이미지 다운로드'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>인쇄 · PDF</span>
            </button>
          </div>
        </div>

        {/* Selector Row + Popular Presets */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 xl:grid-cols-12 gap-3 items-end">
          <div className="xl:col-span-4">
            <label
              htmlFor="compare-left-hub"
              className="block text-[11px] font-bold text-indigo-700 mb-1"
            >
              비교 거점 A (좌측)
            </label>
            <select
              id="compare-left-hub"
              value={leftHubId}
              onChange={(e) => setLeftHubId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600"
            >
              {hubOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} · {opt.regionName} ({opt.tierLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="xl:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="좌우 거점 교체"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="xl:col-span-4">
            <label
              htmlFor="compare-right-hub"
              className="block text-[11px] font-bold text-emerald-700 mb-1"
            >
              비교 거점 B (우측)
            </label>
            <select
              id="compare-right-hub"
              value={rightHubId}
              onChange={(e) => setRightHubId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              {hubOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} · {opt.regionName} ({opt.tierLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="xl:col-span-3">
            <label
              htmlFor="compare-watermark-input"
              className="block text-[11px] font-bold text-slate-600 mb-1"
            >
              비교표 하단 워터마크
            </label>
            <input
              id="compare-watermark-input"
              type="text"
              value={watermarkText}
              onChange={(e) => onChangeWatermark(e.target.value)}
              placeholder="서울 도시계획 3-Layer 투자 리포트"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        {/* Popular Matchup Presets + Export Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 mr-1">
              인기 비교 조합:
            </span>
            {POPULAR_COMPARE_PRESETS.map((preset) => {
              const isActive =
                leftHubId === preset.leftId && rightHubId === preset.rightId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setLeftHubId(preset.leftId);
                    setRightHubId(preset.rightId);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {exportStatus === 'success' && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              {exportMessage}
            </span>
          )}
          {exportStatus === 'fallback' && (
            <span
              role="alert"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800"
            >
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              {exportMessage}
            </span>
          )}
        </div>
      </div>

      {/* Exportable 860px-Optimized Side-by-Side Comparison Sheet */}
      <div className="overflow-x-auto pb-2 flex justify-center">
        <div
          ref={sheetRef}
          id="hub-comparison-sheet"
          data-testid="hub-comparison-sheet"
          className="w-[860px] shrink-0 bg-white border border-slate-300 rounded-xl overflow-hidden shadow-sm text-slate-900 print:border-0 print:shadow-none"
        >
          {/* Sheet Masthead */}
          <div className="px-7 py-5 bg-[#0F172A] text-white">
            <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-300">
              <span className="font-semibold text-amber-300">
                SEOUL 3-LAYER QUICK VS REPORT · 2040 × 2030 × 2026
              </span>
              <span>분석 기준일 2026.12</span>
            </div>

            <div className="mt-3 grid grid-cols-11 items-center gap-3">
              {/* Left Hub Header */}
              <div className="col-span-5">
                <div className="text-[11px] text-indigo-300 font-semibold">
                  {left.regionName} · {left.tierLabel}
                </div>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <h3 className="text-xl font-extrabold tracking-tight text-white">
                    {left.name}
                  </h3>
                  <span className="font-mono-num text-lg font-extrabold text-amber-400">
                    {left.compositeScore.toFixed(1)}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5 truncate">
                  {left.isTripleOverlap ? '3중 호재 중첩' : '핵심 거점'}
                  {left.isG3Core ? ' · ★ G3 광역도심' : ''}
                </div>
              </div>

              {/* VS Divider */}
              <div className="col-span-1 flex flex-col items-center justify-center">
                <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-xs font-mono-num font-extrabold text-amber-300">
                  VS
                </div>
              </div>

              {/* Right Hub Header */}
              <div className="col-span-5 text-right">
                <div className="text-[11px] text-emerald-300 font-semibold">
                  {right.regionName} · {right.tierLabel}
                </div>
                <div className="flex items-baseline justify-end gap-2 mt-0.5">
                  <span className="font-mono-num text-lg font-extrabold text-amber-400">
                    {right.compositeScore.toFixed(1)}
                  </span>
                  <h3 className="text-xl font-extrabold tracking-tight text-white">
                    {right.name}
                  </h3>
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5 truncate">
                  {right.isTripleOverlap ? '3중 호재 중첩' : '핵심 거점'}
                  {right.isG3Core ? ' · ★ G3 광역도심' : ''}
                </div>
              </div>
            </div>
          </div>

          {/* 3-Axis Quantitative Score Comparison */}
          <div className="px-7 py-4 bg-slate-50/80 border-b border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-900">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                3축 종합 지표 비교 (5.0 만점)
              </span>
              <span className="text-[11px] font-mono-num text-slate-500">
                우세 지표 강조 표시
              </span>
            </div>

            {(
              [
                [
                  '공간 위계 (2040)',
                  left.scorecard.spatialHierarchy,
                  right.scorecard.spatialHierarchy,
                  winners.spatial,
                  '#4F46E5',
                ],
                [
                  '정비 사업성 (2030)',
                  left.scorecard.redevFeasibility,
                  right.scorecard.redevFeasibility,
                  winners.feasibility,
                  '#059669',
                ],
                [
                  '최신 정책 모멘텀 (2026)',
                  left.scorecard.policyMomentum,
                  right.scorecard.policyMomentum,
                  winners.momentum,
                  '#D97706',
                ],
              ] as const
            ).map(([label, leftScore, rightScore, winner, color]) => (
              <div key={label} className="grid grid-cols-11 items-center gap-3 text-xs">
                <div className="col-span-4 flex items-center gap-2">
                  <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden flex justify-end">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(leftScore / 5) * 100}%`,
                        backgroundColor: color,
                        opacity: winner === 'right' ? 0.45 : 1,
                      }}
                    />
                  </div>
                  <span
                    className={`font-mono-num w-8 text-right ${
                      winner === 'left'
                        ? 'font-extrabold text-slate-950'
                        : 'font-semibold text-slate-500'
                    }`}
                  >
                    {leftScore.toFixed(1)}
                  </span>
                </div>

                <div className="col-span-3 text-center text-[11px] font-bold text-slate-700 whitespace-nowrap">
                  {label}
                </div>

                <div className="col-span-4 flex items-center gap-2">
                  <span
                    className={`font-mono-num w-8 text-left ${
                      winner === 'right'
                        ? 'font-extrabold text-slate-950'
                        : 'font-semibold text-slate-500'
                    }`}
                  >
                    {rightScore.toFixed(1)}
                  </span>
                  <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(rightScore / 5) * 100}%`,
                        backgroundColor: color,
                        opacity: winner === 'left' ? 0.45 : 1,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 3-Layer Structured 2-Column Comparison Table */}
          <div className="divide-y divide-slate-200">
            {/* Row 1: Layer 1 (2040 기본계획) */}
            <div className="px-7 py-5">
              <div className="text-[11px] font-extrabold text-indigo-700 tracking-wide mb-3">
                LAYER 1 · 2040 서울도시기본계획 (공간 위계 · 혁신축 · 핵심 인프라)
              </div>
              <div className="grid grid-cols-2 gap-6">
                {[left, right].map((hub) => (
                  <div key={`l1-${hub.id}`} className="space-y-2">
                    <div className="text-xs font-bold text-slate-900">
                      {hub.tierLabel} · {hub.layer1.corridorsLabel}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {hub.layer1.visionSummary}
                    </p>
                    <ul className="space-y-1 pt-1">
                      {hub.layer1.catalysts.map((item, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-slate-800 leading-snug flex items-start gap-1.5"
                        >
                          <span className="text-indigo-600 font-bold">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Row 2: Layer 2 (2030 정비사업 룰) */}
            <div className="px-7 py-5 bg-slate-50/40">
              <div className="text-[11px] font-extrabold text-emerald-700 tracking-wide mb-3">
                LAYER 2 · 2030 정비사업 룰 (정비가능구역 14곳 · 용적률 · 보정계수)
              </div>
              <div className="grid grid-cols-2 gap-6">
                {[left, right].map((hub) => (
                  <div key={`l2-${hub.id}`} className="space-y-1.5 text-xs">
                    <div className="font-bold text-slate-900">
                      {hub.layer2.target14Status}
                      {hub.layer2.isNew202511 && (
                        <span className="ml-1.5 font-mono-num text-[10px] font-extrabold text-white bg-emerald-600 px-1.5 py-0.5 rounded">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className="text-slate-700">
                      <span className="font-semibold text-slate-500">용적률·규정:</span>{' '}
                      {hub.layer2.farHighlight}
                    </div>
                    <div className="text-slate-700">
                      <span className="font-semibold text-slate-500">권역 보정계수:</span>{' '}
                      <span className="font-mono-num font-bold text-emerald-700">
                        {hub.layer2.housingFactorRange}
                      </span>{' '}
                      ({hub.layer2.housingAdvantage})
                    </div>
                    <p className="text-slate-600 leading-relaxed pt-1">
                      {hub.layer2.investorNote}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Row 3: Layer 3 (2026 G3 & 대개조 2.0) */}
            <div className="px-7 py-5">
              <div className="text-[11px] font-extrabold text-amber-700 tracking-wide mb-3">
                LAYER 3 · 2026 G3 서울플랜 & 대개조 2.0 (예산 · 실행 마일스톤 · 역세권 완화)
              </div>
              <div className="grid grid-cols-2 gap-6">
                {[left, right].map((hub) => (
                  <div key={`l3-${hub.id}`} className="space-y-1.5 text-xs">
                    <div className="font-bold text-slate-900">
                      {hub.layer3.planBadge} ·{' '}
                      <span className="text-amber-700 font-mono-num">
                        {hub.layer3.budgetLabel}
                      </span>
                    </div>
                    <div className="text-slate-700">
                      <span className="font-semibold text-slate-500">핵심 일정:</span>{' '}
                      {hub.layer3.timelineHighlight}
                    </div>
                    <div className="text-slate-700">
                      <span className="font-semibold text-slate-500">역세권 완화:</span>{' '}
                      {hub.layer3.stationRelaxation}
                    </div>
                    <ul className="space-y-1 pt-1">
                      {hub.layer3.keyProjects.map((proj, idx) => (
                        <li
                          key={idx}
                          className="text-slate-800 leading-snug flex items-start gap-1.5"
                        >
                          <span className="text-amber-600 font-bold">·</span>
                          <span>{proj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Row 4: Investment Strategy & Risk Split */}
            <div className="px-7 py-5 bg-slate-50/40">
              <div className="text-[11px] font-extrabold text-slate-900 tracking-wide mb-3">
                투자 포인트 (실거주 vs 투자 관점) & 핵심 리스크 체크
              </div>
              <div className="grid grid-cols-2 gap-6 text-xs">
                {[left, right].map((hub) => (
                  <div key={`st-${hub.id}`} className="space-y-2">
                    <p className="font-bold text-slate-900 leading-relaxed">
                      “{hub.strategy.oneLiner}”
                    </p>
                    <div className="space-y-1 text-slate-700">
                      <div>
                        <span className="font-bold text-indigo-700">실거주:</span>{' '}
                        {hub.strategy.endUserHeadline}
                      </div>
                      <div>
                        <span className="font-bold text-amber-700">투자:</span>{' '}
                        {hub.strategy.investorHeadline}
                      </div>
                    </div>
                    <div className="pt-1.5 border-t border-slate-200/80 text-[11px] text-slate-600 space-y-1">
                      {hub.strategy.risks.map((risk, idx) => (
                        <div key={idx}>리스크 {idx + 1}. {risk}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Watermark Footer */}
          <footer className="px-7 py-3.5 bg-slate-100/80 border-t border-slate-200 flex items-center justify-between gap-4 text-[11px]">
            <span className="font-bold text-slate-900">
              {watermarkText.trim() || '서울 도시계획 3-Layer 투자 리포트'}
            </span>
            <span className="font-mono-num text-slate-500">
              {left.name} vs {right.name} · 2040/2030/2026 통합 비교
            </span>
          </footer>
        </div>
      </div>

      {/* Quick Jump Back to Map Links */}
      <div className="flex flex-wrap items-center justify-center gap-3 text-xs print:hidden">
        <button
          type="button"
          onClick={() => onJumpToHubOnMap(left.id)}
          className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:border-indigo-400 text-slate-800 font-semibold transition-colors cursor-pointer"
        >
          지도에서 {left.name} 자세히 보기 →
        </button>
        <button
          type="button"
          onClick={() => onJumpToHubOnMap(right.id)}
          className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:border-emerald-400 text-slate-800 font-semibold transition-colors cursor-pointer"
        >
          지도에서 {right.name} 자세히 보기 →
        </button>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Camera,
  ChevronRight,
  Compass,
  Layers,
  MapPin,
  PenLine,
  TrendingUp,
} from 'lucide-react';
import { CORRIDORS, HUB_MAP, HUBS } from '../data/hubs';
import { G3_METRO_CORE_MAP, HUB_LAYER3_INFO } from '../data/layer3';
import { REGION_MAP } from '../data/regions';
import { Layer2Panel } from './Layer2Panel';
import { Layer3Panel } from './Layer3Panel';
import { LivingZonePanel } from './LivingZonePanel';
import { ScorecardSummary } from './ScorecardSummary';
import type {
  CorridorId,
  InvestmentProfile,
  PanelLayerTab,
  RegionId,
} from '../types/planning';
import {
  isTripleOverlapHub,
  resolveActiveScorecard,
} from '../utils/layer3Logic';
import {
  getHubsByRegion,
  resolvePanelMode,
} from '../utils/mapLogic';
import { getRegionLivingZonePlan } from '../utils/livingZoneLogic';

interface AnalysisPanelProps {
  selectedRegionId: RegionId | 'all';
  selectedHubId: string | null;
  activeCorridorId: CorridorId | null;
  layer2Active: boolean;
  layer3Active: boolean;
  activePanelLayer: PanelLayerTab;
  isExpandedMode?: boolean;
  onEnableLayer2: () => void;
  onEnableLayer3: () => void;
  onActivateTripleOverlap: () => void;
  onChangePanelLayer: (layer: PanelLayerTab) => void;
  onSelectRegion: (regionId: RegionId | 'all') => void;
  onSelectHub: (hubId: string) => void;
  onSelectCorridor: (corridorId: CorridorId | null) => void;
  onOpenSnapshot: () => void;
}

function InvestmentSections({ profile }: { profile: InvestmentProfile }) {
  return (
    <div className="space-y-4">
      {/* ① 위계 및 핵심 비전 */}
      <div className="p-4 rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-mono-num text-xs font-bold text-indigo-600">01</span>
          <h3 className="text-xs font-bold text-slate-900 tracking-tight">
            위계 및 핵심 비전
          </h3>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          {profile.visionSummary}
        </p>
      </div>

      {/* ② 핵심 개발·인프라 호재 */}
      <div className="p-4 rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center gap-2 mb-2.5">
          <span className="font-mono-num text-xs font-bold text-indigo-600">02</span>
          <h3 className="text-xs font-bold text-slate-900 tracking-tight">
            핵심 개발·인프라 호재
          </h3>
        </div>
        <ul className="space-y-2">
          {profile.infraCatalysts.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-sm text-slate-700 leading-relaxed"
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2 shrink-0"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ③ 부동산 투자 포인트 */}
      <div className="p-4 rounded-lg border border-indigo-200 bg-indigo-50/40">
        <div className="flex items-center gap-2 mb-2.5">
          <span className="font-mono-num text-xs font-bold text-indigo-700">03</span>
          <h3 className="text-xs font-bold text-indigo-950 tracking-tight">
            부동산 투자 포인트
          </h3>
        </div>

        <div className="mb-3">
          <div className="text-[11px] font-semibold text-slate-500 mb-1">
            유망 자산 유형
          </div>
          <p className="text-xs font-bold text-slate-900 leading-relaxed">
            {profile.promisingAssets.join('  ·  ')}
          </p>
        </div>

        <div className="pt-3 border-t border-indigo-200/80">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 mb-1">
            <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>애널리스트 투자 한 줄 요약</span>
          </div>
          <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
            “{profile.investmentOneLiner}”
          </p>
        </div>
      </div>

      {/* ④ 체크해야 할 리스크 및 과제 */}
      <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2 mb-2.5">
          <span className="font-mono-num text-xs font-bold text-slate-600">04</span>
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
          <h3 className="text-xs font-bold text-slate-900 tracking-tight">
            체크해야 할 리스크 및 과제
          </h3>
        </div>
        <ul className="space-y-2">
          {profile.risks.map((risk, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-sm text-slate-700 leading-relaxed"
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-2 shrink-0"
                aria-hidden="true"
              />
              <span>{risk}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AnalysisPanel({
  selectedRegionId,
  selectedHubId,
  activeCorridorId,
  layer2Active,
  layer3Active,
  activePanelLayer,
  isExpandedMode = false,
  onEnableLayer2,
  onEnableLayer3,
  onActivateTripleOverlap,
  onChangePanelLayer,
  onSelectRegion,
  onSelectHub,
  onSelectCorridor,
  onOpenSnapshot,
}: AnalysisPanelProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [regionalSubTab, setRegionalSubTab] = useState<'layers' | 'livingZones'>('layers');

  const selectedStandaloneCore =
    selectedHubId && G3_METRO_CORE_MAP[selectedHubId]?.isStandaloneNode
      ? G3_METRO_CORE_MAP[selectedHubId]
      : null;

  const selectedHub =
    selectedHubId && !selectedStandaloneCore ? HUB_MAP[selectedHubId] ?? null : null;

  const panelMode = resolvePanelMode(selectedRegionId, selectedHubId);
  const effectiveRegionId: RegionId | 'all' = selectedStandaloneCore
    ? selectedStandaloneCore.regionId
    : selectedHub
      ? selectedHub.regionId
      : selectedRegionId;
  const selectedRegion =
    effectiveRegionId !== 'all' ? REGION_MAP[effectiveRegionId] : null;
  const activeLivingZonePlan = getRegionLivingZonePlan(effectiveRegionId);

  useEffect(() => {
    if (effectiveRegionId === 'all') {
      setRegionalSubTab('layers');
    }
  }, [effectiveRegionId]);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [activePanelLayer, selectedRegionId, selectedHubId, regionalSubTab]);

  const activeScorecard = resolveActiveScorecard(
    effectiveRegionId,
    selectedHubId,
    HUBS,
  );

  const scorecardTitle = selectedStandaloneCore
    ? selectedStandaloneCore.name
    : selectedHub
      ? selectedHub.name
      : selectedRegion
        ? selectedRegion.name
        : '서울 전체';

  const isCurrentTripleOverlap = selectedHubId
    ? isTripleOverlapHub(selectedHubId)
    : false;
  const isCurrentG3MetroCore = Boolean(
    selectedStandaloneCore ||
      (selectedHub && HUB_LAYER3_INFO[selectedHub.id]?.isG3MetroCore),
  );

  const regionHubs = selectedRegion ? getHubsByRegion(HUBS, selectedRegion.id) : [];

  const dosimHubs = HUBS.filter((h) => h.tier === 'dosim');
  const gwangyeokHubs = HUBS.filter((h) => h.tier === 'gwangyeok');
  const jiyeokHubs = HUBS.filter((h) => h.tier === 'jiyeok');

  return (
    <aside
      aria-label="지역별 부동산 투자 포인트 분석 패널"
      className={`bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col ${
        isExpandedMode ? '' : 'lg:max-h-[calc(100vh-146px)]'
      }`}
    >
      {/* Sticky Report Panel Header */}
      <div className="px-5 py-4 bg-[#0F172A] text-white shrink-0">
        {panelMode === 'overview' && (
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-mono-num text-amber-300 font-semibold tracking-wide truncate">
                EXECUTIVE BRIEF · SEOUL 3-LAYER MAP
              </div>
              <button
                type="button"
                onClick={onOpenSnapshot}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-600 bg-slate-800 hover:bg-indigo-600 hover:border-indigo-500 text-white text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>블로그 캡처 모드</span>
              </button>
            </div>
            <h2 className="text-lg font-bold tracking-tight mt-1">
              서울 전체 3층 레이어 투자 리포트
            </h2>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed break-keep">
              2040 공간구조 · 2030 정비사업 룰 · 2026 G3 서울플랜(86.1조)을 권역·거점별로 통합 분석합니다.
            </p>
          </div>
        )}

        {panelMode === 'region' && selectedRegion && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <nav aria-label="분석 경로" className="flex items-center gap-1 text-[11px] text-slate-300 min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectRegion('all')}
                  className="hover:text-white underline-offset-2 hover:underline cursor-pointer whitespace-nowrap"
                >
                  전체 서울
                </button>
                <ChevronRight className="w-3 h-3 text-slate-500 shrink-0" aria-hidden="true" />
                <span className="text-indigo-300 font-semibold truncate">{selectedRegion.name}</span>
              </nav>
              <button
                type="button"
                onClick={onOpenSnapshot}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-600 bg-slate-800 hover:bg-indigo-600 hover:border-indigo-500 text-white text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>블로그 캡처 모드</span>
              </button>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold tracking-tight">
                {selectedRegion.name} 투자 분석
              </h2>
              <span className="text-[11px] font-mono-num text-slate-300 shrink-0">
                {selectedRegion.englishCode}
              </span>
            </div>
            <p className="text-xs text-indigo-200 font-medium mt-1">
              “{selectedRegion.directionQuote}”
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              자치구: {selectedRegion.districts.join(' · ')}
            </p>
          </div>
        )}

        {panelMode === 'hub' && selectedStandaloneCore && selectedRegion && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <nav aria-label="분석 경로" className="flex items-center gap-1 text-[11px] text-slate-300 flex-wrap min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectRegion('all')}
                  className="hover:text-white underline-offset-2 hover:underline cursor-pointer"
                >
                  전체 서울
                </button>
                <ChevronRight className="w-3 h-3 text-slate-500" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onSelectRegion(selectedRegion.id)}
                  className="hover:text-white underline-offset-2 hover:underline cursor-pointer"
                >
                  {selectedRegion.name}
                </button>
                <ChevronRight className="w-3 h-3 text-slate-500" aria-hidden="true" />
                <span className="text-amber-300 font-semibold">★ {selectedStandaloneCore.name}</span>
              </nav>
              <button
                type="button"
                onClick={onOpenSnapshot}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-600 bg-slate-800 hover:bg-indigo-600 hover:border-indigo-500 text-white text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>블로그 캡처 모드</span>
              </button>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold tracking-tight">
                ★ {selectedStandaloneCore.name}
              </h2>
              <span className="text-xs font-mono-num font-bold text-amber-300 shrink-0">
                G3 4대 광역도심
              </span>
            </div>
            <p className="text-xs text-slate-200 mt-1 leading-relaxed">
              {selectedStandaloneCore.roleSummary}
            </p>
          </div>
        )}

        {panelMode === 'hub' && selectedHub && selectedRegion && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <nav aria-label="분석 경로" className="flex items-center gap-1 text-[11px] text-slate-300 flex-wrap min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectRegion('all')}
                  className="hover:text-white underline-offset-2 hover:underline cursor-pointer"
                >
                  전체 서울
                </button>
                <ChevronRight className="w-3 h-3 text-slate-500" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onSelectRegion(selectedRegion.id)}
                  className="hover:text-white underline-offset-2 hover:underline cursor-pointer"
                >
                  {selectedRegion.name}
                </button>
                <ChevronRight className="w-3 h-3 text-slate-500" aria-hidden="true" />
                <span className="text-indigo-300 font-semibold">{selectedHub.name}</span>
              </nav>
              <button
                type="button"
                onClick={onOpenSnapshot}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-600 bg-slate-800 hover:bg-indigo-600 hover:border-indigo-500 text-white text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>블로그 캡처 모드</span>
              </button>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold tracking-tight">
                {selectedHub.name}
              </h2>
              <span className="text-xs font-mono-num font-bold text-indigo-300 shrink-0">
                {selectedHub.tierLabel}
              </span>
            </div>
            <p className="text-xs text-slate-200 mt-1 leading-relaxed">
              {selectedHub.roleTitle}
            </p>
          </div>
        )}
      </div>

        {/* Sticky 3-Layer Tab Switcher */}
        <div
          role="tablist"
          aria-label="분석 패널 레이어 전환"
          className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 grid grid-cols-3 gap-1.5 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={regionalSubTab === 'layers' && activePanelLayer === 'layer1'}
            onClick={() => {
              setRegionalSubTab('layers');
              onChangePanelLayer('layer1');
            }}
            className={`px-2 py-1.5 rounded-md text-[11px] font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
              regionalSubTab === 'layers' && activePanelLayer === 'layer1'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                regionalSubTab === 'layers' && activePanelLayer === 'layer1'
                  ? 'bg-indigo-200'
                  : 'bg-indigo-500'
              }`}
              aria-hidden="true"
            />
            <span>Layer 1 · 2040</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={regionalSubTab === 'layers' && activePanelLayer === 'layer2'}
            onClick={() => {
              setRegionalSubTab('layers');
              onChangePanelLayer('layer2');
            }}
            className={`px-2 py-1.5 rounded-md text-[11px] font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
              regionalSubTab === 'layers' && activePanelLayer === 'layer2'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-emerald-50/70'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                regionalSubTab === 'layers' && activePanelLayer === 'layer2'
                  ? 'bg-emerald-200'
                  : 'bg-emerald-500'
              }`}
              aria-hidden="true"
            />
            <span>Layer 2 · 정비룰</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={regionalSubTab === 'layers' && activePanelLayer === 'layer3'}
            onClick={() => {
              setRegionalSubTab('layers');
              onChangePanelLayer('layer3');
            }}
            className={`px-2 py-1.5 rounded-md text-[11px] font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
              regionalSubTab === 'layers' && activePanelLayer === 'layer3'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-amber-50/70'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                regionalSubTab === 'layers' && activePanelLayer === 'layer3'
                  ? 'bg-amber-200'
                  : 'bg-amber-500'
              }`}
              aria-hidden="true"
            />
            <span>Layer 3 · 2026 실행·예산</span>
          </button>
        </div>

        {/* Regional Detail Sub-Tab Switcher (Visible when a Region or Hub is selected) */}
        {selectedRegion && (
          <div
            role="tablist"
            aria-label="권역 세부 분석 하위 탭"
            className="px-3.5 py-1.5 bg-white border-b border-slate-200 flex items-center gap-1.5 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={regionalSubTab === 'layers'}
              onClick={() => setRegionalSubTab('layers')}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                regionalSubTab === 'layers'
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>권역·거점 종합</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={regionalSubTab === 'livingZones'}
              onClick={() => setRegionalSubTab('livingZones')}
              className={`flex-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                regionalSubTab === 'livingZones'
                  ? 'bg-teal-700 text-white'
                  : 'bg-teal-50/60 text-teal-900 border border-teal-200 hover:bg-teal-100/70'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>세부 주거생활권(동 단위) 분석</span>
              {activeLivingZonePlan && (
                <span
                  className={`font-mono-num text-[10px] ${
                    regionalSubTab === 'livingZones'
                      ? 'text-teal-200'
                      : 'text-teal-700'
                  }`}
                >
                  {activeLivingZonePlan.totalZones}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Scrollable Report Body */}
        <div
          ref={scrollContainerRef}
          className="p-5 overflow-y-auto report-scroll space-y-5 flex-1"
        >
          {regionalSubTab === 'livingZones' && selectedRegion ? (
            <LivingZonePanel
              regionId={selectedRegion.id}
              regionName={selectedRegion.name}
              selectedHubId={selectedHubId}
              onJumpToDongnam={() => {
                onSelectRegion('dongnam');
                setRegionalSubTab('livingZones');
              }}
            />
          ) : (
            <>
              {/* 3-Layer Composite Investment Scorecard Summary (always visible at top) */}
              <ScorecardSummary
                titleLabel={scorecardTitle}
                scorecard={activeScorecard}
                isTripleOverlap={isCurrentTripleOverlap}
                isG3MetroCore={isCurrentG3MetroCore}
              />

              {activePanelLayer === 'layer3' ? (
            <Layer3Panel
              selectedRegionId={effectiveRegionId}
              selectedHubId={selectedHubId}
              layer3Active={layer3Active}
              onEnableLayer3={onEnableLayer3}
              onSelectRegion={onSelectRegion}
              onSelectHub={onSelectHub}
              onActivateTripleOverlap={onActivateTripleOverlap}
            />
          ) : activePanelLayer === 'layer2' ? (
            <Layer2Panel
              selectedRegionId={effectiveRegionId}
              selectedHubId={selectedHub ? selectedHub.id : null}
              layer2Active={layer2Active}
              onEnableLayer2={onEnableLayer2}
              onSelectRegion={onSelectRegion}
              onSelectHub={onSelectHub}
            />
          ) : (
            <>
              {/* Standalone G3 Core Notice when viewing Layer 1 tab */}
              {panelMode === 'hub' && selectedStandaloneCore && selectedRegion && (
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-950">
                      ★ {selectedStandaloneCore.name} (2026 G3 서울플랜 신규 4대 광역도심)
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangePanelLayer('layer3')}
                      className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      Layer 3 실행전략 보기 →
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    2040 기본계획(Layer 1)에서는 천호·길동 지역중심과 고덕비즈밸리 연계축으로 계획되었으나, 2026년 9월 G3 서울플랜에서 4대 광역도심으로 한 단계 격상되었습니다.
                  </p>
                  <InvestmentSections profile={selectedRegion.investment} />
                </div>
              )}

              {/* MODE 1: ALL-SEOUL OVERVIEW */}
              {panelMode === 'overview' && (
            <>
              {/* Key Quantitative Overview Strip */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-medium">공간적 범위</div>
                  <div className="text-sm font-bold text-slate-900 font-mono-num mt-0.5">
                    605.96km² · 25자치구
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-medium">중심지 체계</div>
                  <div className="text-sm font-bold text-indigo-700 font-mono-num mt-0.5">
                    3도심 · 7광역 · 12지역
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-medium">기반시설 입체화</div>
                  <div className="text-sm font-bold text-slate-900 font-mono-num mt-0.5">
                    철도 101.2km · 기지 4.6km²
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-medium">2040 계획인구</div>
                  <div className="text-sm font-bold text-slate-900 font-mono-num mt-0.5">
                    854만 명 (고령 32%)
                  </div>
                </div>
              </div>

              {/* 22 Hubs Directory */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Building2 className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    <span>22개 중심지 빠른 선택</span>
                  </div>
                  <span className="text-[11px] text-slate-500">클릭 시 심층 분석</span>
                </div>

                {/* 3도심 */}
                <div>
                  <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                    3도심 (글로벌 핵심 코어)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dosimHubs.map((hub) => (
                      <button
                        key={hub.id}
                        type="button"
                        onClick={() => onSelectHub(hub.id)}
                        className="px-2.5 py-1 rounded-md bg-[#0F172A] hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {hub.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 7광역중심 */}
                <div>
                  <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                    7광역중심 (광역경제권·GTX 거점)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {gwangyeokHubs.map((hub) => (
                      <button
                        key={hub.id}
                        type="button"
                        onClick={() => onSelectHub(hub.id)}
                        className="px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 hover:border-indigo-500 text-indigo-900 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {hub.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 12지역중심 */}
                <div>
                  <div className="text-[11px] font-bold text-slate-500 mb-1.5">
                    12지역중심 (권역 자족·특화 거점)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {jiyeokHubs.map((hub) => (
                      <button
                        key={hub.id}
                        type="button"
                        onClick={() => onSelectHub(hub.id)}
                        className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:border-slate-400 text-slate-700 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {hub.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4 Innovation Corridors Matrix */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Compass className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>4대 신성장 혁신축 (클릭 시 지도 강조)</span>
                </div>
                <div className="space-y-2">
                  {CORRIDORS.map((corridor) => {
                    const isActive = activeCorridorId === corridor.id;
                    return (
                      <button
                        key={corridor.id}
                        type="button"
                        onClick={() =>
                          onSelectCorridor(isActive ? null : corridor.id)
                        }
                        className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-slate-50 border-slate-900'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-xs shrink-0"
                              style={{ backgroundColor: corridor.color }}
                              aria-hidden="true"
                            />
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {corridor.name}
                            </span>
                          </div>
                          <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap shrink-0">
                            {corridor.industries}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {corridor.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* MODE 2: REGION DEEP-DIVE */}
          {panelMode === 'region' && selectedRegion && (
            <>
              {/* Region Key Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-semibold text-slate-500">중심지 구성</div>
                  <div className="text-xs font-bold text-slate-900 mt-0.5">
                    {selectedRegion.keyMetrics.hubCountLabel}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-semibold text-slate-500">주력 혁신축</div>
                  <div className="text-xs font-bold text-indigo-700 mt-0.5">
                    {selectedRegion.keyMetrics.primaryAxis}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-semibold text-slate-500">핵심 키워드</div>
                  <div className="text-xs font-bold text-slate-900 mt-0.5">
                    {selectedRegion.keyMetrics.coreTheme}
                  </div>
                </div>
              </div>

              {/* Hubs Inside This Region */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <MapPin className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    <span>{selectedRegion.name} 소속 중심지 ({regionHubs.length}개)</span>
                  </div>
                  <span className="text-[11px] text-slate-500">거점별 분석 전환</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {regionHubs.map((hub) => (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => onSelectHub(hub.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        hub.tier === 'dosim'
                          ? 'bg-[#0F172A] border-[#0F172A] text-white hover:bg-indigo-700'
                          : hub.tier === 'gwangyeok'
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-900 hover:border-indigo-500'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <span>{hub.name}</span>
                      <span
                        className={`text-[10px] font-normal ${
                          hub.tier === 'dosim' ? 'text-indigo-200' : 'text-slate-500'
                        }`}
                      >
                        {hub.tier === 'dosim'
                          ? '도심'
                          : hub.tier === 'gwangyeok'
                            ? '광역'
                            : '지역'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* ①~④ Region Investment Profile */}
              <InvestmentSections profile={selectedRegion.investment} />
            </>
          )}

          {/* MODE 3: HUB DEEP-DIVE */}
          {panelMode === 'hub' && selectedHub && selectedRegion && (
            <>
              {/* Connected Corridors & Region Link */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-100">
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  <span className="text-slate-500 font-medium">소속 혁신축:</span>
                  {selectedHub.corridorIds.length > 0 ? (
                    selectedHub.corridorIds.map((cid) => {
                      const corridor = CORRIDORS.find((c) => c.id === cid);
                      if (!corridor) return null;
                      const isActive = activeCorridorId === cid;
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => onSelectCorridor(isActive ? null : cid)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-400'
                          }`}
                        >
                          <span
                            className="w-2 h-2 rounded-xs shrink-0"
                            style={{
                              backgroundColor: isActive ? '#FFFFFF' : corridor.color,
                            }}
                            aria-hidden="true"
                          />
                          <span>{corridor.name}</span>
                        </button>
                      );
                    })
                  ) : (
                    <span className="text-slate-700 font-semibold">
                      권역 자족·광역환승 특화 거점
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onSelectRegion(selectedRegion.id)}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer whitespace-nowrap"
                >
                  {selectedRegion.name} 전체 보기 →
                </button>
              </div>

              {/* ①~④ Hub Investment Profile */}
              <InvestmentSections profile={selectedHub.investment} />

              {/* Sibling Hubs Quick Switch */}
              {regionHubs.length > 1 && (
                <div className="pt-1">
                  <div className="text-[11px] font-bold text-slate-500 mb-2">
                    {selectedRegion.name} 내 다른 중심지 비교
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {regionHubs
                      .filter((h) => h.id !== selectedHub.id)
                      .map((hub) => (
                        <button
                          key={hub.id}
                          type="button"
                          onClick={() => onSelectHub(hub.id)}
                          className="px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:border-indigo-400 text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {hub.name}
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </>
          )}
            </>
          )}
            </>
          )}

          {/* Direct CTA to Blog Snapshot Studio & Post Generator */}
          <div className="pt-4 border-t border-slate-200">
            <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <PenLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{scorecardTitle} 맞춤 블로그 발행 스튜디오</span>
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  860px 요약 인포그래픽 캡처와 원하는 주제에 맞춘 네이버 블로그 포스팅 원고를 한 번에 생성할 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSnapshot}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                <span>캡처 · 블로그 글 생성</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
  );
}

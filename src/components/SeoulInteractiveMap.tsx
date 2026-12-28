import { useState, type KeyboardEvent } from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import { CORRIDORS, HUBS, MAP_GEOGRAPHY } from '../data/hubs';
import {
  G3_METRO_CORES,
  G3_METRO_CORE_MAP,
  LAYER3_BUDGET_BADGES,
} from '../data/layer3';
import { REGIONS } from '../data/regions';
import { URBAN_REDEVELOPMENT_BY_HUB } from '../data/redevelopment';
import type { CorridorId, HubData, LayerState, RegionId } from '../types/planning';
import {
  getActiveTripleOverlapIds,
  getVisibleG3MetroCores,
  isAllThreeLayersActive,
} from '../utils/layer3Logic';
import { getVisibleCorridors, getVisibleHubs } from '../utils/mapLogic';

interface SeoulInteractiveMapProps {
  layerState: LayerState;
  selectedRegionId: RegionId | 'all';
  selectedHubId: string | null;
  activeCorridorId: CorridorId | null;
  tripleOverlapFilterActive: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onToggleTripleOverlapFilter: () => void;
  onSelectRegion: (regionId: RegionId | 'all') => void;
  onSelectHub: (hubId: string) => void;
  onSelectCorridor: (corridorId: CorridorId | null) => void;
  onResetView: () => void;
  onEnableLayer1: () => void;
}

const TIER_DRAW_ORDER: Record<HubData['tier'], number> = {
  jiyeok: 0,
  gwangyeok: 1,
  dosim: 2,
};

const STAR_PATH_MD =
  'M 0,-9.2 L 2.6,-3.0 L 9.2,-2.8 L 4.0,1.4 L 5.7,7.9 L 0,4.1 L -5.7,7.9 L -4.0,1.4 L -9.2,-2.8 L -2.6,-3.0 Z';
const STAR_PATH_SM =
  'M 0,-6.8 L 1.9,-2.2 L 6.8,-2.1 L 2.9,1.0 L 4.2,5.8 L 0,3.0 L -4.2,5.8 L -2.9,1.0 L -6.8,-2.1 L -1.9,-2.2 Z';

export function SeoulInteractiveMap({
  layerState,
  selectedRegionId,
  selectedHubId,
  activeCorridorId,
  tripleOverlapFilterActive,
  isCollapsed,
  onToggleCollapse,
  onToggleTripleOverlapFilter,
  onSelectRegion,
  onSelectHub,
  onSelectCorridor,
  onResetView,
  onEnableLayer1,
}: SeoulInteractiveMapProps) {
  const [hoveredRegionId, setHoveredRegionId] = useState<RegionId | null>(null);
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);

  const visibleHubs = getVisibleHubs(HUBS, layerState, selectedRegionId, activeCorridorId);
  const visibleHubIds = new Set(visibleHubs.map((h) => h.id));

  const visibleCorridors = getVisibleCorridors(
    CORRIDORS,
    layerState,
    selectedRegionId,
    activeCorridorId,
  );
  const visibleCorridorIds = new Set(visibleCorridors.map((c) => c.id));

  const allThreeActive = isAllThreeLayersActive(layerState);
  const tripleOverlapIds = getActiveTripleOverlapIds(
    layerState,
    tripleOverlapFilterActive,
    selectedRegionId,
    HUBS,
  );
  const tripleOverlapSet = new Set(tripleOverlapIds);
  const isTripleOverlapHighlighted = allThreeActive || tripleOverlapFilterActive;

  const visibleG3Cores = getVisibleG3MetroCores(layerState, selectedRegionId);
  const visibleG3CoreIds = new Set(visibleG3Cores.map((c) => c.id));

  const orderedHubs = [...HUBS].sort(
    (a, b) => TIER_DRAW_ORDER[a.tier] - TIER_DRAW_ORDER[b.tier],
  );

  const hoveredHub = hoveredHubId
    ? HUBS.find((h) => h.id === hoveredHubId) ?? null
    : null;
  const hoveredG3Core =
    hoveredHubId && G3_METRO_CORE_MAP[hoveredHubId]?.isStandaloneNode
      ? G3_METRO_CORE_MAP[hoveredHubId]
      : null;
  const hoveredRegion = hoveredRegionId
    ? REGIONS.find((r) => r.id === hoveredRegionId) ?? null
    : null;

  const isFiltered =
    selectedRegionId !== 'all' ||
    selectedHubId !== null ||
    activeCorridorId !== null ||
    tripleOverlapFilterActive;

  const displayedHubCount = tripleOverlapFilterActive
    ? tripleOverlapIds.length
    : visibleHubs.length + (layerState.layer3 && (selectedRegionId === 'all' || selectedRegionId === 'dongnam') ? 1 : 0);

  const handleSvgKeyDown = (event: KeyboardEvent<SVGElement>, action: () => void) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };

  return (
    <section
      aria-label="인터랙티브 서울 5대 권역 및 중심지 맵"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
    >
      {/* Top Quick Region Filter Tabs */}
      <div
        className={`px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-white ${
          isCollapsed ? '' : 'border-b border-slate-200'
        }`}
      >
        <div
          role="group"
          aria-label="서울 5대 권역 빠른 필터"
          className="flex flex-wrap items-center gap-1"
        >
          <button
            type="button"
            aria-pressed={selectedRegionId === 'all' && selectedHubId === null}
            onClick={() => onSelectRegion('all')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
              selectedRegionId === 'all'
                ? 'bg-[#0F172A] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            전체 서울
          </button>

          {REGIONS.map((region) => {
            const isSelected = selectedRegionId === region.id;
            return (
              <button
                key={region.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectRegion(region.id)}
                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
                  isSelected
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-xs shrink-0"
                  style={{
                    backgroundColor: isSelected ? '#FFFFFF' : region.accentColor,
                  }}
                  aria-hidden="true"
                />
                <span>{region.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-pressed={tripleOverlapFilterActive}
            onClick={onToggleTripleOverlapFilter}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-600 ${
              tripleOverlapFilterActive
                ? 'bg-amber-600 border-amber-700 text-white shadow-xs'
                : 'bg-amber-50/90 border-amber-300 text-amber-950 hover:bg-amber-100 hover:border-amber-500'
            }`}
          >
            <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>3중 호재 중첩 필터</span>
            <span
              className={`font-mono-num text-[10px] font-bold px-1 py-0.5 rounded ${
                tripleOverlapFilterActive
                  ? 'bg-amber-800 text-amber-100'
                  : 'bg-amber-200/80 text-amber-950'
              }`}
            >
              8+1
            </span>
          </button>

          <span className="text-[11px] text-slate-500 font-mono-num whitespace-nowrap">
            거점 <strong className="text-slate-900">{displayedHubCount}</strong>
          </span>
          {isFiltered && (
            <button
              type="button"
              aria-label="전체 초기화"
              onClick={onResetView}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>초기화</span>
            </button>
          )}

          <button
            type="button"
            aria-expanded={!isCollapsed}
            onClick={onToggleCollapse}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
              isCollapsed
                ? 'bg-[#0F172A] border-[#0F172A] text-white hover:bg-slate-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
            }`}
          >
            {isCollapsed ? (
              <>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>지도 펼치기</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>지도 접기</span>
              </>
            )}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <>
          {/* Secondary Layer 1 Innovation Corridor Filter & Tier Legend */}
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        {layerState.layer1 ? (
          <>
            <div
              role="group"
              aria-label="4대 혁신축 필터"
              className="flex flex-wrap items-center gap-1.5"
            >
              <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap shrink-0 mr-0.5">
                4대 혁신축
              </span>
              <button
                type="button"
                aria-pressed={activeCorridorId === null}
                onClick={() => onSelectCorridor(null)}
                className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCorridorId === null
                    ? 'bg-slate-800 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                전체
              </button>
              {CORRIDORS.map((corridor) => {
                const isSelected = activeCorridorId === corridor.id;
                const shortLabel = corridor.name.replace(' 혁신축', '');
                return (
                  <button
                    key={corridor.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      onSelectCorridor(isSelected ? null : corridor.id)
                    }
                    className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-white border-slate-900 text-slate-900 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="w-2.5 h-1 rounded-xs shrink-0"
                      style={{ backgroundColor: corridor.color }}
                      aria-hidden="true"
                    />
                    <span>{shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Hub Hierarchy Legend */}
            <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600 shrink-0">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="w-3 h-3 rounded-full bg-[#0F172A] border-2 border-indigo-400 inline-block"
                  aria-hidden="true"
                />
                3도심
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-indigo-600 border border-white ring-1 ring-indigo-600 inline-block"
                  aria-hidden="true"
                />
                7광역중심
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="w-2 h-2 rounded-full bg-white border-[1.5px] border-slate-700 inline-block"
                  aria-hidden="true"
                />
                12지역중심
              </span>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between w-full gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <EyeOff className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span>
                {layerState.layer2
                  ? 'Layer 1(4대 혁신축)이 꺼져 있습니다. Layer 2(정비가능구역 14곳) 중심으로 표시 중입니다.'
                  : 'Layer 1(2040 공간구조·혁신축)이 꺼져 있습니다. 5대 권역 경계만 표시 중입니다.'}
              </span>
            </div>
            <button
              type="button"
              onClick={onEnableLayer1}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-3 h-3" aria-hidden="true" />
              <span>Layer 1 켜기</span>
            </button>
          </div>
        )}
      </div>

      {/* Active Layer 2 / Layer 3 / Triple-Overlap Legend Strip */}
      {(layerState.layer2 || layerState.layer3 || isTripleOverlapHighlighted) && (
        <div className="px-4 py-2 border-b border-slate-200 bg-white space-y-1.5 text-xs">
          {layerState.layer2 && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-emerald-900">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span
                  className="w-3 h-3 rounded-full border-2 border-dashed border-emerald-600 bg-emerald-50 inline-block shrink-0"
                  aria-hidden="true"
                />
                Layer 2: 도시정비형 재개발 정비가능구역 14곳
              </span>
              <span className="text-slate-500 font-mono-num text-[11px]">
                (도심 2 · 광역 5 · 지역 7)
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
                <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold font-mono-num">
                  NEW
                </span>
                <span>2025.11 신규 3곳: 강남 · 잠실 · 창동·상계</span>
              </span>
            </div>
          )}

          {layerState.layer3 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-amber-950">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span
                  className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-amber-500 text-white text-[9px] font-bold leading-none shrink-0"
                  aria-hidden="true"
                >
                  ★
                </span>
                Layer 3: G3 4대 광역도심
              </span>
              <span className="text-slate-600 text-[11px]">
                상암·수색 · 가산·구로 · 창동·상계 ·{' '}
                <strong className="text-amber-800">고덕·강일(신규)</strong>
              </span>
              <span className="text-[11px] font-mono-num font-semibold text-amber-800">
                G3 86.1조 · 강북 2.0(16조) · 서남 2.0(7.3조)
              </span>
            </div>
          )}

          {isTripleOverlapHighlighted && (
            <div className="pt-1.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F172A] mr-1">
                <span
                  className="w-3 h-3 rounded-full border-2 border-amber-500 ring-1 ring-indigo-600 bg-amber-50 inline-block shrink-0"
                  aria-hidden="true"
                />
                3층 레이어 중첩 핵심 수혜지 ({tripleOverlapIds.length})
              </span>
              {[
                { id: 'changdong-sanggye', label: '창동·상계' },
                { id: 'yongsan', label: '용산' },
                { id: 'yeouido-yeongdeungpo', label: '여의도·영등포' },
                { id: 'gasan-daerim', label: '가산·구로' },
                { id: 'gangnam', label: '강남' },
                { id: 'jamsil', label: '잠실' },
                { id: 'cheongnyangni-wangsimni', label: '청량리·왕십리' },
                { id: 'cheonho-gildong', label: '천호·길동' },
                { id: 'godeok-gangil', label: '고덕·강일' },
              ]
                .filter((item) => tripleOverlapSet.has(item.id))
                .map((item) => {
                  const isCurrent = selectedHubId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectHub(item.id)}
                      className={`px-2 py-0.5 rounded border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isCurrent
                          ? 'bg-[#0F172A] border-[#0F172A] text-amber-300'
                          : 'bg-amber-50/70 border-amber-200 text-slate-800 hover:border-amber-500 hover:bg-amber-100/70'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* Main Custom Interactive SVG Map */}
      <div className="relative map-canvas-bg p-2 sm:p-3">
        <svg
          viewBox={MAP_GEOGRAPHY.viewBox}
          role="img"
          aria-label="서울특별시 5대 권역, 한강 수계, 4대 혁신축 및 22개 중심지 인터랙티브 지도"
          className="w-full h-auto max-h-[560px] mx-auto block select-none"
          data-testid="seoul-interactive-svg"
        >
          <defs>
            <linearGradient id="hanRiverGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="50%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#93C5FD" />
            </linearGradient>
            <filter id="mapShadow" x="-4%" y="-4%" width="108%" height="108%">
              <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.08" />
            </filter>
          </defs>

          {/* Subtle Compass / Orientation Marker */}
          <g transform="translate(864, 48)" opacity="0.65" aria-hidden="true">
            <circle cx="0" cy="0" r="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
            <path d="M 0,-11 L 4,3 L 0,0 L -4,3 Z" fill="#0F172A" />
            <text
              x="0"
              y="-19"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#475569"
              className="font-mono-num"
            >
              N
            </text>
          </g>

          {/* 5 Major Regions Polygons */}
          <g filter="url(#mapShadow)">
            {REGIONS.map((region) => {
              const isSelected = selectedRegionId === region.id;
              const isHovered = hoveredRegionId === region.id;
              const isDimmed =
                selectedRegionId !== 'all' && selectedRegionId !== region.id;

              const fillColor = isSelected
                ? region.activeTint
                : isHovered
                  ? region.hoverTint
                  : region.fillTint;

              return (
                <path
                  key={region.id}
                  d={region.svgPath}
                  fill={fillColor}
                  fillOpacity={isDimmed ? 0.48 : 0.96}
                  stroke={isSelected ? '#0F172A' : isHovered ? '#334155' : '#94A3B8'}
                  strokeWidth={isSelected ? 2.4 : isHovered ? 1.8 : 1.2}
                  strokeLinejoin="round"
                  role="button"
                  tabIndex={0}
                  aria-label={`권역 선택: ${region.name}`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredRegionId(region.id)}
                  onMouseLeave={() => setHoveredRegionId(null)}
                  onClick={() => onSelectRegion(region.id)}
                  onKeyDown={(e) =>
                    handleSvgKeyDown(e, () => onSelectRegion(region.id))
                  }
                  className="cursor-pointer transition-all duration-150 focus:outline-none"
                />
              );
            })}
          </g>

          {/* 4 Major Tributaries (4대 지천) */}
          <g aria-hidden="true" pointerEvents="none">
            {MAP_GEOGRAPHY.tributaries.map((trib) => (
              <g key={trib.id}>
                <path
                  d={trib.path}
                  fill="none"
                  stroke="#60A5FA"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeOpacity="0.6"
                />
                <text
                  x={trib.labelPos.x}
                  y={trib.labelPos.y}
                  fontSize="10"
                  fontWeight="600"
                  fill="#2563EB"
                  fillOpacity="0.82"
                  textAnchor="middle"
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#FFFFFF',
                    strokeWidth: 3,
                    strokeLinejoin: 'round',
                  }}
                >
                  {trib.name}
                </text>
              </g>
            ))}
          </g>

          {/* Han River (한강) + Yeouido Island */}
          <g aria-hidden="true" pointerEvents="none">
            <path
              d={MAP_GEOGRAPHY.hanRiverPath}
              fill="none"
              stroke="url(#hanRiverGrad)"
              strokeWidth="26"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={MAP_GEOGRAPHY.hanRiverPath}
              fill="none"
              stroke="#DBEAFE"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.6"
            />
            <path
              d={MAP_GEOGRAPHY.yeouidoIslandPath}
              fill="#F1F5F9"
              stroke="#60A5FA"
              strokeWidth="1.2"
            />
            <text
              x="574"
              y="409"
              fontSize="11.5"
              fontWeight="700"
              fill="#1D4ED8"
              textAnchor="middle"
              letterSpacing="2"
              style={{
                paintOrder: 'stroke',
                stroke: '#EFF6FF',
                strokeWidth: 3.2,
                strokeLinejoin: 'round',
              }}
            >
              한 강
            </text>
          </g>

          {/* Region Watermark Labels */}
          <g aria-hidden="true" pointerEvents="none">
            {REGIONS.map((region) => {
              const isSelected = selectedRegionId === region.id;
              const isDimmed =
                selectedRegionId !== 'all' && selectedRegionId !== region.id;
              return (
                <g
                  key={`label-${region.id}`}
                  transform={`translate(${region.labelPos.x}, ${region.labelPos.y})`}
                  opacity={isDimmed ? 0.35 : isSelected ? 0.95 : 0.72}
                >
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fontSize={isSelected ? '15' : '13.5'}
                    fontWeight="800"
                    fill={isSelected ? '#0F172A' : '#334155'}
                    letterSpacing="1"
                    style={{
                      paintOrder: 'stroke',
                      stroke: '#FFFFFF',
                      strokeWidth: 3.5,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {region.name}
                  </text>
                  <text
                    x="0"
                    y="13"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="#64748B"
                    className="font-mono-num"
                    letterSpacing="0.8"
                  >
                    {region.englishCode}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Layer 1: 4 Innovation Corridors (4대 혁신축) */}
          {layerState.layer1 && (
            <g data-testid="layer1-corridors" pointerEvents="none">
              {CORRIDORS.map((corridor) => {
                const isVisible = visibleCorridorIds.has(corridor.id);
                const isFocused = activeCorridorId === corridor.id;
                const opacity = !isVisible
                  ? 0.08
                  : isFocused
                    ? 0.95
                    : activeCorridorId === null
                      ? 0.78
                      : 0.14;

                return (
                  <g key={corridor.id} opacity={opacity}>
                    {corridor.svgPaths.map((pathD, idx) => (
                      <g key={idx}>
                        {/* Soft translucent corridor ribbon */}
                        <path
                          d={pathD}
                          fill="none"
                          stroke={corridor.color}
                          strokeWidth={isFocused ? 14 : 10}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeOpacity={isFocused ? 0.24 : 0.14}
                        />
                        {/* Crisp dashed axis line */}
                        <path
                          d={pathD}
                          fill="none"
                          stroke={corridor.color}
                          strokeWidth={isFocused ? 3.2 : 2.2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="7 5"
                        />
                      </g>
                    ))}

                    {/* Corridor Callout Label when visible */}
                    {isVisible && (
                      <g
                        transform={`translate(${corridor.labelPos.x}, ${corridor.labelPos.y})`}
                      >
                        <rect
                          x="-44"
                          y="-11"
                          width="88"
                          height="19"
                          rx="4"
                          fill="#FFFFFF"
                          fillOpacity="0.92"
                          stroke={corridor.color}
                          strokeWidth="1.2"
                        />
                        <text
                          x="0"
                          y="2"
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="700"
                          fill={corridor.color}
                        >
                          {corridor.name.replace(' 혁신축', '축')}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Layer 1, 2 & 3: 22 Urban Center Hub Markers */}
          {(layerState.layer1 || layerState.layer2 || layerState.layer3) && (
            <g data-testid="layer1-hubs">
              {orderedHubs.map((hub) => {
                const isVisible = visibleHubIds.has(hub.id);
                const isSelected = selectedHubId === hub.id;
                const isHovered = hoveredHubId === hub.id;
                const urbanZone = URBAN_REDEVELOPMENT_BY_HUB[hub.id];
                const isTarget14 = Boolean(urbanZone?.isTarget14);
                const isNew202511 = Boolean(urbanZone?.isNew202511);
                const isTriple = isTripleOverlapHighlighted && tripleOverlapSet.has(hub.id);
                const linkedG3Core = G3_METRO_CORES.find((c) => c.linkedHubId === hub.id) ?? null;

                const baseRadius =
                  hub.tier === 'dosim' ? 11 : hub.tier === 'gwangyeok' ? 8 : 5.4;

                let hubOpacity = 1;
                if (!isVisible) {
                  hubOpacity = 0.14;
                } else if (tripleOverlapFilterActive && !isTriple) {
                  hubOpacity = 0.16;
                } else if (!layerState.layer1 && layerState.layer2 && !layerState.layer3 && !isTarget14) {
                  hubOpacity = 0.34;
                } else if (!layerState.layer1 && !layerState.layer2 && layerState.layer3 && !linkedG3Core) {
                  hubOpacity = 0.32;
                }

                return (
                  <g
                    key={hub.id}
                    transform={`translate(${hub.x}, ${hub.y})`}
                    opacity={hubOpacity}
                    role="button"
                    tabIndex={isVisible ? 0 : -1}
                    aria-label={`중심지 선택: ${hub.name} (${hub.tierLabel})${
                      layerState.layer2 && isTarget14
                        ? ` · 정비가능구역${isNew202511 ? ' NEW' : ''}`
                        : ''
                    }${layerState.layer3 && linkedG3Core ? ` · G3 광역도심 ${linkedG3Core.name}` : ''}${
                      isTriple ? ' · 3중 호재 중첩' : ''
                    }`}
                    aria-pressed={isSelected}
                    onMouseEnter={() => setHoveredHubId(hub.id)}
                    onMouseLeave={() => setHoveredHubId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectHub(hub.id);
                    }}
                    onKeyDown={(e) =>
                      handleSvgKeyDown(e, () => onSelectHub(hub.id))
                    }
                    className="cursor-pointer focus:outline-none"
                  >
                    {/* Invisible generous click hit target */}
                    <circle cx="0" cy="0" r={Math.max(baseRadius + 8, 15)} fill="transparent" />

                    {/* Triple-Overlap Outer Concentric Halo (when L1+L2+L3 all ON or filter ON) */}
                    {isTriple && (
                      <g data-testid={`triple-ring-${hub.id}`} pointerEvents="none">
                        <circle
                          cx="0"
                          cy="0"
                          r={baseRadius + 10.5}
                          fill="#F59E0B"
                          fillOpacity="0.14"
                          stroke="#D97706"
                          strokeWidth="2.4"
                        />
                        <circle
                          cx="0"
                          cy="0"
                          r={baseRadius + 14}
                          fill="none"
                          stroke="#0F172A"
                          strokeWidth="1.2"
                          strokeDasharray="3 3"
                          strokeOpacity="0.65"
                        />
                      </g>
                    )}

                    {/* Layer 2: Urban Redevelopment Target 14 Ring + 2025.11 NEW Badge */}
                    {layerState.layer2 && isTarget14 && (
                      <g data-testid={`layer2-ring-${hub.id}`} pointerEvents="none">
                        <circle
                          cx="0"
                          cy="0"
                          r={baseRadius + 5.5}
                          fill="#059669"
                          fillOpacity={isNew202511 ? 0.14 : 0.08}
                          stroke="#059669"
                          strokeWidth={isNew202511 ? 2.5 : 1.9}
                          strokeDasharray={isNew202511 ? undefined : '4 2.5'}
                        />
                        {isNew202511 && (
                          <g
                            transform={`translate(0, ${
                              hub.labelOffset.dy > 0 ? -(baseRadius + 21) : baseRadius + 8
                            })`}
                          >
                            <rect
                              x="-17"
                              y="0"
                              width="34"
                              height="14"
                              rx="3.5"
                              fill="#059669"
                              stroke="#FFFFFF"
                              strokeWidth="1.4"
                            />
                            <text
                              x="0"
                              y="7"
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontSize="8"
                              fontWeight="800"
                              letterSpacing="0.04em"
                              fill="#FFFFFF"
                              className="font-mono-num"
                            >
                              NEW
                            </text>
                          </g>
                        )}
                      </g>
                    )}

                    {/* Selection Halo Ring (crisp static Indigo ring) */}
                    {isSelected && (
                      <circle
                        cx="0"
                        cy="0"
                        r={baseRadius + 6}
                        fill="#4F46E5"
                        fillOpacity="0.14"
                        stroke="#4F46E5"
                        strokeWidth="2.4"
                      />
                    )}

                    {/* Hover Ring */}
                    {!isSelected && isHovered && (
                      <circle
                        cx="0"
                        cy="0"
                        r={baseRadius + 4.5}
                        fill="#0F172A"
                        fillOpacity="0.08"
                        stroke="#0F172A"
                        strokeWidth="1.5"
                      />
                    )}

                    {/* Tier-Specific Marker Symbol */}
                    {hub.tier === 'dosim' && (
                      <>
                        <circle
                          cx="0"
                          cy="0"
                          r={baseRadius + 2.5}
                          fill="#FFFFFF"
                          stroke="#4F46E5"
                          strokeWidth="2"
                        />
                        <circle cx="0" cy="0" r={baseRadius - 0.5} fill="#0F172A" />
                        <circle cx="0" cy="0" r="3.4" fill="#FFFFFF" />
                      </>
                    )}

                    {hub.tier === 'gwangyeok' && (
                      <>
                        <circle
                          cx="0"
                          cy="0"
                          r={baseRadius + 1.5}
                          fill="#FFFFFF"
                          stroke="#4F46E5"
                          strokeWidth="1.5"
                        />
                        <circle cx="0" cy="0" r={baseRadius - 0.5} fill="#4F46E5" />
                        <circle cx="0" cy="0" r="2.8" fill="#FFFFFF" />
                      </>
                    )}

                    {hub.tier === 'jiyeok' && (
                      <>
                        <circle
                          cx="0"
                          cy="0"
                          r={baseRadius}
                          fill="#FFFFFF"
                          stroke={isSelected ? '#4F46E5' : '#334155'}
                          strokeWidth="2"
                        />
                        <circle
                          cx="0"
                          cy="0"
                          r="2"
                          fill={isSelected ? '#4F46E5' : '#475569'}
                        />
                      </>
                    )}

                    {/* Layer 3: G3 Metro Core Amber Star Emblem on Linked Hubs (상암·수색, 창동·상계; 가산·구로는 전용 ★ 배지로 표기) */}
                    {layerState.layer3 &&
                      linkedG3Core &&
                      linkedG3Core.id !== 'gasan-guro' &&
                      visibleG3CoreIds.has(linkedG3Core.id) && (
                        <g
                          data-testid={`layer3-star-${linkedG3Core.id}`}
                          transform={
                            hub.id === 'changdong-sanggye'
                              ? 'translate(19, -9)'
                              : 'translate(13, -10)'
                          }
                          pointerEvents="none"
                        >
                          <path
                            d={STAR_PATH_SM}
                            fill="#D97706"
                            stroke="#FFFFFF"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                          <circle cx="0" cy="0" r="1.5" fill="#FEF3C7" />
                        </g>
                      )}

                    {/* High-Contrast Haloed Korean Hub Label */}
                    <text
                      x={hub.labelOffset.dx}
                      y={
                        hub.id === 'changdong-sanggye' && (layerState.layer3 || isTriple)
                          ? hub.labelOffset.dy - 8
                          : hub.labelOffset.dy
                      }
                      textAnchor={hub.labelOffset.anchor}
                      fontSize={
                        hub.tier === 'dosim'
                          ? '12.5'
                          : hub.tier === 'gwangyeok'
                            ? '11.5'
                            : '10.5'
                      }
                      fontWeight={
                        hub.tier === 'dosim' || isSelected || isTriple
                          ? '800'
                          : hub.tier === 'gwangyeok'
                            ? '700'
                            : '600'
                      }
                      fill={
                        isSelected
                          ? '#312E81'
                          : isTriple
                            ? '#92400E'
                            : hub.tier === 'dosim'
                              ? '#0F172A'
                              : hub.tier === 'gwangyeok'
                                ? '#1E293B'
                                : '#334155'
                      }
                      style={{
                        paintOrder: 'stroke',
                        stroke: '#FFFFFF',
                        strokeWidth: 4,
                        strokeLinejoin: 'round',
                      }}
                    >
                      {hub.name}
                    </text>

                    {/* Unified ★ G3 가산·구로 tag above concentric halo when Layer 3 is ON */}
                    {layerState.layer3 && hub.id === 'gasan-daerim' && (
                      <g
                        data-testid="layer3-star-gasan-guro"
                        transform="translate(0, -35)"
                        pointerEvents="none"
                      >
                        <rect
                          x="-38"
                          y="0"
                          width="76"
                          height="14.5"
                          rx="3.5"
                          fill="#D97706"
                          stroke="#FFFFFF"
                          strokeWidth="1.2"
                        />
                        <text
                          x="0"
                          y="7.3"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="8"
                          fontWeight="800"
                          fill="#FFFFFF"
                        >
                          ★ G3 가산·구로
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Layer 3 Dedicated Overlays: Standalone G3 Metro Core (고덕·강일) + Budget Badges */}
          {layerState.layer3 && (
            <g data-testid="layer3-overlays">
              {/* Top-left G3 Seoul Plan Macro Budget Callout */}
              <g transform="translate(50, 34)" pointerEvents="none">
                <rect
                  x="0"
                  y="0"
                  width="178"
                  height="38"
                  rx="6"
                  fill="#FFFBEB"
                  fillOpacity="0.96"
                  stroke="#D97706"
                  strokeWidth="1.3"
                />
                <text
                  x="10"
                  y="14"
                  fontSize="9"
                  fontWeight="800"
                  fill="#B45309"
                  letterSpacing="0.03em"
                >
                  2026.9 G3 서울플랜
                </text>
                <text
                  x="10"
                  y="29"
                  fontSize="11.5"
                  fontWeight="800"
                  fill="#0F172A"
                  className="font-mono-num"
                >
                  총 86조 1천억 · 4대 광역도심
                </text>
              </g>

              {/* Focus Investment Budget Badges (강북 2.0 16조 / 서남권 2.0 7.3조) */}
              {LAYER3_BUDGET_BADGES.map((badge) => {
                const isBadgeDimmed =
                  selectedRegionId !== 'all' &&
                  !badge.regionIds.includes(selectedRegionId);

                return (
                  <g
                    key={badge.id}
                    data-testid={`layer3-badge-${badge.id}`}
                    transform={`translate(${badge.x}, ${badge.y})`}
                    opacity={isBadgeDimmed ? 0.28 : 0.96}
                    role="button"
                    tabIndex={0}
                    aria-label={`${badge.title} ${badge.amountLabel} — 클릭하여 권역 보기`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectRegion(badge.primaryRegionId);
                    }}
                    onKeyDown={(e) =>
                      handleSvgKeyDown(e, () => onSelectRegion(badge.primaryRegionId))
                    }
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x="-54"
                      y="-19"
                      width="108"
                      height="36"
                      rx="6"
                      fill="#FFFFFF"
                      fillOpacity="0.95"
                      stroke="#D97706"
                      strokeWidth="1.6"
                    />
                    <rect
                      x="-54"
                      y="-19"
                      width="108"
                      height="14"
                      rx="5"
                      fill="#D97706"
                    />
                    <rect x="-54" y="-9" width="108" height="4" fill="#D97706" />
                    <text
                      x="0"
                      y="-11.5"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="8.5"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      {badge.title}
                    </text>
                    <text
                      x="0"
                      y="6.5"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="12"
                      fontWeight="800"
                      fill="#92400E"
                      className="font-mono-num"
                    >
                      {badge.amountLabel}
                    </text>
                  </g>
                );
              })}

              {/* Standalone G3 Metro Core Node: 고덕·강일 (동남권) */}
              {G3_METRO_CORES.filter((c) => c.isStandaloneNode).map((core) => {
                const isCoreVisible = visibleG3CoreIds.has(core.id);
                const isSelected = selectedHubId === core.id;
                const isHovered = hoveredHubId === core.id;
                const isTriple = isTripleOverlapHighlighted && tripleOverlapSet.has(core.id);

                return (
                  <g
                    key={core.id}
                    data-testid={`layer3-star-${core.id}`}
                    transform={`translate(${core.x}, ${core.y})`}
                    opacity={isCoreVisible ? 1 : 0.16}
                    role="button"
                    tabIndex={isCoreVisible ? 0 : -1}
                    aria-label={`G3 4대 광역도심 선택: ${core.name} (동남권 신규 광역도심)`}
                    aria-pressed={isSelected}
                    onMouseEnter={() => setHoveredHubId(core.id)}
                    onMouseLeave={() => setHoveredHubId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectHub(core.id);
                    }}
                    onKeyDown={(e) =>
                      handleSvgKeyDown(e, () => onSelectHub(core.id))
                    }
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle cx="0" cy="0" r="18" fill="transparent" />

                    {/* Triple-Overlap Ring */}
                    {isTriple && (
                      <circle
                        cx="0"
                        cy="0"
                        r="16.5"
                        fill="#F59E0B"
                        fillOpacity="0.16"
                        stroke="#D97706"
                        strokeWidth="2.2"
                        strokeDasharray="3.5 2.5"
                      />
                    )}

                    {/* Selection / Hover Ring */}
                    {(isSelected || isHovered) && (
                      <circle
                        cx="0"
                        cy="0"
                        r="14"
                        fill="#D97706"
                        fillOpacity="0.18"
                        stroke={isSelected ? '#0F172A' : '#D97706'}
                        strokeWidth={isSelected ? 2.2 : 1.5}
                      />
                    )}

                    {/* Dedicated Amber Star Marker */}
                    <path
                      d={STAR_PATH_MD}
                      fill="#D97706"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <circle cx="0" cy="0" r="2.2" fill="#FEF3C7" />

                    {/* G3 광역도심 Badge above star */}
                    <g transform="translate(0, -24)" pointerEvents="none">
                      <rect
                        x="-28"
                        y="0"
                        width="56"
                        height="13.5"
                        rx="3.5"
                        fill="#B45309"
                        stroke="#FFFFFF"
                        strokeWidth="1.2"
                      />
                      <text
                        x="0"
                        y="6.8"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="7.8"
                        fontWeight="800"
                        fill="#FFFFFF"
                      >
                        G3 광역도심
                      </text>
                    </g>

                    {/* Haloed Label below star */}
                    <text
                      x={core.labelOffset.dx}
                      y={core.labelOffset.dy}
                      textAnchor={core.labelOffset.anchor}
                      fontSize="11.5"
                      fontWeight="800"
                      fill="#92400E"
                      style={{
                        paintOrder: 'stroke',
                        stroke: '#FFFFFF',
                        strokeWidth: 4,
                        strokeLinejoin: 'round',
                      }}
                    >
                      {core.name}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Bottom Cartographic Footer & Hover Inspector */}
      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-[11px] text-slate-600">
        <div className="sm:truncate leading-snug">
          {hoveredG3Core ? (
            <span>
              <strong className="text-amber-900">★ {hoveredG3Core.name}</strong> · G3 4대 광역도심 ·{' '}
              {hoveredG3Core.roleSummary}
            </span>
          ) : hoveredHub ? (
            <span>
              <strong className="text-slate-900">{hoveredHub.name}</strong> ·{' '}
              {hoveredHub.tierLabel} · {hoveredHub.roleTitle}
              {layerState.layer2 && URBAN_REDEVELOPMENT_BY_HUB[hoveredHub.id]?.isTarget14 && (
                <span className="text-emerald-700 font-semibold">
                  {' '}
                  · 정비가능구역
                  {URBAN_REDEVELOPMENT_BY_HUB[hoveredHub.id]?.isNew202511 ? ' (2025.11 NEW)' : ''}
                </span>
              )}
              {layerState.layer3 && hoveredHub.layer3?.isG3MetroCore && (
                <span className="text-amber-700 font-semibold">
                  {' '}
                  · ★ G3 광역도심 ({hoveredHub.layer3.g3MetroCoreName})
                </span>
              )}
            </span>
          ) : hoveredRegion ? (
            <span>
              <strong className="text-slate-900">{hoveredRegion.name}</strong> (
              {hoveredRegion.districts.join(', ')}) — 클릭하여 권역 리포트 보기
            </span>
          ) : (
            <span>
              권역·중심지·★ G3 광역도심 클릭 시 우측 종합 스코어카드와 3개 레이어 리포트가 연동됩니다.
            </span>
          )}
        </div>
        <span className="text-slate-400 sm:whitespace-nowrap sm:shrink-0 leading-snug font-mono-num">
          출처: 2040 기본계획 · 2030 정비기본계획(2026.2) · G3 서울플랜·대개조 2.0(2026)
        </span>
      </div>
        </>
      )}
    </section>
  );
}

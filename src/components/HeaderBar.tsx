import { Camera, Layers, Map as MapIcon, Scale } from 'lucide-react';
import type { AppWorkspaceTab, LayerState } from '../types/planning';

interface HeaderBarProps {
  layerState: LayerState;
  onToggleLayer: (layer: keyof LayerState) => void;
  activeWorkspaceTab: AppWorkspaceTab;
  onChangeWorkspaceTab: (tab: AppWorkspaceTab) => void;
  onOpenSnapshot: () => void;
}

export function HeaderBar({
  layerState,
  onToggleLayer,
  activeWorkspaceTab,
  onChangeWorkspaceTab,
  onOpenSnapshot,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 print:hidden">
      {/* Row 1: Brand | Primary Workspace Navigation | Blog Snapshot CTA */}
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
        {/* Zone 1: Brand / Report Masthead */}
        <button
          type="button"
          onClick={() => onChangeWorkspaceTab('map')}
          className="flex items-center gap-3 min-w-0 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 rounded-lg"
        >
          <div className="w-9 h-9 rounded-lg bg-[#0F172A] group-hover:bg-indigo-900 text-white flex items-center justify-center shrink-0 transition-colors">
            <Layers className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <h1 className="text-base sm:text-[17px] font-bold tracking-tight text-slate-900 leading-tight whitespace-nowrap">
                서울 도시계획 3층 레이어 투자 맵
              </h1>
              <span className="hidden xl:inline text-[11px] font-mono-num font-semibold text-amber-700 tracking-wide whitespace-nowrap">
                2040 · 2030 · 2026
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">
              2040 기본계획 + 2030 정비사업 룰 + 2026 G3 서울플랜·대개조 2.0
            </p>
          </div>
        </button>

        {/* Zone 2: Primary Workspace Tabs */}
        <nav
          aria-label="주요 워크스페이스 탐색"
          className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200/80 shrink-0"
        >
          <button
            type="button"
            aria-current={activeWorkspaceTab === 'map' ? 'page' : undefined}
            onClick={() => onChangeWorkspaceTab('map')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeWorkspaceTab === 'map'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
            <span>지도 분석</span>
          </button>

          <button
            type="button"
            aria-current={activeWorkspaceTab === 'compare' ? 'page' : undefined}
            onClick={() => onChangeWorkspaceTab('compare')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeWorkspaceTab === 'compare'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            <span>거점 1:1 비교</span>
          </button>
        </nav>

        {/* Zone 3: Blog Snapshot Studio CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSnapshot}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-indigo-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Camera className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            <span>블로그 캡처 모드</span>
          </button>
        </div>
      </div>

      {/* Row 2: Slim Attached 3-Layer Toggle Strip (Map Workspace Only) */}
      {activeWorkspaceTab === 'map' && (
        <div className="bg-slate-50/95 border-t border-slate-200/80">
          <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
              지도 레이어 중첩 컨트롤 · 5대 권역 · 22개 중심지 + 4대 광역도심
            </div>

            <div
              role="group"
              aria-label="도시계획 3층 레이어 토글 컨트롤러"
              className="flex flex-wrap items-center gap-1.5 sm:gap-2"
            >
              {/* Layer 1: Indigo */}
              <button
                type="button"
                aria-pressed={layerState.layer1}
                onClick={() => onToggleLayer('layer1')}
                className={`group flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-md border text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  layerState.layer1
                    ? 'bg-indigo-50/90 border-indigo-600 text-indigo-950'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    layerState.layer1 ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                  aria-hidden="true"
                />
                <span>Layer 1: 2040 공간구조·혁신축</span>
                <span
                  className={`font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    layerState.layer1
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {layerState.layer1 ? 'ON' : 'OFF'}
                </span>
              </button>

              {/* Layer 2: Emerald */}
              <button
                type="button"
                aria-pressed={layerState.layer2}
                onClick={() => onToggleLayer('layer2')}
                className={`group flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-md border text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  layerState.layer2
                    ? 'bg-emerald-50/90 border-emerald-600 text-emerald-950'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    layerState.layer2 ? 'bg-emerald-600' : 'bg-emerald-300'
                  }`}
                  aria-hidden="true"
                />
                <span>Layer 2: 2030 정비사업 룰</span>
                <span
                  className={`font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    layerState.layer2
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {layerState.layer2 ? 'ON' : 'OFF'}
                </span>
              </button>

              {/* Layer 3: Amber */}
              <button
                type="button"
                aria-pressed={layerState.layer3}
                onClick={() => onToggleLayer('layer3')}
                className={`group flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-md border text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${
                  layerState.layer3
                    ? 'bg-amber-50/90 border-amber-600 text-amber-950'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-amber-300 hover:bg-amber-50/40'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    layerState.layer3 ? 'bg-amber-600' : 'bg-amber-300'
                  }`}
                  aria-hidden="true"
                />
                <span>Layer 3: 2026 G3·대개조 실행전략</span>
                <span
                  className={`font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    layerState.layer3
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {layerState.layer3 ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

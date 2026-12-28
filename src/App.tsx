/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AnalysisPanel } from './components/AnalysisPanel';
import { BlogSnapshotModal } from './components/BlogSnapshotModal';
import { GoalsKpiBar } from './components/GoalsKpiBar';
import { HeaderBar } from './components/HeaderBar';
import { HubComparisonView } from './components/HubComparisonView';
import { SeoulInteractiveMap } from './components/SeoulInteractiveMap';
import { HUB_MAP } from './data/hubs';
import { G3_METRO_CORE_MAP } from './data/layer3';
import type {
  AppWorkspaceTab,
  CorridorId,
  GoalId,
  LayerState,
  PanelLayerTab,
  RegionId,
} from './types/planning';

const WATERMARK_STORAGE_KEY = 'seoul-3layer-watermark';
const DEFAULT_WATERMARK = '서울 도시계획 3-Layer 투자 리포트';

function loadSavedWatermark(): string {
  if (typeof window === 'undefined') return DEFAULT_WATERMARK;
  try {
    const saved = window.localStorage.getItem(WATERMARK_STORAGE_KEY);
    return saved && saved.trim() ? saved : DEFAULT_WATERMARK;
  } catch {
    return DEFAULT_WATERMARK;
  }
}

export default function App() {
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<AppWorkspaceTab>('map');

  const [layerState, setLayerState] = useState<LayerState>({
    layer1: true,
    layer2: false,
    layer3: false,
  });

  const [selectedRegionId, setSelectedRegionId] = useState<RegionId | 'all'>('all');
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [activeCorridorId, setActiveCorridorId] = useState<CorridorId | null>(null);
  const [activeGoalId, setActiveGoalId] = useState<GoalId | null>(null);
  const [tripleOverlapFilterActive, setTripleOverlapFilterActive] = useState(false);

  const [activePanelLayer, setActivePanelLayer] = useState<PanelLayerTab>('layer1');
  const [isMapCollapsed, setIsMapCollapsed] = useState(false);

  const [isSnapshotOpen, setIsSnapshotOpen] = useState(false);
  const [snapshotTarget, setSnapshotTarget] = useState<{
    regionId: RegionId | 'all';
    hubId: string | null;
  }>({ regionId: 'all', hubId: null });
  const [watermarkText, setWatermarkText] = useState<string>(loadSavedWatermark);

  const handleChangeWatermark = (next: string) => {
    setWatermarkText(next);
    try {
      window.localStorage.setItem(WATERMARK_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  };

  const handleOpenSnapshot = (
    targetRegionId?: RegionId | 'all',
    targetHubId?: string | null,
  ) => {
    setSnapshotTarget({
      regionId: targetRegionId ?? selectedRegionId,
      hubId: targetHubId !== undefined ? targetHubId : selectedHubId,
    });
    setIsSnapshotOpen(true);
  };

  const handleToggleLayer = (layer: keyof LayerState) => {
    const nextValue = !layerState[layer];
    const nextState = { ...layerState, [layer]: nextValue };
    setLayerState(nextState);

    if (!nextValue) {
      setTripleOverlapFilterActive(false);
    }

    if (nextValue) {
      setActivePanelLayer(layer);
    } else if (activePanelLayer === layer) {
      if (nextState.layer3) setActivePanelLayer('layer3');
      else if (nextState.layer2) setActivePanelLayer('layer2');
      else setActivePanelLayer('layer1');
    }
  };

  const handleToggleTripleOverlapFilter = () => {
    if (!tripleOverlapFilterActive) {
      setLayerState({ layer1: true, layer2: true, layer3: true });
      setTripleOverlapFilterActive(true);
      setActiveCorridorId(null);
      setActivePanelLayer('layer3');
    } else {
      setTripleOverlapFilterActive(false);
    }
  };

  const handleSelectRegion = (regionId: RegionId | 'all') => {
    setSelectedRegionId(regionId);
    setSelectedHubId(null);
    if (regionId === 'all') {
      setActiveCorridorId(null);
    }
  };

  const handleSelectHub = (hubId: string) => {
    const standaloneCore = G3_METRO_CORE_MAP[hubId];
    if (standaloneCore?.isStandaloneNode) {
      setSelectedHubId(hubId);
      setSelectedRegionId(standaloneCore.regionId);
      setLayerState((prev) => ({ ...prev, layer3: true }));
      setActivePanelLayer('layer3');
      return;
    }

    const hub = HUB_MAP[hubId];
    if (!hub) return;
    setSelectedHubId(hubId);
    setSelectedRegionId(hub.regionId);
  };

  const handleResetView = () => {
    setSelectedRegionId('all');
    setSelectedHubId(null);
    setActiveCorridorId(null);
    setTripleOverlapFilterActive(false);
  };

  const handleJumpToHubFromCompare = (hubId: string) => {
    setActiveWorkspaceTab('map');
    handleSelectHub(hubId);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <HeaderBar
        layerState={layerState}
        onToggleLayer={handleToggleLayer}
        activeWorkspaceTab={activeWorkspaceTab}
        onChangeWorkspaceTab={setActiveWorkspaceTab}
        onOpenSnapshot={() => handleOpenSnapshot()}
      />

      {activeWorkspaceTab === 'map' && (
        <GoalsKpiBar
          activeGoalId={activeGoalId}
          onOpenGoal={setActiveGoalId}
          onCloseGoal={() => setActiveGoalId(null)}
          onSelectRegionFromGoal={handleSelectRegion}
        />
      )}

      <main className="flex-1 w-full max-w-[1480px] mx-auto px-4 sm:px-6 py-4 sm:py-5">
        {activeWorkspaceTab === 'map' && (
          <div
            className={
              isMapCollapsed
                ? 'flex flex-col gap-4'
                : 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
            }
          >
            {/* Left (~60%) or Compact Top Dock when collapsed: Interactive Seoul Map */}
            <div className={isMapCollapsed ? 'w-full' : 'lg:col-span-7'}>
              <SeoulInteractiveMap
                layerState={layerState}
                selectedRegionId={selectedRegionId}
                selectedHubId={selectedHubId}
                activeCorridorId={activeCorridorId}
                tripleOverlapFilterActive={tripleOverlapFilterActive}
                isCollapsed={isMapCollapsed}
                onToggleCollapse={() => setIsMapCollapsed((prev) => !prev)}
                onToggleTripleOverlapFilter={handleToggleTripleOverlapFilter}
                onSelectRegion={handleSelectRegion}
                onSelectHub={handleSelectHub}
                onSelectCorridor={setActiveCorridorId}
                onResetView={handleResetView}
                onEnableLayer1={() =>
                  setLayerState((prev) => ({ ...prev, layer1: true }))
                }
              />
            </div>

            {/* Right (~40%) or Full-Width Reader when map is collapsed: Analysis Panel */}
            <div
              className={
                isMapCollapsed
                  ? 'w-full'
                  : 'lg:col-span-5 lg:sticky lg:top-[122px]'
              }
            >
              <AnalysisPanel
                selectedRegionId={selectedRegionId}
                selectedHubId={selectedHubId}
                activeCorridorId={activeCorridorId}
                layer2Active={layerState.layer2}
                layer3Active={layerState.layer3}
                activePanelLayer={activePanelLayer}
                isExpandedMode={isMapCollapsed}
                onEnableLayer2={() => {
                  setLayerState((prev) => ({ ...prev, layer2: true }));
                  setActivePanelLayer('layer2');
                }}
                onEnableLayer3={() => {
                  setLayerState((prev) => ({ ...prev, layer3: true }));
                  setActivePanelLayer('layer3');
                }}
                onActivateTripleOverlap={() => {
                  setLayerState({ layer1: true, layer2: true, layer3: true });
                  setTripleOverlapFilterActive(true);
                  setActiveCorridorId(null);
                }}
                onChangePanelLayer={setActivePanelLayer}
                onSelectRegion={handleSelectRegion}
                onSelectHub={handleSelectHub}
                onSelectCorridor={setActiveCorridorId}
                onOpenSnapshot={() => handleOpenSnapshot()}
              />
            </div>
          </div>
        )}

        {activeWorkspaceTab === 'compare' && (
          <HubComparisonView
            watermarkText={watermarkText}
            onChangeWatermark={handleChangeWatermark}
            onJumpToHubOnMap={handleJumpToHubFromCompare}
          />
        )}
      </main>

      <BlogSnapshotModal
        isOpen={isSnapshotOpen}
        onClose={() => setIsSnapshotOpen(false)}
        initialRegionId={snapshotTarget.regionId}
        initialHubId={snapshotTarget.hubId}
        watermarkText={watermarkText}
        onChangeWatermark={handleChangeWatermark}
      />
    </div>
  );
}

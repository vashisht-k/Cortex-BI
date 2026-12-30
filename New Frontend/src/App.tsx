import React, { useState, useCallback } from 'react';
import { HeaderNav } from './components/HeaderNav';
import { Sidebar } from './components/Sidebar';
import { OverviewPulse } from './components/OverviewPulse';
import { InvestigationWorkspace } from './components/InvestigationWorkspace';
import { DataSources } from './components/DataSources';
import { DataExplorer } from './components/DataExplorer';
import { VisualizationStudio } from './components/VisualizationStudio';
import { ExecutiveReport } from './components/ExecutiveReport';
import { RightContextPanel } from './components/RightContextPanel';
import { CodeDrawer } from './components/CodeDrawer';
import { EvidenceDrawer } from './components/EvidenceDrawer';
import { CommandPalette } from './components/CommandPalette';
import { useDataset } from './hooks/useDataset';
import type { Dataset, KPI, Hypothesis, AgentExecutionStep, DatasetColumn } from './types';

export default function App() {
  // Live data from backend
  const {
    loading,
    error,
    activeDataset,
    datasets,
    kpis,
    healthIndicators,
    auditTrail,
    lastQueryResponse,
    refreshData,
    selectActiveDataset,
    switchSample,
    uploadNewFile,
    runCleaning,
    runQuery,
    setActiveDataset,
    setDatasets,
  } = useDataset();

  // Navigation & View States
  const [currentTab, setCurrentTab] = useState<'overview' | 'investigations' | 'data' | 'explore' | 'visualize' | 'reports'>('overview');

  // Layout Sidebars
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isRightPanelCollapsed, setIsRightPanelCollapsed] = useState(false);

  // Modals & Drawers
  const [isCodeDrawerOpen, setIsCodeDrawerOpen] = useState(false);
  const [isEvidenceDrawerOpen, setIsEvidenceDrawerOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [activeCohort, setActiveCohort] = useState<string>('All Orders');

  // Live investigation state from backend
  const [agentSteps, setAgentSteps] = useState<AgentExecutionStep[]>([]);
  const [hypotheses, setHypotheses] = useState<Hypothesis[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [selectedAgentStep, setSelectedAgentStep] = useState<AgentExecutionStep | undefined>();
  const [selectedHypothesis, setSelectedHypothesis] = useState<Hypothesis | undefined>();

  // Handle keyboard shortcut for Command Palette (Cmd+K / Ctrl+K)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handlers for interactive workflows
  const handleInvestigateKPI = useCallback((kpi: KPI) => {
    setCurrentTab('investigations');
  }, []);

  const handleInvestigatePrompt = useCallback(async (prompt: string) => {
    setCurrentTab('investigations');
    try {
      const result = await runQuery(prompt);
      // Convert backend response to component-expected formats
      if (result) {
        setAgentSteps((result as any).steps || []);
        setHypotheses((result as any).hypotheses || []);
        setRecommendations((result as any).recommendations || []);
      }
    } catch (e) {
      console.error('Investigation failed:', e);
    }
  }, [runQuery]);

  const handleOpenCodeDrawer = useCallback((step?: AgentExecutionStep) => {
    setSelectedAgentStep(step);
    setIsCodeDrawerOpen(true);
  }, []);

  const handleOpenEvidenceDrawer = useCallback((hyp?: Hypothesis) => {
    setSelectedHypothesis(hyp);
    setIsEvidenceDrawerOpen(true);
  }, []);

  const handleCommandPaletteAction = useCallback((action: string) => {
    switch (action) {
      case 'investigate_profit':
        setCurrentTab('investigations');
        break;
      case 'elasticity':
        setCurrentTab('visualize');
        break;
      case 'audit_hygiene':
        setCurrentTab('data');
        break;
      case 'export_report':
        setCurrentTab('reports');
        break;
      case 'cohort_margin':
        setActiveCohort('High-Margin Orders');
        break;
      case 'profile_col':
        setCurrentTab('explore');
        break;
      default:
        break;
    }
  }, []);

  // Show loading state
  if (loading && !activeDataset) {
    return (
      <div className="flex items-center justify-center h-screen w-screen bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-lg mx-auto animate-pulse">
            Δ
          </div>
          <p className="text-sm text-slate-600">Connecting to analytical engine...</p>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    );
  }

  // Fallback dataset if none loaded yet
  const safeDataset: Dataset = activeDataset || {
    id: 'ds-empty',
    name: 'No dataset loaded',
    source: 'N/A',
    sourceType: 'CSV Upload',
    rowCount: 0,
    columnCount: 0,
    freshness: 'N/A',
    lastSync: '',
    healthScore: 0,
    status: 'degraded',
    columns: [],
    sampleRows: [],
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 select-none">
      {/* Persistent Global Application Top Bar */}
      <HeaderNav
        currentTab={currentTab}
        setCurrentTab={(tab) => setCurrentTab(tab as any)}
        activeDataset={safeDataset}
        datasets={datasets}
        onSelectDataset={selectActiveDataset}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        isRightPanelCollapsed={isRightPanelCollapsed}
        setIsRightPanelCollapsed={setIsRightPanelCollapsed}
        activeCohort={activeCohort}
        setActiveCohort={setActiveCohort}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenEvidence={() => handleOpenEvidenceDrawer()}
        onTriggerInvestigation={(q) => handleInvestigatePrompt(q)}
      />

      {/* Main Analytical Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={(tab) => setCurrentTab(tab as any)}
          datasets={datasets}
          activeDataset={safeDataset}
          setActiveDataset={setActiveDataset as any}
          onSelectDataset={selectActiveDataset}
          isCollapsed={isSidebarCollapsed}
          onNewInvestigation={() => setCurrentTab('investigations')}
        />

        {/* Central Analytical Canvas */}
        <main className="flex-1 flex flex-col overflow-hidden relative bg-slate-50">
          {currentTab === 'overview' && (
            <OverviewPulse
              kpis={kpis}
              healthIndicators={healthIndicators}
              activeDataset={safeDataset}
              activeCohort={activeCohort}
              onInvestigateKPI={handleInvestigateKPI}
              onInvestigatePrompt={handleInvestigatePrompt}
            />
          )}

          {currentTab === 'investigations' && (
            <InvestigationWorkspace
              activeDataset={safeDataset}
              hypotheses={hypotheses}
              agentSteps={agentSteps}
              recommendations={recommendations}
              onOpenCodeDrawer={handleOpenCodeDrawer}
              onOpenEvidenceDrawer={handleOpenEvidenceDrawer}
              onExportReport={() => setCurrentTab('reports')}
              lastQueryResponse={lastQueryResponse}
              onRunQuery={runQuery}
            />
          )}

          {currentTab === 'data' && (
            <DataSources
              datasets={datasets}
              activeDataset={safeDataset}
              setActiveDataset={setActiveDataset as any}
              onSelectDataset={selectActiveDataset}
              auditTrail={auditTrail}
              onTriggerInvestigation={handleInvestigatePrompt}
              onUploadFile={uploadNewFile}
              onSwitchSample={switchSample}
              onRunCleaning={runCleaning}
            />
          )}

          {currentTab === 'explore' && (
            <DataExplorer
              activeDataset={safeDataset}
              activeCohort={activeCohort}
              onInvestigateColumn={(col: DatasetColumn) => {
                setCurrentTab('investigations');
              }}
            />
          )}

          {currentTab === 'visualize' && (
            <VisualizationStudio
              activeDataset={safeDataset}
              activeCohort={activeCohort}
              onOpenCodeDrawer={() => handleOpenCodeDrawer()}
              onExplainChart={(name) => {
                setIsRightPanelCollapsed(false);
              }}
              onRunQuery={runQuery}
              lastQueryResponse={lastQueryResponse}
            />
          )}

          {currentTab === 'reports' && (
            <ExecutiveReport
              activeDataset={safeDataset}
              kpis={kpis}
              recommendations={recommendations}
              onOpenEvidence={() => handleOpenEvidenceDrawer()}
            />
          )}
        </main>

        {/* Right Context Panel */}
        <RightContextPanel
          isCollapsed={isRightPanelCollapsed}
          onToggleCollapse={() => setIsRightPanelCollapsed(!isRightPanelCollapsed)}
          agentSteps={agentSteps}
          activeHypothesis={selectedHypothesis}
          onOpenCodeDrawer={handleOpenCodeDrawer}
          onOpenEvidenceDrawer={() => handleOpenEvidenceDrawer()}
          onRunAnalystPrompt={async (prompt) => {
            await runQuery(prompt);
          }}
          lastQueryResponse={lastQueryResponse}
        />
      </div>

      {/* Slide-out Code & Execution Sandbox Drawer */}
      <CodeDrawer
        isOpen={isCodeDrawerOpen}
        onClose={() => setIsCodeDrawerOpen(false)}
        step={selectedAgentStep}
        lastQueryResponse={lastQueryResponse}
      />

      {/* Slide-out Grounding & Evidence Proof Drawer */}
      <EvidenceDrawer
        isOpen={isEvidenceDrawerOpen}
        onClose={() => setIsEvidenceDrawerOpen(false)}
        hypothesis={selectedHypothesis}
        onOpenCode={() => {
          setIsEvidenceDrawerOpen(false);
          setIsCodeDrawerOpen(true);
        }}
        lastQueryResponse={lastQueryResponse}
        activeDataset={safeDataset}
      />

      {/* Global Command Palette (⌘K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectAction={handleCommandPaletteAction}
      />
    </div>
  );
}

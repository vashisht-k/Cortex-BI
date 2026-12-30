import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ConnectorsModal from './components/ConnectorsModal';
import AgentTimeline from './components/AgentTimeline';
import DataPreviewTab from './components/DataPreviewTab';
import DataCleaningTab from './components/DataCleaningTab';
import AnalyticsTab from './components/AnalyticsTab';
import VisualizationsTab from './components/VisualizationsTab';
import QueryChatTab from './components/QueryChatTab';
import ExecutiveReportTab from './components/ExecutiveReportTab';
import TermTwoRoadmapTab from './components/TermTwoRoadmapTab';
import { fetchCurrentData, runFullPipeline } from './api';

export default function App() {
  const [currentData, setCurrentData] = useState(null);
  const [pipelineResult, setPipelineResult] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isConnectorsOpen, setIsConnectorsOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const loadData = async (autoRunPipeline = false) => {
    try {
      const data = await fetchCurrentData();
      setCurrentData(data);
      if (autoRunPipeline) {
        handleRunPipeline();
      }
    } catch (err) {
      console.warn("Could not fetch current data:", err);
    }
  };

  const handleRunPipeline = async (query = "") => {
    setIsRunning(true);
    setErrorMessage(null);
    try {
      const res = await runFullPipeline(query);
      setPipelineResult(res);
      // Refresh current dataset in case cleaning modified it
      await loadData(false);
    } catch (err) {
      setErrorMessage(err.message || "Pipeline execution failed.");
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    // Initial load and run pipeline automatically for demo
    loadData(true);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navigation */}
      <Navbar
        currentData={currentData}
        onOpenConnectors={() => setIsConnectorsOpen(true)}
        onRunPipeline={() => handleRunPipeline()}
        isRunning={isRunning}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Dashboard Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center justify-between">
            <span>⚠️ {errorMessage}</span>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-slate-400 hover:text-white text-xs underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Tab Views */}
        {activeTab === 'overview' && (
          <DataPreviewTab currentData={currentData} />
        )}

        {activeTab === 'timeline' && (
          <AgentTimeline pipelineResult={pipelineResult} isRunning={isRunning} />
        )}

        {activeTab === 'cleaning' && (
          <DataCleaningTab
            cleaningData={pipelineResult?.cleaning}
            onCleanCompleted={(cleanRes) => {
              setPipelineResult(prev => ({ ...prev, cleaning: cleanRes }));
              loadData(false);
            }}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab analysisData={pipelineResult?.analysis} />
        )}

        {activeTab === 'visualizations' && (
          <VisualizationsTab visualizationData={pipelineResult?.visualization} />
        )}

        {activeTab === 'chat' && (
          <QueryChatTab onRunQuery={(q) => handleRunPipeline(q)} />
        )}

        {activeTab === 'report' && (
          <ExecutiveReportTab
            reportData={pipelineResult?.report}
            cleaningData={pipelineResult?.cleaning}
          />
        )}

        {activeTab === 'roadmap' && (
          <TermTwoRoadmapTab />
        )}
      </main>

      {/* SMB Data Connectors Modal */}
      <ConnectorsModal
        isOpen={isConnectorsOpen}
        onClose={() => setIsConnectorsOpen(false)}
        onDatasetLoaded={() => {
          loadData(true);
        }}
      />

      {/* Minimal Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <p>B.E. Major Project: Multi Agent Data Analysis • University of Mumbai (2026-27)</p>
      </footer>
    </div>
  );
}

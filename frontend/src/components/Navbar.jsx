import React from 'react';
import { Database, Play, Sparkles, RefreshCw, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

export default function Navbar({
  currentData,
  onOpenConnectors,
  onRunPipeline,
  isRunning,
  pipelineStatus,
  activeTab,
  setActiveTab
}) {
  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Project Identity */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Sparkles className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg text-white tracking-tight">Multi-Agent Data Analyst</h1>
                <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
                  Prototype (Term-I)
                </span>
              </div>
              <p className="text-xs text-slate-400">Autonomous Collaborative AI Data Intelligence</p>
            </div>
          </div>

          {/* Active Dataset & Actions */}
          <div className="flex items-center gap-3">
            {/* Dataset Pill */}
            <button
              onClick={onOpenConnectors}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-300 transition-all hover:border-teal-500/40"
              title="Change or connect new dataset"
            >
              <Database className="w-3.5 h-3.5 text-teal-400" />
              <span className="font-medium max-w-[140px] truncate">
                {currentData?.dataset_name || "No dataset"}
              </span>
              {currentData?.total_rows && (
                <span className="text-[11px] text-slate-400 bg-slate-900/80 px-1.5 py-0.5 rounded border border-slate-700">
                  {currentData.total_rows} rows
                </span>
              )}
            </button>

            {/* Run Full Pipeline Button */}
            <button
              onClick={() => onRunPipeline()}
              disabled={isRunning}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold shadow-md transition-all ${
                isRunning
                  ? "bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700"
                  : "bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 shadow-teal-500/20 hover:shadow-teal-500/30"
              }`}
            >
              {isRunning ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Agents Orchestrating...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run All Agents
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 overflow-x-auto py-2 border-t border-slate-800/60 no-scrollbar">
          {[
            { id: "overview", label: "Dataset Overview" },
            { id: "timeline", label: "Agent Workflow" },
            { id: "cleaning", label: "Data Quality & Cleaning" },
            { id: "analytics", label: "Exploratory & Stats" },
            { id: "visualizations", label: "Interactive Visuals" },
            { id: "chat", label: "Natural Language Q&A" },
            { id: "report", label: "Executive Report" },
            { id: "roadmap", label: "Predictive ML (Term-II)" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-teal-500/10 text-teal-300 border border-teal-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

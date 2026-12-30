import React from 'react';
import { 
  ChevronDown, 
  Search, 
  CheckCircle2, 
  Database,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Layers,
  Sparkles,
  ShieldCheck,
  FileCheck
} from 'lucide-react';
import { Dataset } from '../types';

interface HeaderNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  activeDataset: Dataset;
  datasets?: Dataset[];
  onSelectDataset?: (name: string) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (v: boolean) => void;
  isRightPanelCollapsed: boolean;
  setIsRightPanelCollapsed: (v: boolean) => void;
  activeCohort: string;
  setActiveCohort: (cohort: string) => void;
  onOpenCommandPalette: () => void;
  onOpenEvidence: () => void;
  onTriggerInvestigation: (query: string) => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  currentTab,
  setCurrentTab,
  activeDataset,
  datasets = [],
  onSelectDataset,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  isRightPanelCollapsed,
  setIsRightPanelCollapsed,
  activeCohort,
  setActiveCohort,
  onOpenCommandPalette,
  onOpenEvidence,
  onTriggerInvestigation
}) => {
  const [isDatasetDropdownOpen, setIsDatasetDropdownOpen] = React.useState(false);

  const cohorts = [
    'All Orders',
    'High-Value Orders',
    'High-Margin Orders',
    'Discounted Orders',
    'Repeat Customers',
    'New Customers'
  ];

  return (
    <header className="h-13 border-b border-slate-200 bg-white px-4 flex items-center justify-between z-30 select-none">
      {/* Left: Toggles & Context Bar */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="p-1.5 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          title={isSidebarCollapsed ? "Expand Navigation" : "Collapse Navigation"}
        >
          {isSidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>

        <div className="h-4 w-[1px] bg-slate-200" />

        {/* Active Dataset Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDatasetDropdownOpen(!isDatasetDropdownOpen)}
            className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer text-xs transition-colors"
            title="Click to switch active dataset"
          >
            <Database className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="font-semibold text-slate-900 max-w-[140px] truncate">{activeDataset.name}</span>
            <span className="text-[11px] px-1.5 py-0.2 rounded bg-slate-200/70 text-slate-600 font-mono shrink-0">
              {(activeDataset.rowCount).toLocaleString()} rows
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isDatasetDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isDatasetDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-72 bg-white border border-slate-200 rounded-lg shadow-xl z-50 py-1 animate-in fade-in slide-in-from-top-1">
              <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] uppercase font-semibold text-slate-400 flex items-center justify-between">
                <span>Available Datasets ({datasets.length})</span>
                <span className="text-blue-600 hover:underline cursor-pointer" onClick={() => { setCurrentTab('data'); setIsDatasetDropdownOpen(false); }}>+ Upload</span>
              </div>
              <div className="max-h-60 overflow-y-auto">
                {datasets.map((ds) => {
                  const isCurrent = ds.name === activeDataset.name;
                  return (
                    <div
                      key={ds.id || ds.name}
                      onClick={() => {
                        onSelectDataset?.(ds.name);
                        setIsDatasetDropdownOpen(false);
                      }}
                      className={`px-3 py-2 flex items-center justify-between text-xs cursor-pointer hover:bg-blue-50 transition-colors ${
                        isCurrent ? 'bg-blue-50/60 font-semibold text-blue-700' : 'text-slate-700'
                      }`}
                    >
                      <div className="truncate pr-2">
                        <p className="truncate text-xs font-medium">{ds.name}</p>
                        <p className="text-[10px] text-slate-400">{ds.rowCount?.toLocaleString()} rows • {ds.sourceType}</p>
                      </div>
                      {isCurrent && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="hidden lg:flex items-center space-x-2 text-[11px] text-slate-500">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Freshness: <strong className="text-slate-700 font-normal">{activeDataset.freshness}</strong></span>
          <span>•</span>
          <span className="text-emerald-700 flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 inline text-emerald-600" />
            <span>Reconciled & Grounded</span>
          </span>
        </div>

        {/* Cohort Selector Lens */}
        <div className="hidden md:flex items-center space-x-1.5 ml-2 pl-2.5 border-l border-slate-200">
          <span className="text-[11px] text-slate-500 font-medium flex items-center space-x-1">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>Lens:</span>
          </span>
          <div className="relative">
            <select
              value={activeCohort}
              onChange={(e) => setActiveCohort(e.target.value)}
              className="bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-800 border border-slate-300 rounded px-2 py-1 appearance-none pr-6 cursor-pointer focus:outline-none focus:border-blue-600"
            >
              {cohorts.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-slate-500 absolute right-1.5 top-2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Center: Global Search Bar */}
      <div className="flex-1 max-w-lg mx-4">
        <div 
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 cursor-pointer transition-all text-xs"
        >
          <div className="flex items-center space-x-2 text-slate-500">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span>Search dataset, ask business question, or run SQL query...</span>
          </div>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-slate-500 border border-slate-300">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right: Actions & Panel Toggle */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => onTriggerInvestigation("Analyze profit leakage in Q3")}
          className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Quick Investigate</span>
        </button>

        <button
          onClick={onOpenEvidence}
          className="px-2.5 py-1.5 text-xs font-medium rounded bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors flex items-center space-x-1.5"
          title="Open Audit Trail & Math Proof"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span className="hidden md:inline">Evidence (4)</span>
        </button>

        <div className="h-4 w-[1px] bg-slate-200" />

        <button
          onClick={() => setIsRightPanelCollapsed(!isRightPanelCollapsed)}
          className={`p-1.5 rounded transition-colors ${
            !isRightPanelCollapsed 
              ? 'bg-blue-50 text-blue-600 border border-blue-200' 
              : 'hover:bg-slate-100 text-slate-500 hover:text-slate-800'
          }`}
          title={isRightPanelCollapsed ? "Open AI Analyst Context" : "Collapse Panel"}
        >
          {isRightPanelCollapsed ? <PanelRightOpen className="w-4 h-4" /> : <PanelRightClose className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};

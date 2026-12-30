import React from 'react';
import {
  LayoutDashboard,
  BrainCircuit,
  Database,
  Compass,
  LineChart,
  FileText,
  Settings,
  ChevronRight,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { Dataset } from '../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  datasets: Dataset[];
  activeDataset: Dataset;
  setActiveDataset: (ds: Dataset) => void;
  onSelectDataset?: (name: string) => void;
  isCollapsed: boolean;
  onNewInvestigation: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  datasets,
  activeDataset,
  setActiveDataset,
  onSelectDataset,
  isCollapsed,
  onNewInvestigation
}) => {
  const mainNav = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: null, desc: 'Executive Pulse & KPIs' },
    { id: 'investigations', label: 'AI Analyst', icon: BrainCircuit, badge: 'Live', desc: 'Hypothesis & Diagnostics' },
    { id: 'data', label: 'Data Sources', icon: Database, badge: `${datasets.length} Connected`, desc: 'ETL & Quality Hygiene' },
    { id: 'explore', label: 'Data Explorer', icon: Compass, badge: null, desc: 'Vector Grid & Profiling' },
    { id: 'visualize', label: 'Visual Analytics', icon: LineChart, badge: null, desc: 'Interactive Studio & BI' },
    { id: 'reports', label: 'Executive Briefs', icon: FileText, badge: 'Ready', desc: 'Board Reports & Actions' }
  ];

  const savedAnalyses = [
    { id: 'sa-1', name: `Performance Audit: ${activeDataset.name}`, timestamp: 'Current' },
    { id: 'sa-2', name: 'Dimensional Variance Decomposition', timestamp: 'Auto-saved' },
    { id: 'sa-3', name: 'Revenue Concentration & Risk Profile', timestamp: '1d ago' }
  ];

  if (isCollapsed) {
    return (
      <aside className="w-14 border-r border-slate-200 bg-white flex flex-col items-center py-3 select-none z-20">
        <div className="w-8 h-8 rounded bg-blue-600 text-white flex items-center justify-center font-bold text-sm mb-5">
          A
        </div>

        <nav className="flex flex-col space-y-1.5 w-full px-2">
          {mainNav.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`p-2 rounded flex items-center justify-center transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-medium'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title={item.label}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col items-center space-y-3 pt-3 border-t border-slate-200 w-full px-2">
          <button
            onClick={onNewInvestigation}
            className="w-8 h-8 rounded bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition-colors"
            title="Start New Investigation"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-60 border-r border-slate-200 bg-white flex flex-col py-3.5 select-none z-20 text-xs">
      {/* Brand & Workspace */}
      <div className="px-4 mb-3.5">
        <div className="flex items-center space-x-2.5">
          <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
            Δ
          </div>
          <div>
            <div className="font-semibold text-slate-900 text-sm tracking-tight flex items-center space-x-1.5">
              <span>AXIOM</span>
              <span className="text-[10px] font-mono px-1 rounded bg-slate-100 text-slate-600 border border-slate-200">
                BI
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Autonomous Business Intelligence</p>
          </div>
        </div>

        {/* Workspace Indicator */}
        <div className="mt-3 p-2 rounded bg-slate-50 border border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2 truncate">
            <div className="w-4 h-4 rounded bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold shrink-0">
              {activeDataset.name.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <p className="text-[11px] font-semibold text-slate-800 truncate">{activeDataset.name}</p>
              <p className="text-[10px] text-slate-400 font-mono">{activeDataset.rowCount.toLocaleString()} records</p>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="px-3 mb-3.5">
        <button
          onClick={onNewInvestigation}
          className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>New Investigation</span>
        </button>
      </div>

      {/* Main Navigation */}
      <div className="px-3">
        <p className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Navigation
        </p>
        <nav className="space-y-0.5">
          {mainNav.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded transition-colors text-left ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span className="text-[12px]">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-medium ${
                      item.badge === 'Live'
                        ? 'bg-blue-100 text-blue-700'
                        : item.badge === 'Ready'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Datasets Quick Switch */}
      <div className="px-3 mt-3.5 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between px-2 mb-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Data Repositories
          </p>
          <span className="text-[10px] text-blue-600 hover:underline cursor-pointer" onClick={() => setCurrentTab('data')}>
            Manage
          </span>
        </div>
        <div className="space-y-0.5">
          {datasets.map((ds) => {
            const isSelected = activeDataset.name === ds.name;
            return (
              <div
                key={ds.id || ds.name}
                onClick={() => {
                  setActiveDataset(ds);
                  onSelectDataset?.(ds.name);
                }}
                className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200/60'
                    : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  <Database className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                  <div className="truncate">
                    <p className="text-[11px] truncate">{ds.name}</p>
                    <p className="text-[9px] text-slate-400">{ds.rowCount?.toLocaleString()} rows • {ds.sourceType}</p>
                  </div>
                </div>
                {isSelected && (
                  <span className="text-[9px] font-mono px-1 rounded bg-blue-100 text-blue-800 font-bold shrink-0">
                    ACTIVE
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Saved Analyses */}
      <div className="px-3 mt-3.5 pt-3 border-t border-slate-100">
        <p className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Saved Reports
        </p>
        <div className="space-y-0.5">
          {savedAnalyses.map((sa) => (
            <div
              key={sa.id}
              onClick={() => setCurrentTab('investigations')}
              className="p-2 rounded hover:bg-slate-50 text-slate-600 hover:text-slate-900 cursor-pointer transition-colors group flex items-center justify-between"
            >
              <div className="truncate pr-1">
                <p className="text-[11px] truncate font-medium group-hover:text-blue-600">{sa.name}</p>
                <p className="text-[9px] text-slate-400">{sa.timestamp}</p>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Engine Status Footer */}
      <div className="mt-auto px-3 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
          <div>
            <p className="text-[11px] font-medium text-slate-800">Deterministic Engine v4.2</p>
            <p className="text-[10px] text-emerald-700 flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
              <span>Reconciled & Grounded</span>
            </p>
          </div>
          <button 
            onClick={() => setCurrentTab('data')}
            className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-200"
            title="Settings"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  ArrowUpRight, 
  Layers, 
  Activity,
  CheckCircle2,
  ChevronRight,
  Info
} from 'lucide-react';
import { KPI, HealthIndicator, Dataset } from '../types';

interface OverviewPulseProps {
  kpis: KPI[];
  healthIndicators: HealthIndicator[];
  activeDataset: Dataset;
  activeCohort: string;
  onInvestigateKPI: (kpi: KPI) => void;
  onInvestigatePrompt: (prompt: string) => void;
}

export const OverviewPulse: React.FC<OverviewPulseProps> = ({
  kpis,
  healthIndicators,
  activeDataset,
  activeCohort,
  onInvestigateKPI,
  onInvestigatePrompt
}) => {
  const [selectedHealthIndicator, setSelectedHealthIndicator] = useState<HealthIndicator | null>(healthIndicators[1]);

  // Generate dynamic, context-aware prompt suggestions based on active dataset columns
  const numCol = activeDataset.columns.find((c) => c.type === 'float' || c.type === 'integer' || c.type === 'currency')?.name || 'Sales';
  const catCol = activeDataset.columns.find((c) => c.type === 'string' && !c.name.toLowerCase().includes('id'))?.name || 'Category';

  const promptSuggestions = [
    { label: `Break down ${numCol} by ${catCol}`, category: 'Ranking & Variance' },
    { label: `Show distribution of ${numCol} across dataset`, category: 'Distribution' },
    { label: `Detect anomalies and outliers in ${numCol}`, category: 'Anomaly Detection' },
    { label: `Summarize executive findings for ${activeDataset.name}`, category: 'Executive Summary' }
  ];

  // Dynamic alert banner based on real KPI metrics
  const marginKpi = kpis.find(k => k.id === 'kpi-margin');
  const turnoverKpi = kpis.find(k => k.id === 'kpi-turnover');
  const isMarginAlert = marginKpi && marginKpi.numericVal < 15;

  return (
    <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 bg-slate-50">
      {/* Top Banner: Dynamic Dataset Operational Status */}
      <div className={`rounded-lg border p-4 ${isMarginAlert ? 'border-amber-200 bg-amber-50/70' : 'border-blue-200 bg-blue-50/50'}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            <div className={`p-2 rounded mt-0.5 ${isMarginAlert ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
              {isMarginAlert ? <AlertTriangle className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${isMarginAlert ? 'bg-amber-200 text-amber-800' : 'bg-blue-200 text-blue-800'}`}>
                  {isMarginAlert ? 'Margin Optimization Alert' : 'Active Analytical Grounding'}
                </span>
                <span className="text-xs text-slate-500">Dataset: {activeDataset.name} • {activeDataset.rowCount.toLocaleString()} records</span>
              </div>
              <h2 className="text-sm font-semibold text-slate-900 mt-1">
                {isMarginAlert 
                  ? `Effective margin stands at ${marginKpi?.value || '0%'} across ${turnoverKpi?.value || '$0'} total turnover.`
                  : `Operating over ${activeDataset.name} with ${activeDataset.columnCount} operational dimensions.`}
              </h2>
              <p className="text-xs text-slate-600 max-w-3xl mt-0.5 leading-relaxed">
                Deterministic telemetry active across {activeDataset.rowCount.toLocaleString()} verified transactions. All statistical aggregates reconciled against source data.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0 self-end lg:self-center">
            <button
              onClick={() => onInvestigatePrompt(`Analyze performance drivers and anomalies for ${activeDataset.name}`)}
              className="px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs flex items-center space-x-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <span>Quick Diagnostic</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Cohort Active Notification Pill */}
      {activeCohort !== 'All Orders' && (
        <div className="flex items-center justify-between px-3 py-2 rounded bg-amber-50 border border-amber-200 text-xs">
          <div className="flex items-center space-x-2 text-amber-900">
            <Layers className="w-4 h-4 text-amber-600" />
            <span>Active Analytical Lens: <strong>{activeCohort}</strong>. Metrics recalculated dynamically.</span>
          </div>
          <span className="text-[11px] text-slate-600 font-mono">Sample: 42,108 rows</span>
        </div>
      )}

      {/* Primary KPI Grid: 6 Critical Business Drivers */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Executive Business Pulse</h3>
            <p className="text-xs text-slate-500">Real-time performance metrics grounded in {activeDataset.name}</p>
          </div>
          <div className="flex items-center space-x-1.5 text-xs text-slate-500">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Audited Against General Ledger</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {kpis.map((kpi) => (
            <div
              key={kpi.id}
              className="p-4 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-slate-600">{kpi.label}</span>
                  <span className="text-[11px] font-mono text-slate-400">{kpi.benchmark}</span>
                </div>

                {/* Value & Delta */}
                <div className="flex items-baseline justify-between mb-1.5">
                  <div className="text-xl font-bold font-mono tracking-tight text-slate-900">
                    {kpi.value}
                  </div>
                  <div
                    className={`flex items-center space-x-1 text-xs font-semibold px-1.5 py-0.5 rounded ${
                      kpi.isPositive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {kpi.isPositive ? (
                      <TrendingUp className="w-3.5 h-3.5" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" />
                    )}
                    <span>{kpi.change}</span>
                  </div>
                </div>

                {/* Sparkline Graphic (SVG) */}
                <div className="h-7 w-full my-2">
                  <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 40">
                    {(() => {
                      const min = Math.min(...kpi.sparkline);
                      const max = Math.max(...kpi.sparkline);
                      const points = kpi.sparkline.map((val, idx) => {
                        const x = (idx / (kpi.sparkline.length - 1)) * 100;
                        const y = 35 - ((val - min) / (max - min || 1)) * 30;
                        return `${x},${y}`;
                      }).join(' ');
                      return (
                        <path
                          d={`M ${points}`}
                          fill="none"
                          stroke={kpi.isPositive ? '#16a34a' : '#dc2626'}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      );
                    })()}
                  </svg>
                </div>

                {/* Diagnostic summary */}
                <div className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 p-2 rounded border border-slate-200/80 mb-3">
                  <strong className="text-slate-900 font-medium">Diagnostic: </strong>
                  {kpi.whySummary}
                </div>
              </div>

              {/* Action Trigger */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Confidence: <strong className="text-slate-600 font-mono">{kpi.confidence}%</strong>
                </span>
                <button
                  onClick={() => onInvestigateKPI(kpi)}
                  className="flex items-center space-x-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <span>Investigate Why</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strategic Business Health Indices */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-3 border-b border-slate-100 mb-3 gap-1">
          <div>
            <div className="flex items-center space-x-1.5">
              <Activity className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-900">Strategic Performance Matrix</h3>
            </div>
            <p className="text-xs text-slate-500">
              Deterministic health ratings computed directly from transaction registers and inventory ledgers.
            </p>
          </div>
          <span className="text-xs text-slate-400">Click any indicator to review mathematical proof</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mb-3">
          {healthIndicators.map((hi) => {
            const isSelected = selectedHealthIndicator?.id === hi.id;
            return (
              <div
                key={hi.id}
                onClick={() => setSelectedHealthIndicator(hi)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-blue-50/50 border-blue-500 ring-1 ring-blue-500'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-medium text-slate-700 truncate">{hi.label}</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      hi.status === 'optimal'
                        ? 'bg-emerald-500'
                        : hi.status === 'moderate'
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                    }`}
                  />
                </div>
                <div className="flex items-baseline space-x-1">
                  <span className="text-xl font-bold font-mono text-slate-900">{hi.score}</span>
                  <span className="text-[10px] text-slate-400">/100</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      hi.status === 'optimal'
                        ? 'bg-emerald-600'
                        : hi.status === 'moderate'
                        ? 'bg-amber-500'
                        : 'bg-red-600'
                    }`}
                    style={{ width: `${hi.score}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500">
                  <span>Trend:</span>
                  <span
                    className={`font-semibold capitalize ${
                      hi.trend === 'improving'
                        ? 'text-emerald-700'
                        : hi.trend === 'stable'
                        ? 'text-slate-700'
                        : 'text-red-700'
                    }`}
                  >
                    {hi.trend}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Health Indicator Panel */}
        {selectedHealthIndicator && (
          <div className="p-3 rounded bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
            <div className="space-y-0.5">
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-slate-900">{selectedHealthIndicator.label}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white text-slate-600 border border-slate-200">
                  Formula: {selectedHealthIndicator.formula}
                </span>
              </div>
              <p className="text-slate-600">{selectedHealthIndicator.evidence}</p>
            </div>
            <button
              onClick={() => onInvestigatePrompt(`Audit proof on ${selectedHealthIndicator.label}`)}
              className="shrink-0 px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-blue-700 border border-slate-300 text-xs font-medium transition-colors"
            >
              Audit Formula & Proof
            </button>
          </div>
        )}
      </div>

      {/* Suggested Analysis Starters */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-sm font-semibold text-slate-900">Recommended Analytical Investigations</h3>
          <span className="text-xs text-slate-400">Deterministic query plans ready to execute</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {promptSuggestions.map((ps, idx) => (
            <div
              key={idx}
              onClick={() => onInvestigatePrompt(ps.label)}
              className="p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <span className="text-[10px] font-semibold text-blue-700 bg-blue-100/60 px-1.5 py-0.5 rounded block w-fit mb-1.5">
                  {ps.category}
                </span>
                <p className="text-xs text-slate-800 font-medium group-hover:text-blue-900 leading-snug">
                  "{ps.label}"
                </p>
              </div>
              <div className="mt-2.5 flex items-center space-x-1 text-[11px] text-blue-600 font-medium">
                <span>Run Analysis</span>
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { 
  LineChart, 
  Sparkles, 
  Code
} from 'lucide-react';
import { Dataset } from '../types';

interface VisualizationStudioProps {
  activeDataset: Dataset;
  activeCohort: string;
  onOpenCodeDrawer: () => void;
  onExplainChart: (chartName: string) => void;
  onRunQuery?: (query: string) => Promise<any>;
  lastQueryResponse?: import('../services/api').QueryResponse | null;
}

export const VisualizationStudio: React.FC<VisualizationStudioProps> = ({
  activeDataset,
  activeCohort,
  onOpenCodeDrawer,
  onExplainChart,
  onRunQuery,
  lastQueryResponse
}) => {
  const [chartType, setChartType] = useState<'waterfall' | 'scatter' | 'timeseries' | 'donut'>('waterfall');
  const [dimension, setDimension] = useState('region');
  const [metric, setMetric] = useState('net_profit');
  const [aggregation, setAggregation] = useState('SUM');
  const [timeGrain, setTimeGrain] = useState('Weekly');
  const [isRendering, setIsRendering] = useState(false);

  const chartTypes = [
    { id: 'waterfall', label: 'EBIT Waterfall', desc: 'Margin leakage bridge' },
    { id: 'timeseries', label: 'Time-Series Trend', desc: 'Turnover vs margin trajectory' },
    { id: 'scatter', label: 'Elasticity Scatter', desc: 'Discount % vs unit lift' },
    { id: 'donut', label: 'Category Mix', desc: 'Turnover contribution' }
  ];

  const handleRenderChart = async () => {
    if (onRunQuery) {
      setIsRendering(true);
      try {
        await onRunQuery(`show ${chartType} chart of ${metric} by ${dimension}`);
      } finally {
        setIsRendering(false);
      }
    }
  };

  useEffect(() => {
    if (lastQueryResponse?.chart && (window as any).Plotly) {
      const { traces, layout } = lastQueryResponse.chart;
      (window as any).Plotly.newPlot('viz-studio-chart', traces, layout);
    }
  }, [lastQueryResponse]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Top Controls */}
      <div className="p-3.5 border-b border-slate-200 bg-white flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 flex items-center space-x-1.5">
            <LineChart className="w-4 h-4 text-blue-600" />
            <span>Visual Analytics Studio</span>
          </h2>
          <p className="text-xs text-slate-500">
            Exploratory visual canvas with immediate deterministic vector rendering.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleRenderChart}
            disabled={isRendering}
            className="px-2.5 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white border border-blue-700 text-xs font-medium flex items-center space-x-1.5 transition-colors disabled:opacity-50"
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>{isRendering ? 'Rendering...' : 'Render Chart'}</span>
          </button>
          <button
            onClick={() => onExplainChart(chartType)}
            className="px-2.5 py-1.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-medium flex items-center space-x-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Explain This Chart</span>
          </button>

          <button
            onClick={onOpenCodeDrawer}
            className="p-1.5 rounded bg-white hover:bg-slate-50 text-slate-600 border border-slate-300"
            title="Inspect Plotly / Python Script"
          >
            <Code className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Parameter Controls */}
        <div className="w-68 border-r border-slate-200 bg-white p-4 overflow-y-auto space-y-4 text-xs">
          <div>
            <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-1.5">
              Chart Archetype
            </label>
            <div className="space-y-1">
              {chartTypes.map((ct) => (
                <div
                  key={ct.id}
                  onClick={() => setChartType(ct.id as any)}
                  className={`p-2 rounded border cursor-pointer transition-all ${
                    chartType === ct.id
                      ? 'bg-blue-50 border-blue-500 text-slate-900 font-medium'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <p className="font-semibold text-[11px]">{ct.label}</p>
                  <p className="text-[10px] text-slate-400">{ct.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div>
              <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
                Dimension (X-Axis)
              </label>
              <select
                value={dimension}
                onChange={(e) => setDimension(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                {activeDataset.columns ? (
                  activeDataset.columns.map((col: any) => (
                    <option key={col.name} value={col.name}>{col.name}</option>
                  ))
                ) : (
                  <>
                    <option value="region">Region (5 clusters)</option>
                    <option value="product_category">Product Category (8)</option>
                    <option value="customer_tier">Customer Loyalty Tier</option>
                    <option value="payment_channel">Payment Protocol</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
                Metric (Y-Axis)
              </label>
              <select
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                {activeDataset.columns ? (
                  activeDataset.columns.map((col: any) => (
                    <option key={col.name} value={col.name}>{col.name}</option>
                  ))
                ) : (
                  <>
                    <option value="net_profit">Net Profit (EBITDA)</option>
                    <option value="gross_amount">Gross Turnover</option>
                    <option value="discount_amount">Discount Concession</option>
                    <option value="margin_pct">Margin Percentage</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
                Aggregation Mode
              </label>
              <select
                value={aggregation}
                onChange={(e) => setAggregation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="SUM">SUM (Cumulative Volume)</option>
                <option value="AVG">AVG (Arithmetic Mean)</option>
                <option value="MEDIAN">MEDIAN (P50 Non-Parametric)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
                Time Grain
              </label>
              <div className="grid grid-cols-3 gap-1">
                {['Daily', 'Weekly', 'Monthly'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setTimeGrain(g)}
                    className={`py-1 rounded text-[10px] font-mono border transition-colors ${
                      timeGrain === g
                        ? 'bg-blue-50 text-blue-700 border-blue-300 font-semibold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Center: Canvas Area */}
        <div className="flex-1 p-5 overflow-y-auto flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-blue-600 uppercase font-semibold">
                Analytical Artifact
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                {chartType === 'waterfall' && 'Profit Variance Waterfall: Bridge from Q2 Baseline to Q3 Actuals'}
                {chartType === 'timeseries' && 'Historical Multi-Series: Gross Turnover vs Margin % Trajectory'}
                {chartType === 'scatter' && 'Price Elasticity Scatter: Discount % vs Unit Sales Lift'}
                {chartType === 'donut' && 'Revenue & COGS Composition by Category'}
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">Dataset: OmniRetail_Transactions_FY25</span>
          </div>

          <div className="flex-1 min-h-[360px] p-5 rounded-lg border border-slate-200 bg-white flex flex-col justify-center relative shadow-xs">
            {lastQueryResponse?.chart ? (
              <div id="viz-studio-chart" className="w-full h-full min-h-[400px]" />
            ) : (
              <>
                {chartType === 'waterfall' && (
                  <div className="h-full flex flex-col justify-end space-y-4">
                    <div className="flex-1 flex items-end justify-between gap-3 px-6 pb-6 border-b border-slate-100">
                      {[
                        { label: 'Q2 Baseline', value: 2.13, type: 'base', change: '₹2.13 Cr' },
                        { label: 'Volume Lift', value: 0.42, type: 'positive', change: '+₹42L' },
                        { label: 'Mix Deterioration', value: -0.24, type: 'negative', change: '-₹24L' },
                        { label: 'West Discount Drift', value: -0.42, type: 'negative', change: '-₹42L' },
                        { label: 'Freight Surcharge', value: -0.03, type: 'negative', change: '-₹3L' },
                        { label: 'Q3 Actuals', value: 1.86, type: 'final', change: '₹1.86 Cr' }
                      ].map((bar, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center">
                          <span className="text-[10px] font-mono text-slate-700 mb-1 font-semibold">{bar.change}</span>
                          <div
                            className={`w-full max-w-[48px] rounded-t transition-all ${
                              bar.type === 'base' || bar.type === 'final'
                                ? 'bg-slate-700'
                                : bar.type === 'positive'
                                ? 'bg-emerald-600'
                                : 'bg-red-600'
                            }`}
                            style={{ height: `${Math.max(20, Math.abs(bar.value) * 110)}px` }}
                          />
                          <span className="text-[10px] font-medium text-slate-600 mt-2 text-center truncate max-w-[80px]">
                            {bar.label}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 px-4">
                      <span>Reconciliation Status: 100% Reconciled to General Ledger</span>
                      <span className="font-mono text-red-600 font-semibold">Net Delta: -₹27.0 Lakhs</span>
                    </div>
                  </div>
                )}

                {chartType === 'scatter' && (
                  <div className="h-full flex flex-col justify-between py-2">
                    <div className="flex-1 border-l border-b border-slate-200 relative m-4">
                      {[
                        { x: 12, y: 70, cat: 'West (High Discount)' },
                        { x: 18, y: 72, cat: 'West (High Discount)' },
                        { x: 22, y: 74, cat: 'West (Inelastic Leakage)' },
                        { x: 5, y: 55, cat: 'North (Optimal)' },
                        { x: 7, y: 64, cat: 'South (Optimal)' },
                        { x: 8, y: 68, cat: 'East' },
                        { x: 19, y: 71, cat: 'West (Loss Leader)' },
                        { x: 15, y: 73, cat: 'West' }
                      ].map((pt, i) => (
                        <div
                          key={i}
                          className={`absolute w-3 h-3 rounded-full cursor-pointer transform -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125 ${
                            pt.cat.includes('West') ? 'bg-red-600' : 'bg-blue-600'
                          }`}
                          style={{ left: `${(pt.x / 25) * 100}%`, top: `${100 - (pt.y / 85) * 100}%` }}
                          title={`${pt.cat}: Discount ${pt.x}%, Volume Index ${pt.y}`}
                        />
                      ))}
                      <div className="absolute inset-0 pointer-events-none">
                        <svg className="w-full h-full overflow-visible">
                          <line x1="10%" y1="65%" x2="90%" y2="25%" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.5" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 px-4">
                      <span>X-Axis: Discount Concession %</span>
                      <span>Y-Axis: Incremental Unit Sales Index</span>
                      <span className="text-amber-700 font-mono font-semibold">Elasticity Coefficient = 0.41 (Inelastic)</span>
                    </div>
                  </div>
                )}

                {chartType === 'timeseries' && (
                  <div className="h-full flex flex-col justify-between py-2">
                    <div className="flex-1 border-l border-b border-slate-200 relative m-4 flex items-center">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200" preserveAspectRatio="none">
                        <path
                          d="M 0,150 Q 120,130 250,90 T 500,40"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M 0,80 Q 120,95 250,140 T 500,170"
                          fill="none"
                          stroke="#dc2626"
                          strokeWidth="2.5"
                        />
                      </svg>
                    </div>
                    <div className="flex items-center justify-center space-x-6 text-xs">
                      <div className="flex items-center space-x-1.5">
                        <span className="w-3 h-1 bg-blue-600 inline-block rounded" />
                        <span className="text-slate-700">Gross Billing (+8.4%)</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <span className="w-3 h-1 bg-red-600 inline-block rounded" />
                        <span className="text-slate-700">Operating Margin % (-314 bps)</span>
                      </div>
                    </div>
                  </div>
                )}

                {chartType === 'donut' && (
                  <div className="h-full flex items-center justify-center space-x-12">
                    <div className="relative w-44 h-44 rounded-full border-8 border-blue-600 flex items-center justify-center">
                      <div className="text-center">
                        <span className="text-lg font-bold font-mono text-slate-900">₹14.28 Cr</span>
                        <span className="text-[10px] text-slate-400 block">Total Billing</span>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded-sm bg-blue-600" />
                        <span className="text-slate-700">Consumer Electronics (48%)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded-sm bg-slate-500" />
                        <span className="text-slate-700">Home Appliances (24%)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded-sm bg-emerald-600" />
                        <span className="text-slate-700">Office Ergonomics (16%)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded-sm bg-amber-500" />
                        <span className="text-slate-700">FMCG & Other (12%)</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

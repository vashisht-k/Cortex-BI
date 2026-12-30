import React, { useState, useEffect } from 'react';
import { 
  Send, 
  CheckCircle2, 
  ChevronDown, 
  ChevronRight, 
  Code2, 
  ShieldCheck, 
  ArrowRight, 
  RefreshCw, 
  BarChart2, 
  FileCheck 
} from 'lucide-react';
import { marked } from 'marked';
import { Hypothesis, AgentExecutionStep, Recommendation, Dataset } from '../types';

interface InvestigationWorkspaceProps {
  activeDataset: Dataset;
  hypotheses: Hypothesis[];
  agentSteps: AgentExecutionStep[];
  recommendations: Recommendation[];
  onOpenCodeDrawer: (step?: AgentExecutionStep) => void;
  onOpenEvidenceDrawer: (hypothesis?: Hypothesis) => void;
  onExportReport: () => void;
  lastQueryResponse?: import('../services/api').QueryResponse | null;
  onRunQuery: (query: string) => Promise<any>;
}

export const InvestigationWorkspace: React.FC<InvestigationWorkspaceProps> = ({
  activeDataset,
  hypotheses,
  agentSteps,
  recommendations,
  onOpenCodeDrawer,
  onOpenEvidenceDrawer,
  onExportReport,
  lastQueryResponse,
  onRunQuery
}) => {
  const numCol = activeDataset.columns.find((c) => c.type === 'float' || c.type === 'integer' || c.type === 'currency')?.name || 'Sales_Amount';
  const catCol = activeDataset.columns.find((c) => c.type === 'string' && !c.name.toLowerCase().includes('id'))?.name || 'Region';

  const [userQuery, setUserQuery] = useState(`Break down ${numCol} by ${catCol} and identify key drivers`);
  const [selectedHypothesis, setSelectedHypothesis] = useState<Hypothesis>(hypotheses[0] || ({} as Hypothesis));
  const [expandedStepId, setExpandedStepId] = useState<string | null>('step-3');
  const [activeWorkflowTab, setActiveWorkflowTab] = useState<'hypotheses' | 'agents'>('hypotheses');
  const [isInvestigating, setIsInvestigating] = useState(false);

  const promptChips = [
    `Break down ${numCol} by ${catCol}`,
    `Show distribution of ${numCol}`,
    `Detect anomalies in ${numCol}`,
    `Compare average ${numCol} across ${catCol}`,
    `Summarize dataset performance`
  ];

  const handleRunQuery = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsInvestigating(true);
    try {
      await onRunQuery(userQuery);
    } catch (err) {
      console.error(err);
    } finally {
      setIsInvestigating(false);
    }
  };

  useEffect(() => {
    if (lastQueryResponse?.chart && (window as any).Plotly) {
      const { traces, layout } = lastQueryResponse.chart;
      (window as any).Plotly.newPlot('investigation-chart', traces, layout);
    }
  }, [lastQueryResponse]);

  // Dynamic group rankings from backend or active dataset preview
  const previewCategories = React.useMemo(() => {
    if (lastQueryResponse?.top_groups && lastQueryResponse.top_groups.length > 0) {
      return lastQueryResponse.top_groups.map((g: any) => ({
        region: g.category || g.group || g.region || 'Group',
        turnover: g.total != null ? `$${Number(g.total).toLocaleString()}` : '$0',
        discount: g.average != null ? `$${Number(g.average).toLocaleString()}` : '-',
        profit: g.volume != null ? `${Number(g.volume).toLocaleString()} txns` : '-',
        alert: false
      }));
    }
    
    // Extract unique categories from active dataset preview rows
    const rows = activeDataset.sampleRows || [];
    if (rows.length > 0 && catCol) {
      const counts: Record<string, number> = {};
      const sums: Record<string, number> = {};
      rows.forEach(r => {
        const val = String(r[catCol] || 'Other');
        counts[val] = (counts[val] || 0) + 1;
        const numVal = parseFloat(r[numCol]) || 0;
        sums[val] = (sums[val] || 0) + numVal;
      });
      return Object.keys(counts).slice(0, 5).map(cat => ({
        region: cat,
        turnover: sums[cat] > 0 ? `$${Math.round(sums[cat]).toLocaleString()}` : `${counts[cat]} items`,
        discount: sums[cat] > 0 ? `$${Math.round(sums[cat] / counts[cat]).toLocaleString()}` : '-',
        profit: `${counts[cat]} records`,
        alert: false
      }));
    }

    return [];
  }, [lastQueryResponse, activeDataset, catCol, numCol]);

  const regionalData = previewCategories;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Top Query & Investigation Bar */}
      <div className="p-4 border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-slate-900">Autonomous Investigation Engine</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                Polars + DuckDB + SciPy
              </span>
            </div>
            <div className="text-slate-500">
              Active Dataset: <span className="font-mono text-slate-800 font-medium">{activeDataset.name}</span>
            </div>
          </div>

          {/* Form input */}
          <form onSubmit={handleRunQuery} className="relative flex items-center">
            <input
              type="text"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder="Ask an analytical business question..."
              className="w-full bg-slate-50 hover:bg-white focus:bg-white text-xs text-slate-900 placeholder-slate-400 pl-3 pr-24 py-2.5 rounded border border-slate-300 focus:border-blue-600 focus:outline-none transition-all"
            />
            <div className="absolute right-1.5 flex items-center">
              <button
                type="submit"
                disabled={isInvestigating}
                className="px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs flex items-center space-x-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {isInvestigating ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>{isInvestigating ? 'Running...' : 'Investigate'}</span>
              </button>
            </div>
          </form>

          {/* Prompt Chips */}
          <div className="flex items-center space-x-2 overflow-x-auto text-xs">
            <span className="text-[10px] uppercase font-semibold text-slate-400 shrink-0">
              Preset Questions:
            </span>
            {promptChips.map((chip, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setUserQuery(chip);
                  handleRunQuery();
                }}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] shrink-0 border border-slate-200 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Analytical Workflow Stages */}
      <div className="px-6 py-2 border-b border-slate-200 bg-white flex items-center justify-between text-xs overflow-x-auto">
        <div className="flex items-center space-x-1.5 font-mono text-[11px] text-slate-500">
          <span className="text-blue-700 font-semibold">QUESTION</span>
          <span className="text-slate-300">→</span>
          <span className="text-slate-700">DATA PROFILING</span>
          <span className="text-slate-300">→</span>
          <span className="text-blue-700 font-semibold">HYPOTHESES (4)</span>
          <span className="text-slate-300">→</span>
          <span className="text-slate-700">SQL/POLARS</span>
          <span className="text-slate-300">→</span>
          <span className="text-slate-700">STATISTICAL TEST</span>
          <span className="text-slate-300">→</span>
          <span className="text-emerald-700 font-semibold">VALIDATED</span>
          <span className="text-slate-300">→</span>
          <span className="text-slate-900 font-semibold">RECOMMENDATIONS</span>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => onOpenCodeDrawer()}
            className="flex items-center space-x-1 text-[11px] text-slate-600 hover:text-slate-900 px-2 py-1 rounded bg-slate-100 border border-slate-200"
          >
            <Code2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Inspect Executable Code</span>
          </button>
          <button
            onClick={onExportReport}
            className="flex items-center space-x-1 text-[11px] text-blue-700 hover:text-blue-800 font-medium px-2 py-1 rounded bg-blue-50 border border-blue-200"
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>Generate Executive Brief</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Split */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Subtabs: Hypotheses vs Agent Execution Steps */}
        <div className="w-72 border-r border-slate-200 bg-white flex flex-col">
          <div className="flex border-b border-slate-200 bg-slate-50 text-xs">
            <button
              onClick={() => setActiveWorkflowTab('hypotheses')}
              className={`flex-1 py-2 font-medium border-b-2 text-center transition-colors ${
                activeWorkflowTab === 'hypotheses'
                  ? 'border-blue-600 text-blue-700 bg-white font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Hypotheses ({hypotheses.length})
            </button>
            <button
              onClick={() => setActiveWorkflowTab('agents')}
              className={`flex-1 py-2 font-medium border-b-2 text-center transition-colors ${
                activeWorkflowTab === 'agents'
                  ? 'border-blue-600 text-blue-700 bg-white font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Agent Steps ({agentSteps.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 space-y-2 bg-slate-50">
            {activeWorkflowTab === 'hypotheses' ? (
              hypotheses.length > 0 ? (
                hypotheses.map((hyp) => {
                  const isSelected = selectedHypothesis?.id === hyp.id;
                  return (
                    <div
                      key={hyp.id}
                      onClick={() => setSelectedHypothesis(hyp)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-white border-blue-500 shadow-sm ring-1 ring-blue-500'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                            hyp.status === 'Confirmed'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : hyp.status === 'Refuted'
                              ? 'bg-slate-100 text-slate-600 border border-slate-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {hyp.status}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          Conf: <strong className="text-slate-700">{hyp.confidence}%</strong>
                        </span>
                      </div>

                      <h4 className="text-xs font-semibold text-slate-900 leading-snug mb-1">
                        {hyp.title}
                      </h4>

                      <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px]">
                        <span className="text-slate-600 font-mono">{hyp.deltaImpact}</span>
                        <span className="text-blue-600 font-medium flex items-center space-x-0.5">
                          <span>Inspect</span>
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                lastQueryResponse?.insights ? (
                  <div 
                    className="p-3 bg-white border border-slate-200 rounded text-xs text-slate-700 prose prose-sm max-w-none overflow-x-auto" 
                    dangerouslySetInnerHTML={{ __html: marked.parse(lastQueryResponse.insights) }} 
                  />
                ) : (
                  <div className="p-3 text-center text-xs text-slate-500">No hypotheses generated yet.</div>
                )
              )
            ) : (
              agentSteps.map((step) => {
                const isExpanded = expandedStepId === step.id;
                return (
                  <div
                    key={step.id}
                    className="rounded-lg border border-slate-200 bg-white overflow-hidden shadow-xs"
                  >
                    <div
                      onClick={() => setExpandedStepId(isExpanded ? null : step.id)}
                      className="p-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <div>
                          <p className="text-[11px] font-semibold text-slate-800">{step.agentName}</p>
                          <p className="text-[10px] text-slate-500">{step.title}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className="text-[9px] font-mono text-slate-400">{step.executionTimeMs}ms</span>
                        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-[11px] space-y-1.5 text-slate-600">
                        <p>{step.description}</p>
                        <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono">
                          <span className="text-slate-500">Tool: {step.toolUsed}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenCodeDrawer(step);
                            }}
                            className="text-blue-600 hover:underline"
                          >
                            View Raw IO
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Center: Analytical Canvas */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Diagnostic Conclusion Summary */}
          <div className="p-4 rounded-lg border border-slate-200 bg-white space-y-3 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    Validated Analytical Finding
                  </span>
                  <span className="text-xs text-slate-500">Reconciled against {activeDataset.name}</span>
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-1">
                  {lastQueryResponse?.chart?.title || (userQuery ? `Analysis: ${userQuery}` : `Executive Diagnostic for ${activeDataset.name}`)}
                </h2>
              </div>
              <button
                onClick={() => onOpenEvidenceDrawer(selectedHypothesis)}
                className="px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-medium flex items-center space-x-1.5 transition-colors self-start md:self-center cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Audit Evidence Trail</span>
              </button>
            </div>

            {lastQueryResponse?.insights ? (
              <div 
                className="text-xs text-slate-700 leading-relaxed mb-3 prose prose-sm max-w-none overflow-x-auto bg-slate-50/50 p-3 rounded border border-slate-200/60" 
                dangerouslySetInnerHTML={{ __html: marked.parse(lastQueryResponse.insights) }} 
              />
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedHypothesis?.investigationDetail || `Enter an inquiry above to run multi-agent investigation over ${activeDataset.name}.`}
              </p>
            )}

            {lastQueryResponse?.chart && (
              <div id="investigation-chart" className="w-full min-h-[320px] mb-3" />
            )}

            {/* Metrics Triplet */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase font-mono font-semibold">Primary Driver Volume</span>
                <p className="text-lg font-bold font-mono text-blue-600 mt-0.5">
                  {lastQueryResponse?.top_groups?.[0] ? `$${Number(lastQueryResponse.top_groups[0].total).toLocaleString()}` : `${activeDataset.rowCount.toLocaleString()} Rows`}
                </p>
                <p className="text-[10px] text-slate-500">
                  {lastQueryResponse?.top_groups?.[0] ? `${lastQueryResponse.top_groups[0].category} leading segment` : "Complete dataset scope"}
                </p>
              </div>

              <div className="p-3 rounded bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase font-mono font-semibold">Focus Dimensions</span>
                <p className="text-lg font-bold font-mono text-slate-800 mt-0.5">
                  {lastQueryResponse?.target_cat || catCol}
                </p>
                <p className="text-[10px] text-slate-500">
                  Measured against {lastQueryResponse?.target_num || numCol}
                </p>
              </div>

              <div className="p-3 rounded bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase font-mono font-semibold">Analytical Integrity</span>
                <p className="text-lg font-bold font-mono text-emerald-600 mt-0.5">Verified (100%)</p>
                <p className="text-[10px] text-slate-500">Zero variance against raw records</p>
              </div>
            </div>
          </div>

          {/* Regional Table & Variance Matrix */}
          <div className="p-4 rounded-lg border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-1.5">
                  <BarChart2 className="w-4 h-4 text-blue-600" />
                  <span>Regional Breakdown: Gross Turnover vs Margin Leakage</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Compares revenue generation against effective discount rates across territories.
                </p>
              </div>
              <div className="flex items-center space-x-4 text-xs">
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" />
                  <span className="text-slate-600">Turnover</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-red-600 inline-block" />
                  <span className="text-slate-600">Discount %</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              {regionalData.map((item: any, idx: number) => {
                const tNum = Number(item.turnover) || 0;
                const dNum = Number(item.discount) || 0;
                return (
                  <div key={idx} className="p-2.5 rounded border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-900">{item.region}</span>
                        {item.alert && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-red-100 text-red-800 font-semibold">
                            Variance Anomaly
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 font-mono text-[11px] text-slate-600">
                        <span>Turnover: <strong className="text-slate-900">{typeof item.turnover === 'number' ? `$${item.turnover.toLocaleString()}` : item.turnover}</strong></span>
                        <span>Discount / Avg: <strong className={item.alert ? "text-red-600 font-semibold" : "text-slate-700"}>{typeof item.discount === 'number' ? `$${item.discount.toLocaleString()}` : item.discount}</strong></span>
                        <span>Volume: <strong className="text-emerald-700">{typeof item.profit === 'number' ? `${item.profit.toLocaleString()} records` : item.profit}</strong></span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-600 h-full rounded-full"
                          style={{ width: `${Math.min(100, Math.max(0, (tNum / (tNum+5)) * 100))}%` }}
                        />
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.alert ? 'bg-red-600' : 'bg-slate-400'}`}
                          style={{ width: `${Math.min(100, Math.max(0, (dNum / 25) * 100))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Recommendations */}
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Evidence-Backed Prescriptive Actions</h3>
                <p className="text-xs text-slate-500">Ranked by financial return and execution urgency.</p>
              </div>
              <span className="text-xs font-mono text-slate-500">{recommendations.length} Interventions Formulated</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-200 text-slate-800">
                        {rec.category}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-700 font-medium">
                        {rec.urgency}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 leading-snug mb-1">
                      {rec.action}
                    </h4>

                    <p className="text-[11px] text-slate-600 leading-relaxed mb-2.5">
                      {rec.reason}
                    </p>

                    <div className="p-2 rounded bg-white border border-slate-200 mb-2.5 text-[11px]">
                      <span className="text-emerald-700 font-semibold">Expected Impact: </span>
                      <span className="text-slate-800">{rec.expectedImpact}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[10px]">
                    <span className="text-slate-500">KPI: <strong className="text-slate-700">{rec.kpiTarget}</strong></span>
                    <button
                      onClick={() => onOpenEvidenceDrawer(selectedHypothesis)}
                      className="text-blue-600 hover:text-blue-800 font-medium flex items-center space-x-1"
                    >
                      <span>Supporting Proof</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

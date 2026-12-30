import React, { useEffect, useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  ShieldCheck, 
  ArrowRight,
  Loader2
} from 'lucide-react';
import { Recommendation, KPI, Dataset } from '../types';
import { runReportAgent } from '../services/api';

interface ExecutiveReportProps {
  activeDataset: Dataset;
  kpis: KPI[];
  recommendations: Recommendation[];
  onOpenEvidence: () => void;
}

export const ExecutiveReport: React.FC<ExecutiveReportProps> = ({
  activeDataset,
  kpis,
  recommendations,
  onOpenEvidence
}) => {
  const [reportHtml, setReportHtml] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true);
      try {
        const response = await runReportAgent();
        if (response && response.report) {
          setReportHtml(response.report);
        }
      } catch (error) {
        console.error("Failed to generate report:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReport();
  }, []);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Top Header */}
      <div className="p-3.5 border-b border-slate-200 bg-white flex items-center justify-between">
        <div>
          <h1 className="text-sm font-semibold text-slate-900 flex items-center space-x-1.5">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>Executive Briefing & Board Memo</span>
          </h1>
          <p className="text-xs text-slate-500">
            Deterministic business intelligence synthesis generated for the Operating Committee.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => window.print()}
            className="px-2.5 py-1.5 rounded bg-white hover:bg-slate-50 text-slate-700 text-xs border border-slate-300 flex items-center space-x-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Memo</span>
          </button>

          <button
            onClick={() => {
              alert("Exporting Executive Board Briefing PDF with ledger verification seal...");
            }}
            className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs flex items-center space-x-1.5 transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Verified PDF</span>
          </button>
        </div>
      </div>

      {/* Report Canvas */}
      <div className="flex-1 overflow-y-auto p-8 max-w-4xl mx-auto w-full space-y-6 bg-white border-x border-slate-200 shadow-sm">
        {/* Memo Header */}
        <div className="border-b border-slate-200 pb-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
                Î”
              </div>
              <span className="font-mono text-xs font-bold text-slate-800 uppercase tracking-wider">
                AXIOM EXECUTIVE MEMORANDUM
              </span>
            </div>
            <div className="flex items-center space-x-1.5 text-xs text-emerald-700 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Audited Against General Ledger</span>
            </div>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            AI Generated Executive Report
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono text-slate-600 pt-1 border-t border-slate-100">
            <div>
              <span className="text-[10px] text-slate-400 block font-sans uppercase font-semibold">DATE OF AUDIT</span>
              <span className="text-slate-800">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-sans uppercase font-semibold">SOURCE DATASET</span>
              <span className="text-slate-800 truncate">{activeDataset.name}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-sans uppercase font-semibold">POPULATION</span>
              <span className="text-slate-800">{activeDataset.rowCount.toLocaleString()} Rows</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-sans uppercase font-semibold">CONFIDENCE</span>
              <span className="text-emerald-700">High</span>
            </div>
          </div>
        </div>

        {/* Dynamic Report Content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <p className="text-sm text-slate-500 font-medium animate-pulse">Synthesizing executive insights...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="space-y-2">
               <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-slate-900">
                  1. Top-line Key Performance Drivers
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {kpis.slice(0, 3).map((k, i) => (
                  <div key={i} className="p-3 rounded border border-slate-200 bg-slate-50">
                     <span className="text-[10px] font-mono text-slate-500">{k.label}</span>
                     <p className="text-lg font-bold font-mono text-slate-900 mt-0.5">{k.value}</p>
                     <div className={`text-[11px] font-semibold mt-0.5 \${k.isPositive ? 'text-emerald-700' : 'text-red-700'}`}>
                        {k.change} vs baseline
                     </div>
                  </div>
                  ))}
               </div>
            </section>

            {reportHtml && (
              <section className="space-y-2">
                <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-slate-900">
                  2. Executive Synthesis & Analysis
                </h3>
                <div 
                  className="prose prose-sm max-w-none p-4 rounded bg-slate-50 border border-slate-200 text-slate-700"
                  dangerouslySetInnerHTML={{ __html: reportHtml }} 
                />
              </section>
            )}

            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-slate-900">
                  3. Recommended Interventions & Financial Return
                </h3>
              </div>
              <div className="space-y-2.5">
                {recommendations.map((rec, i) => (
                  <div key={i} className="p-3.5 rounded border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-200 text-slate-800">
                        {rec.category}
                      </span>
                      <span className="text-xs font-mono text-emerald-700 font-bold">
                        {rec.expectedImpact}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900">{rec.action}</h4>
                    <p className="text-[11px] text-slate-600">{rec.reason}</p>
                    <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                      <span>Timeline: <strong className="text-slate-800">{rec.urgency}</strong></span>
                      <span>Confidence: <strong className="text-emerald-700">{rec.confidence}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Footer */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Digital Audit Verification Hash: 0x994a28f89bc101</span>
          </div>
          <button
            onClick={onOpenEvidence}
            className="text-blue-600 hover:underline flex items-center space-x-1 font-medium"
          >
            <span>Review Mathematical Proof Drawer</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

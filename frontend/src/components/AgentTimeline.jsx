import React from 'react';
import { Bot, CheckCircle2, AlertTriangle, ShieldCheck, ArrowRight, Clock, Sparkles, RefreshCw } from 'lucide-react';

const AGENT_META = {
  "Manager Agent": { icon: Bot, color: "text-amber-400 bg-amber-500/10 border-amber-500/30", label: "Orchestration & Planning" },
  "Data Cleaning Agent": { icon: Sparkles, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30", label: "Quality Remediation" },
  "Data Analysis Agent": { icon: Bot, color: "text-blue-400 bg-blue-500/10 border-blue-500/30", label: "Statistical Discovery" },
  "Visualization Agent": { icon: Sparkles, color: "text-purple-400 bg-purple-500/10 border-purple-500/30", label: "Interactive Charting" },
  "Validation Agent": { icon: ShieldCheck, color: "text-rose-400 bg-rose-500/10 border-rose-500/30", label: "Integrity & Self-Correction" },
  "Report Agent": { icon: Bot, color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30", label: "Executive Synthesis" },
};

export default function AgentTimeline({ pipelineResult, isRunning }) {
  const timeline = pipelineResult?.timeline || [];

  return (
    <div className="space-y-6">
      {/* Intro banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-teal-400" />
              Multi-Agent Collaboration & Dialogue Stream
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Tracks the autonomous workflow across all 6 specialized agents, inter-agent data handovers, and self-correction iterations.
            </p>
          </div>
          {pipelineResult?.duration_seconds && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-300">
              <Clock className="w-3.5 h-3.5 text-teal-400" />
              <span>Total Pipeline Time: <strong>{pipelineResult.duration_seconds}s</strong></span>
            </div>
          )}
        </div>
      </div>

      {/* Visual Agent Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { name: "Manager Agent", desc: "Decomposes user query into tasks" },
          { name: "Data Cleaning Agent", desc: "Detects nulls, duplicates & IQR outliers" },
          { name: "Data Analysis Agent", desc: "Extracts correlations & statistics" },
          { name: "Visualization Agent", desc: "Formats dynamic Recharts configs" },
          { name: "Validation Agent", desc: "Sanity audits & self-correction" },
          { name: "Report Agent", desc: "Assembles executive recommendations" },
        ].map(agent => {
          const meta = AGENT_META[agent.name] || AGENT_META["Manager Agent"];
          const Icon = meta.icon;
          return (
            <div key={agent.name} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${meta.color} mb-2`}>
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-semibold text-slate-200">{agent.name}</h4>
                <span className="text-[10px] text-teal-400 font-medium block">{meta.label}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">{agent.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Timeline Stream */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-white mb-4">Execution Trail & Inter-Agent Dialogue</h3>

        {isRunning && (
          <div className="p-4 mb-4 rounded-xl bg-teal-500/10 border border-teal-500/20 text-xs text-teal-300 flex items-center gap-3 animate-pulse">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-400" />
            <span>Multi-Agent System is currently executing. Manager is delegating tasks to specialized agents...</span>
          </div>
        )}

        {timeline.length === 0 && !isRunning && (
          <div className="text-center py-12 text-slate-500 text-xs">
            No pipeline runs recorded yet. Click <strong>"Run All Agents"</strong> in the top bar to trigger the complete multi-agent workflow.
          </div>
        )}

        <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
          {timeline.map((step, idx) => {
            const isSelfCorrected = step.status === "SELF_CORRECTED";
            return (
              <div key={idx} className="relative group">
                {/* Node icon */}
                <div className={`absolute -left-6 top-1 w-4 h-4 rounded-full border-2 border-slate-900 flex items-center justify-center ${
                  isSelfCorrected ? "bg-amber-500 ring-2 ring-amber-500/20" : "bg-teal-500 ring-2 ring-teal-500/20"
                }`} />

                <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 transition-all group-hover:border-slate-600">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">{step.agent}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-medium ${
                        isSelfCorrected
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                          : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      }`}>
                        {step.status}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">{step.time}</span>
                  </div>

                  <p className="text-xs text-slate-300">{step.action}</p>

                  {/* Details expandable pill */}
                  {step.details && (
                    <div className="mt-2 p-2 rounded bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 font-mono">
                      {typeof step.details === 'object' ? JSON.stringify(step.details, null, 2) : step.details}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

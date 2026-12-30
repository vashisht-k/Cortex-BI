import React from 'react';
import { Cpu, CheckCircle2, Clock, GitBranch, Sparkles, Target, ArrowRight } from 'lucide-react';

export default function TermTwoRoadmapTab() {
  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-teal-400" />
          <h2 className="text-lg font-bold text-white">Project Implementation Roadmap (Term-I vs Term-II)</h2>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          In accordance with the official University of Mumbai Major Project Synopsis (Table 4.2), this working prototype completes the <strong>Term-I Core Milestones</strong> (70% Phase), reserving advanced ML model training and hyperparameter search for Term-II.
        </p>
      </div>

      {/* Term-I vs Term-II Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Term-I Completed Card */}
        <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold px-3 py-1 rounded-bl-xl border-l border-b border-emerald-500/30">
            COMPLETED (TERM-I)
          </div>
          
          <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            Core Multi-Agent Architecture
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Delivered end-to-end autonomous agent workflow and responsive web interface.
          </p>

          <div className="space-y-2.5 text-xs text-slate-300">
            {[
              "Data Ingestion Module (CSV, Excel, Tally XML, SQL Connectors)",
              "Automated Data Quality & Cleaning Agent (Nulls, Duplicates, IQR Outliers)",
              "Manager Agent for Task Planning & Natural Language Query Routing",
              "Exploratory & Statistical Analysis Agent (Correlations & Distributions)",
              "Dynamic Visualization Agent (Recharts Area, Bar, Scatter, Donut)",
              "Validation Agent with Self-Correction Feedback Loop",
              "Executive Report Synthesis Agent & PDF/Markdown Exporter",
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-2 bg-slate-800/40 p-2.5 rounded-lg border border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Term-II Planned Card */}
        <div className="bg-slate-900 border border-teal-500/30 rounded-2xl p-6 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 bg-teal-500/20 text-teal-300 font-mono text-[10px] font-bold px-3 py-1 rounded-bl-xl border-l border-b border-teal-500/30">
            PLANNED (TERM-II)
          </div>

          <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1">
            <Clock className="w-5 h-5 text-teal-400" />
            Predictive ML & Forecasting Engine
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Scheduled for Semester VIII development and quantitative experimental benchmark.
          </p>

          <div className="space-y-2.5 text-xs text-slate-300">
            {[
              "Automated Task Classification: Regression vs Multi-class Classification",
              "Automated ML Training: Random Forest, Gradient Boosting, Logistic Regression",
              "Predictive Evaluation Metrics: Accuracy, Precision, Recall, F1, MAE, RMSE, R²",
              "Feature Importance Extraction & SHAP Interpretability Values",
              "What-If Scenario Simulation Studio for Non-Technical Users",
              "Time-Series Forecasting Models (ARIMA / Exponential Smoothing)",
              "Final Comparative Performance Benchmarking against InfiAgent & Data Interpreter",
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-2 bg-slate-800/40 p-2.5 rounded-lg border border-slate-800 text-slate-400">
                <Target className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Project Synopsis Reference */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
        <span>Project: <strong>Multi Agent Data Analysis</strong> | B.E. (AIML) 2026-27 | Shivajirao S. Jondhale College of Engineering</span>
        <span className="font-mono text-teal-400">Guide: Prof. Rashmi Mahajan</span>
      </div>
    </div>
  );
}

import React from 'react';
import { BarChart3, TrendingUp, Shuffle, Percent, Info } from 'lucide-react';

export default function AnalyticsTab({ analysisData }) {
  const summaryStats = analysisData?.summary_statistics?.numerical_summary || {};
  const catSummary = analysisData?.summary_statistics?.categorical_summary || {};
  const topCorrs = analysisData?.correlations?.top_correlations || [];

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">Exploratory & Statistical Profiling</h2>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Automated statistical summaries, distribution skewness metrics, and multi-variable Pearson correlation coefficients.
        </p>
      </div>

      {/* Top Correlations Cards */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-teal-400" />
            <h3 className="text-sm font-semibold text-white">Leading Pearson Correlation Drivers</h3>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">Range: -1.0 (Inverse) to +1.0 (Direct)</span>
        </div>

        {topCorrs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {topCorrs.map((pair, idx) => {
              const isPositive = pair.correlation >= 0;
              const strength = Math.abs(pair.correlation);
              const badgeColor = strength > 0.7 
                ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" 
                : strength > 0.4 
                ? "text-teal-400 bg-teal-500/10 border-teal-500/30" 
                : "text-amber-400 bg-amber-500/10 border-amber-500/30";

              return (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] uppercase font-mono text-slate-400">Pair #{idx + 1}</span>
                      <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
                        {pair.correlation > 0 ? `+${pair.correlation}` : pair.correlation}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-200 truncate">{pair.col1}</p>
                    <p className="text-xs text-slate-400 truncate">vs {pair.col2}</p>
                  </div>
                  <div className="mt-3 w-full bg-slate-700/50 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isPositive ? 'bg-teal-400' : 'bg-rose-400'}`}
                      style={{ width: `${strength * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-500">Not enough numerical variables present for correlation matrix computation.</p>
        )}
      </div>

      {/* Numerical Feature Statistics Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800">
          <h3 className="font-semibold text-sm text-white">Parametric Distribution Metrics (Numerical Variables)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse font-mono">
            <thead className="bg-slate-800/80 text-slate-300 uppercase">
              <tr>
                <th className="py-2.5 px-4 border-b border-slate-700">Feature</th>
                <th className="py-2.5 px-4 border-b border-slate-700">Mean</th>
                <th className="py-2.5 px-4 border-b border-slate-700">Std Dev</th>
                <th className="py-2.5 px-4 border-b border-slate-700">Min</th>
                <th className="py-2.5 px-4 border-b border-slate-700">25%</th>
                <th className="py-2.5 px-4 border-b border-slate-700">Median (50%)</th>
                <th className="py-2.5 px-4 border-b border-slate-700">75%</th>
                <th className="py-2.5 px-4 border-b border-slate-700">Max</th>
                <th className="py-2.5 px-4 border-b border-slate-700">Skewness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {Object.entries(summaryStats).map(([col, stats]) => (
                <tr key={col} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 font-semibold text-teal-300 font-sans">{col}</td>
                  <td className="py-2.5 px-4">{stats.mean}</td>
                  <td className="py-2.5 px-4">{stats.std}</td>
                  <td className="py-2.5 px-4">{stats.min}</td>
                  <td className="py-2.5 px-4">{stats["25%"]}</td>
                  <td className="py-2.5 px-4 text-emerald-400 font-bold">{stats["50%"]}</td>
                  <td className="py-2.5 px-4">{stats["75%"]}</td>
                  <td className="py-2.5 px-4">{stats.max}</td>
                  <td className="py-2.5 px-4">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                      Math.abs(stats.skew) > 1 ? "bg-amber-500/20 text-amber-300" : "bg-slate-800 text-slate-400"
                    }`}>
                      {stats.skew}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Categorical Feature Profiles */}
      {Object.keys(catSummary).length > 0 && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-white mb-4">Categorical Cardinality & Top Frequencies</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(catSummary).map(([col, data]) => (
              <div key={col} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-200">{col}</h4>
                  <span className="text-[10px] text-teal-400 font-mono bg-teal-500/10 border border-teal-500/20 px-1.5 py-0.5 rounded">
                    {data.unique_values} unique
                  </span>
                </div>
                <div className="space-y-1.5 font-mono text-xs text-slate-300 mt-2">
                  {Object.entries(data.top_categories || {}).map(([val, cnt]) => (
                    <div key={val} className="flex justify-between py-0.5 border-b border-slate-800/80">
                      <span className="truncate max-w-[160px] text-slate-400 font-sans">{val}</span>
                      <span className="font-semibold text-slate-200">{cnt}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

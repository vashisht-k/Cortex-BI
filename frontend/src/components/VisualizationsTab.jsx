import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { PieChart as PieIcon, LineChart as LineIcon, BarChart2, Layers } from 'lucide-react';

const COLORS = ['#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700/80 p-2.5 rounded-lg shadow-xl text-xs font-mono">
        <p className="text-slate-400 font-sans mb-1 font-semibold">{label}</p>
        {payload.map((item, idx) => (
          <p key={idx} style={{ color: item.color || '#14b8a6' }}>
            <span className="font-sans text-slate-300">{item.name || item.dataKey}: </span>
            <strong>{typeof item.value === 'number' ? item.value.toLocaleString() : item.value}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function VisualizationsTab({ visualizationData }) {
  const charts = visualizationData?.charts || [];

  if (charts.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500 text-xs">
        No visual charts synthesized yet. Run the pipeline or click "Execute Visualization Agent".
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-bold text-white">Interactive Visual Analytics Suite</h2>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Synthesized by the Visualization Agent based on statistical distribution, dimension cardinalities, and time attributes.
        </p>
      </div>

      {/* Dynamic Grid of Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {charts.map((chart, idx) => {
          return (
            <div key={chart.id || idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
              <div className="mb-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-100">{chart.title}</h3>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-teal-400 border border-slate-700">
                    {chart.type}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{chart.description}</p>
              </div>

              {/* Chart Render */}
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {chart.type === 'area' ? (
                    <AreaChart data={chart.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id={`grad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={chart.color || "#3b82f6"} stopOpacity={0.4} />
                          <stop offset="95%" stopColor={chart.color || "#3b82f6"} stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey={chart.xAxis} stroke="#64748b" tick={{ fontSize: 10 }} />
                      <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey={chart.dataKey} stroke={chart.color || "#3b82f6"} fill={`url(#grad-${idx})`} strokeWidth={2} />
                    </AreaChart>
                  ) : chart.type === 'bar' ? (
                    <BarChart data={chart.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey={chart.xAxis} stroke="#64748b" tick={{ fontSize: 10 }} />
                      <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey={chart.dataKey} fill={chart.color || "#10b981"} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  ) : chart.type === 'donut' ? (
                    <PieChart>
                      <Pie
                        data={chart.data}
                        dataKey={chart.dataKey}
                        nameKey={chart.xAxis}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                      >
                        {chart.data.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                    </PieChart>
                  ) : chart.type === 'scatter' ? (
                    <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey={chart.xAxis} name={chart.xAxis} stroke="#64748b" tick={{ fontSize: 10 }} />
                      <YAxis dataKey={chart.dataKey} name={chart.dataKey} stroke="#64748b" tick={{ fontSize: 10 }} />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                      <Scatter data={chart.data} fill={chart.color || "#f59e0b"} />
                    </ScatterChart>
                  ) : (
                    /* Default Histogram / Bar */
                    <BarChart data={chart.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey={chart.xAxis} stroke="#64748b" tick={{ fontSize: 10 }} />
                      <YAxis stroke="#64748b" tick={{ fontSize: 10 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey={chart.dataKey} fill={chart.color || "#ec4899"} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

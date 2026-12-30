import React, { useState } from 'react';
import { Search, Hash, Type, Calendar, CheckSquare, Layers } from 'lucide-react';

export default function DataPreviewTab({ currentData }) {
  const [searchTerm, setSearchTerm] = useState('');

  if (!currentData || !currentData.preview) {
    return (
      <div className="text-center py-16 text-slate-500 text-xs">
        No dataset currently loaded. Please upload a file or choose a sample dataset.
      </div>
    );
  }

  const { dataset_name, total_rows, total_columns, columns, column_types, null_counts, preview } = currentData;

  const filteredPreview = preview.filter(row => {
    if (!searchTerm) return true;
    return Object.values(row).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] text-slate-400 font-medium">Dataset Identifier</span>
          <p className="text-sm font-bold text-white truncate mt-1">{dataset_name}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] text-slate-400 font-medium">Total Rows</span>
          <p className="text-xl font-bold text-teal-400 mt-1">{total_rows.toLocaleString()}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] text-slate-400 font-medium">Total Features / Dimensions</span>
          <p className="text-xl font-bold text-cyan-400 mt-1">{total_columns}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] text-slate-400 font-medium">Null Cell Count</span>
          <p className="text-xl font-bold text-amber-400 mt-1">
            {Object.values(null_counts || {}).reduce((a, b) => a + b, 0)}
          </p>
        </div>
      </div>

      {/* Columns & Types Badges */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">Feature Schema & Data Types</h3>
        <div className="flex flex-wrap gap-2">
          {columns.map(col => {
            const dtype = column_types?.[col] || "string";
            const nulls = null_counts?.[col] || 0;
            return (
              <div key={col} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700/80 text-xs">
                <span className="font-medium text-slate-200">{col}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-teal-400 border border-slate-700">
                  {dtype}
                </span>
                {nulls > 0 && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    {nulls} null
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Table Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm text-white">Tabular Record View</h3>
            <span className="text-xs text-slate-500 font-mono">
              (Displaying {filteredPreview.length} preview rows)
            </span>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search records..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-[500px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-800/80 text-slate-300 uppercase font-mono sticky top-0 backdrop-blur z-10">
              <tr>
                <th className="py-2.5 px-4 border-b border-slate-700 w-12 text-slate-500">#</th>
                {columns.map(col => (
                  <th key={col} className="py-2.5 px-4 border-b border-slate-700 font-medium whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-mono text-slate-300">
              {filteredPreview.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-4 text-slate-500">{idx + 1}</td>
                  {columns.map(col => (
                    <td key={col} className="py-2.5 px-4 whitespace-nowrap max-w-[200px] truncate">
                      {row[col] !== null && row[col] !== undefined ? String(row[col]) : (
                        <span className="text-rose-400 italic">null</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

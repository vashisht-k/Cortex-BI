import React, { useState, useMemo } from 'react';
import { 
  Compass, 
  Search, 
  Download, 
  BarChart, 
  Hash, 
  Type, 
  Calendar, 
  DollarSign
} from 'lucide-react';
import { Dataset, DatasetColumn } from '../types';

interface DataExplorerProps {
  activeDataset: Dataset;
  activeCohort: string;
  onInvestigateColumn: (col: DatasetColumn) => void;
}

export const DataExplorer: React.FC<DataExplorerProps> = ({
  activeDataset,
  activeCohort,
  onInvestigateColumn
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedColumn, setSelectedColumn] = useState<DatasetColumn | null>(activeDataset.columns.length > 0 ? activeDataset.columns[0] : null);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  React.useEffect(() => {
    if (activeDataset.columns.length > 0 && !selectedColumn) {
      setSelectedColumn(activeDataset.columns[0]);
    }
  }, [activeDataset, selectedColumn]);

  const filteredRows = useMemo(() => {
    return activeDataset.sampleRows.filter((row) => {
      if (!searchTerm) return true;
      return Object.values(row).some((val) => 
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [activeDataset, searchTerm]);

  const sortedRows = useMemo(() => {
    let sortableItems = [...filteredRows];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredRows, sortConfig]);

  const handleSort = (colName: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === colName && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: colName, direction });
  };

  const renderTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'integer':
      case 'float':
      case 'numeric':
      case 'number':
        return <Hash className="w-3 h-3 text-slate-500" />;
      case 'currency':
        return <DollarSign className="w-3 h-3 text-emerald-600" />;
      case 'date':
      case 'datetime':
        return <Calendar className="w-3 h-3 text-amber-600" />;
      default:
        return <Type className="w-3 h-3 text-blue-600" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Top Toolbar */}
      <div className="p-3.5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center space-x-2.5">
          <div className="flex items-center space-x-1.5">
            <Compass className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">Vector Data Grid</h2>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
            {activeDataset.rowCount.toLocaleString()} records â€¢ {activeDataset.columnCount} attributes
          </span>
          {activeCohort !== 'All Orders' && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
              Cohort: {activeCohort}
            </span>
          )}
        </div>

        {/* Search & Export */}
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter table values..."
              className="bg-slate-50 text-xs text-slate-800 placeholder-slate-400 pl-8 pr-3 py-1.5 rounded border border-slate-300 focus:border-blue-600 focus:bg-white focus:outline-none w-56"
            />
          </div>

          <button
            onClick={() => {
              const csv = JSON.stringify(activeDataset.sampleRows, null, 2);
              const blob = new Blob([csv], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${activeDataset.name}_sample.json`;
              a.click();
            }}
            className="px-2.5 py-1.5 rounded bg-white hover:bg-slate-50 text-slate-700 text-xs border border-slate-300 flex items-center space-x-1 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export View</span>
          </button>
        </div>
      </div>

      {/* Grid + Column Profiler */}
      <div className="flex-1 flex overflow-hidden">
        {/* Table View */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10 select-none">
                <tr>
                  <th className="py-2.5 px-3 text-[10px] font-mono uppercase text-slate-400 w-10 text-center">#</th>
                  {activeDataset.columns.map((col) => {
                    const isSelected = selectedColumn?.name === col.name;
                    return (
                      <th
                        key={col.name}
                        onClick={() => {
                          setSelectedColumn(col);
                          handleSort(col.name);
                        }}
                        className={`py-2 px-3 text-[11px] font-semibold cursor-pointer border-r border-slate-200 transition-colors ${
                          isSelected
                            ? 'bg-blue-50 text-blue-800'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between space-x-1.5">
                          <div className="flex items-center space-x-1.5 truncate">
                            {renderTypeIcon(col.type)}
                            <span className="truncate">{col.name}</span>
                            {sortConfig?.key === col.name && (
                              <span className="text-[10px] ml-1">{sortConfig.direction === 'asc' ? 'â†‘' : 'â†“'}</span>
                            )}
                          </div>
                          <span className="text-[9px] font-mono text-slate-400 font-normal">{col.type.slice(0, 3)}</span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px] text-slate-700">
                {sortedRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2 px-3 text-center text-slate-400 text-[10px]">{idx + 1}</td>
                    {activeDataset.columns.map((col) => {
                      const val = row[col.name];
                      const isSelectedCol = selectedColumn?.name === col.name;
                      return (
                        <td
                          key={col.name}
                          className={`py-2 px-3 truncate max-w-xs border-r border-slate-100 ${
                            isSelectedCol ? 'bg-blue-50/50 font-medium text-slate-900' : ''
                          }`}
                        >
                          {val != null && val !== ''
                            ? typeof val === 'number'
                              ? Number.isInteger(val)
                                ? val.toLocaleString()
                                : val.toFixed(2)
                              : String(val)
                            : '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="h-9 border-t border-slate-200 bg-slate-50 px-4 flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono text-[11px]">Showing 1 to {sortedRows.length} of {activeDataset.rowCount.toLocaleString()} items</span>
            <span className="font-mono text-[11px]">Page 1</span>
          </div>
        </div>

        {/* Right Profiler */}
        <div className="w-80 border-l border-slate-200 bg-slate-50 flex flex-col p-4 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div className="flex items-center space-x-1.5">
              <BarChart className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-semibold text-slate-900">Column Profiler</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Statistical Summary</span>
          </div>

          {selectedColumn ? (
            <div className="space-y-3.5">
              <div className="p-2.5 rounded bg-white border border-slate-200 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-slate-900">{selectedColumn.name}</span>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {selectedColumn.type}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {selectedColumn.description || 'No description available'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-[9px] text-slate-400 block font-sans">NULL %</span>
                  <span className="text-slate-900 font-bold">{selectedColumn.nullPct * 100}%</span>
                </div>
                <div className="p-2 rounded bg-white border border-slate-200">
                  <span className="text-[9px] text-slate-400 block font-sans">UNIQUE VALS</span>
                  <span className="text-blue-700 font-bold">{selectedColumn.uniqueValues?.toLocaleString() ?? '—'}</span>
                </div>
                {selectedColumn.min !== undefined && (
                  <div className="p-2 rounded bg-white border border-slate-200">
                    <span className="text-[9px] text-slate-400 block font-sans">MIN</span>
                    <span className="text-slate-800 font-bold">
                      {selectedColumn.type === 'currency' ? `$${selectedColumn.min.toLocaleString()}` : selectedColumn.min}
                    </span>
                  </div>
                )}
                {selectedColumn.max !== undefined && (
                  <div className="p-2 rounded bg-white border border-slate-200">
                    <span className="text-[9px] text-slate-400 block font-sans">MAX</span>
                    <span className="text-slate-800 font-bold">
                      {selectedColumn.type === 'currency' ? `$${selectedColumn.max.toLocaleString()}` : selectedColumn.max}
                    </span>
                  </div>
                )}
                {selectedColumn.mean !== undefined && (
                  <div className="p-2 rounded bg-white border border-slate-200">
                    <span className="text-[9px] text-slate-400 block font-sans">MEAN (AVG)</span>
                    <span className="text-emerald-700 font-bold">
                      {selectedColumn.type === 'currency' ? `$${selectedColumn.mean.toLocaleString()}` : selectedColumn.mean}
                    </span>
                  </div>
                )}
                {selectedColumn.median !== undefined && (
                  <div className="p-2 rounded bg-white border border-slate-200">
                    <span className="text-[9px] text-slate-400 block font-sans">MEDIAN (P50)</span>
                    <span className="text-slate-800 font-bold">
                      {selectedColumn.type === 'currency' ? `$${selectedColumn.median.toLocaleString()}` : selectedColumn.median}
                    </span>
                  </div>
                )}
              </div>

              {selectedColumn.distribution && (
                <div className="p-3 rounded bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>Histogram Distribution (8 Bins)</span>
                    <span className="font-mono">Kernel Density</span>
                  </div>
                  <div className="h-16 flex items-end justify-between gap-1 pt-1">
                    {selectedColumn.distribution.map((val, idx) => {
                      const max = Math.max(...selectedColumn.distribution!);
                      const heightPct = max > 0 ? (val / max) * 100 : 0;
                      return (
                        <div
                          key={idx}
                          className="flex-1 bg-blue-500 hover:bg-blue-600 transition-colors rounded-t cursor-pointer"
                          style={{ height: `${heightPct}%` }}
                          title={`Freq: ${val}`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                onClick={() => onInvestigateColumn(selectedColumn)}
                className="w-full py-1.5 px-3 rounded bg-white hover:bg-slate-100 text-blue-700 border border-slate-300 text-xs font-medium transition-colors"
              >
                Run Outlier Detection
              </button>
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-400">
              Click any column header to view statistics.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

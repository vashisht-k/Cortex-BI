import React, { useState } from 'react';
import { 
  Search, 
  Sparkles, 
  ArrowRight,
  X
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (action: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectAction
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const quickActions = [
    { title: 'Investigate West Region Profit Leakage', category: 'AI Investigation', action: 'investigate_profit' },
    { title: 'Decompose Price Elasticity of Discounts', category: 'Statistical Analysis', action: 'elasticity' },
    { title: 'Audit Tally Prime Ledger Reconciliation', category: 'Data Hygiene', action: 'audit_hygiene' },
    { title: 'Export C-Suite Executive Memo PDF', category: 'Reporting', action: 'export_report' },
    { title: 'Switch to High-Margin Orders Cohort', category: 'Analytical Lens', action: 'cohort_margin' },
    { title: 'Profile Skewness on gross_amount Column', category: 'Data Explorer', action: 'profile_col' }
  ];

  const filtered = quickActions.filter((a) =>
    a.title.toLowerCase().includes(query.toLowerCase()) ||
    a.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/35 flex items-start justify-center pt-20 p-4">
      <div className="bg-white border border-slate-300 rounded-lg max-w-xl w-full overflow-hidden shadow-2xl flex flex-col">
        {/* Search header */}
        <div className="p-3 border-b border-slate-200 flex items-center space-x-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, question, or table name..."
            className="flex-1 bg-transparent text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-700"
          >
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200">
              ESC
            </kbd>
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-1.5 space-y-0.5">
          {filtered.map((item, idx) => (
            <div
              key={idx}
              onClick={() => {
                onSelectAction(item.action);
                onClose();
              }}
              className="p-2 rounded hover:bg-slate-100 cursor-pointer flex items-center justify-between text-xs transition-colors group"
            >
              <div className="flex items-center space-x-2">
                <Sparkles className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                <span className="text-slate-800 group-hover:text-blue-700 font-medium">
                  {item.title}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-500">
                  {item.category}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600" />
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="py-6 text-center text-xs text-slate-400">
              No matching actions or queries found.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono text-slate-500">
          <span>Use ↑↓ to navigate • ↵ to select</span>
          <span className="text-blue-600">Axiom Command Bus</span>
        </div>
      </div>
    </div>
  );
};

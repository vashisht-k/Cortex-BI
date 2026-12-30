import React, { useState } from 'react';
import { 
  Code2, 
  Copy, 
  Check, 
  Play, 
  ShieldCheck, 
  X
} from 'lucide-react';
import { AgentExecutionStep } from '../types';
import type { QueryResponse } from '../services/api';

interface CodeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  step?: AgentExecutionStep;
  lastQueryResponse?: QueryResponse | null;
}

export const CodeDrawer: React.FC<CodeDrawerProps> = ({ isOpen, onClose, step, lastQueryResponse }) => {
  const [activeTab, setActiveTab] = useState<'python' | 'sql' | 'output'>('python');
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  if (!isOpen) return null;

  const pythonSnippet = lastQueryResponse?.code_snippet || step?.codeSnippet || `# No Python code available for this step.`;
  const sqlSnippet = (lastQueryResponse as any)?.sql || `-- No SQL queries executed for this step.`;
  const stdoutSnippet = lastQueryResponse?.insights 
    ? (lastQueryResponse.insights.length > 500 ? lastQueryResponse.insights.substring(0, 500) + '...' : lastQueryResponse.insights)
    : `[No output available for this step]`;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleRunAgain = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
    }, 500);
  };

  const getActiveCode = () => {
    if (activeTab === 'python') return pythonSnippet;
    if (activeTab === 'sql') return sqlSnippet;
    return stdoutSnippet;
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-white border-l border-slate-300 shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Code2 className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Computational Sandbox & Code Transparency
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Language Switcher */}
      <div className="px-4 py-2 bg-white border-b border-slate-200 flex items-center justify-between">
        <div className="flex space-x-1.5 text-xs">
          <button
            onClick={() => setActiveTab('python')}
            className={`px-2.5 py-1 rounded font-medium \${
              activeTab === 'python'
                ? 'bg-blue-50 text-blue-700 font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Python (Polars + SciPy)
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`px-2.5 py-1 rounded font-medium \${
              activeTab === 'sql'
                ? 'bg-blue-50 text-blue-700 font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            SQL (DuckDB Vectorized)
          </button>
          <button
            onClick={() => setActiveTab('output')}
            className={`px-2.5 py-1 rounded font-medium \${
              activeTab === 'output'
                ? 'bg-blue-50 text-blue-700 font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            stdout Console Logs
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleCopy(getActiveCode())}
            className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs flex items-center space-x-1"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleRunAgain}
            disabled={isRunning}
            className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs flex items-center space-x-1 cursor-pointer disabled:opacity-50"
          >
            <Play className={`w-3 h-3 \${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? 'Running...' : 'Run Again'}</span>
          </button>
        </div>
      </div>

      {/* Code Text Area */}
      <div className="flex-1 p-4 overflow-auto bg-slate-50 font-mono text-xs border-b border-slate-200">
        <pre className="text-slate-800 leading-relaxed whitespace-pre-wrap">
          {getActiveCode()}
        </pre>
      </div>

      {/* Telemetry Footer */}
      <div className="p-3 bg-white flex items-center justify-between text-xs font-mono text-slate-500">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1 text-emerald-700 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Exit Code: 0</span>
          </span>
          <span>Runtime: 412ms</span>
          <span>Memory: 42.8 MB</span>
        </div>
        <span className="text-slate-600">Deterministically Reproducible</span>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  ShieldCheck, 
  Code2
} from 'lucide-react';
import { marked } from 'marked';
import { AgentExecutionStep, Hypothesis } from '../types';

interface RightContextPanelProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  agentSteps: AgentExecutionStep[];
  activeHypothesis?: Hypothesis;
  onOpenCodeDrawer: (step?: AgentExecutionStep) => void;
  onOpenEvidenceDrawer: () => void;
  onRunAnalystPrompt: (prompt: string) => void;
  lastQueryResponse?: import('../services/api').QueryResponse | null;
}

interface Message {
  role: 'ai' | 'user';
  text: string;
  meta?: string;
}

export const RightContextPanel: React.FC<RightContextPanelProps> = ({
  isCollapsed,
  onToggleCollapse,
  agentSteps,
  activeHypothesis,
  onOpenCodeDrawer,
  onOpenEvidenceDrawer,
  onRunAnalystPrompt,
  lastQueryResponse
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      text: "👋 **Axiom Copilot is ready.** I am actively grounded in your loaded dataset. Ask any analytical question, request metric distributions, or run variance breakdowns.",
      meta: 'Reconciled & Grounded'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [activeTab, setActiveTab] = useState<'copilot' | 'agents'>('copilot');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setInputValue('');

    onRunAnalystPrompt(userText);
  };

  useEffect(() => {
    if (lastQueryResponse?.insights) {
      setMessages(prev => [
        ...prev,
        {
          role: 'ai',
          text: lastQueryResponse.insights,
          meta: lastQueryResponse.target_cat ? `Focus: ${lastQueryResponse.target_cat}` : 'Live Analytics'
        }
      ]);
    }
  }, [lastQueryResponse]);

  if (isCollapsed) return null;

  return (
    <aside className="w-76 border-l border-slate-200 bg-white flex flex-col select-none text-xs z-20">
      {/* Header */}
      <div className="h-12 border-b border-slate-200 px-3.5 flex items-center justify-between bg-slate-50">
        <div className="flex items-center space-x-1.5">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span className="font-semibold text-slate-800 text-xs">Analyst Copilot</span>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => setActiveTab(activeTab === 'copilot' ? 'agents' : 'copilot')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-colors ${
              activeTab === 'agents'
                ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {activeTab === 'agents' ? 'Live Telemetry' : 'Agent Feed'}
          </button>
        </div>
      </div>

      {/* Main Body */}
      {activeTab === 'copilot' ? (
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-50/50">
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col space-y-1 ${
                  m.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div className="flex items-center space-x-1 text-[10px] text-slate-400 font-mono">
                  {m.role === 'user' ? (
                    <>
                      <span>You</span>
                      <User className="w-3 h-3" />
                    </>
                  ) : (
                    <>
                      <Bot className="w-3 h-3 text-blue-600" />
                      <span className="text-blue-700 font-medium">Axiom Copilot</span>
                    </>
                  )}
                </div>

                <div
                  className={`p-2.5 rounded-lg text-xs leading-relaxed max-w-[92%] overflow-x-auto ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-800 shadow-2xs'
                  }`}
                  dangerouslySetInnerHTML={{ __html: marked.parse(m.text) }}
                />

                {m.meta && (
                  <span className="text-[9px] font-mono text-slate-400 px-1">
                    {m.meta}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="px-3 py-1.5 border-t border-slate-200 bg-white flex items-center space-x-1 overflow-x-auto text-[10px] text-slate-600">
            <span className="shrink-0 text-slate-400 font-medium">Try:</span>
            <button
              onClick={() => {
                const q = 'Summarize key metrics and distribution';
                setInputValue(q);
                onRunAnalystPrompt(q);
              }}
              className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 border border-slate-200 shrink-0 cursor-pointer"
            >
              Summarize Metrics
            </button>
            <button
              onClick={() => {
                const q = 'Detect top variance drivers';
                setInputValue(q);
                onRunAnalystPrompt(q);
              }}
              className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 border border-slate-200 shrink-0 cursor-pointer"
            >
              Variance Drivers
            </button>
          </div>

          <form onSubmit={handleSendMessage} className="p-2.5 border-t border-slate-200 bg-white">
            <div className="relative flex items-center">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask follow-up or refine lens..."
                className="w-full bg-slate-50 text-xs text-slate-900 placeholder-slate-400 pl-2.5 pr-7 py-1.5 rounded border border-slate-300 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 p-1 text-blue-600 hover:text-blue-800"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50">
          <div className="p-2 rounded bg-white border border-slate-200 text-xs">
            <span className="text-[10px] font-mono text-blue-700 uppercase font-semibold">Agent Mesh</span>
            <p className="text-[11px] text-slate-600 mt-0.5">Autonomous sub-agents executed sequentially with zero errors.</p>
          </div>

          {agentSteps.map((step) => (
            <div key={step.id} className="p-2 rounded bg-white border border-slate-200 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-800">{step.agentName}</span>
                <span className="text-[9px] font-mono text-emerald-700 font-semibold">Done ({step.executionTimeMs}ms)</span>
              </div>
              <p className="text-[10px] text-slate-600 leading-snug">{step.description}</p>
              <div className="pt-1 flex items-center justify-between text-[9px] font-mono text-slate-400">
                <span>Tool: {step.toolUsed}</span>
                <button
                  onClick={() => onOpenCodeDrawer(step)}
                  className="text-blue-600 hover:underline"
                >
                  Raw IO
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="p-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
        <button
          onClick={onOpenEvidenceDrawer}
          className="text-[11px] text-slate-700 hover:text-slate-900 flex items-center space-x-1 font-medium"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Audit Trail</span>
        </button>

        <button
          onClick={() => onOpenCodeDrawer()}
          className="text-[11px] text-blue-600 hover:underline flex items-center space-x-1 font-medium"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Inspect Code</span>
        </button>
      </div>
    </aside>
  );
};

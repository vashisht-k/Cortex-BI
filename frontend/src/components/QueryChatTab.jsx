import React, { useState } from 'react';
import { Send, Bot, User, Sparkles, CornerDownLeft, RefreshCw, HelpCircle } from 'lucide-react';
import { runNaturalLanguageQuery } from '../api';

export default function QueryChatTab({ onRunQuery }) {
  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your Multi-Agent Data Analyst. You can ask any natural language question about your dataset (e.g. key revenue drivers, margin variations by category, anomaly detection, or statistical trends).',
      model: 'Autonomous Engine'
    }
  ]);
  const [loading, setLoading] = useState(false);

  const samplePrompts = [
    "What are the top 3 product categories driving overall sales?",
    "Analyze the relationship between discounts and profit margins.",
    "Which region or customer segment yields the highest return rate?",
    "Identify any statistical anomalies or outliers in this dataset."
  ];

  const handleSubmit = async (queryText) => {
    const q = (queryText || inputQuery).trim();
    if (!q || loading) return;

    const userMsg = { role: 'user', content: q };
    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setLoading(true);

    try {
      const res = await runNaturalLanguageQuery(q);
      const assistantMsg = {
        role: 'assistant',
        content: res.insights || "Analysis complete.",
        model: res.model_used || "OpenRouter AI"
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `⚠️ Error executing query: ${err.message}`,
          model: 'System Error'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-teal-400" />
          <h2 className="text-lg font-bold text-white">Natural Language Data Intelligence</h2>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Query your data conversationally without writing Python or SQL code. The Manager Agent interprets your question, coordinates calculations, and synthesizes answers.
        </p>

        {/* Prompt Suggestions */}
        <div className="mt-4 flex flex-wrap gap-2">
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSubmit(p)}
              disabled={loading}
              className="text-left px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-xs text-slate-300 hover:text-teal-300 transition-all"
            >
              💡 {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col h-[520px]">
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((m, idx) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={idx}
                className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isUser ? 'bg-teal-500 text-slate-950 font-bold' : 'bg-slate-800 border border-slate-700 text-teal-400'
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div className={`rounded-2xl p-4 text-xs leading-relaxed ${
                  isUser
                    ? 'bg-teal-500/10 border border-teal-500/30 text-teal-100'
                    : 'bg-slate-800/60 border border-slate-700/60 text-slate-200'
                }`}>
                  <div className="whitespace-pre-wrap">{m.content}</div>
                  {!isUser && m.model && (
                    <div className="mt-3 pt-2 border-t border-slate-700/40 text-[10px] text-slate-500 font-mono flex items-center justify-between">
                      <span>Inference: {m.model}</span>
                      <span className="text-teal-400 font-sans">Multi-Agent Grounded</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 max-w-xl">
              <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 text-teal-400 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 text-xs text-teal-300 flex items-center gap-2 animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-400" />
                <span>Manager Agent is querying analytical data & synthesizing insight...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-slate-950 border-t border-slate-800">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask a question about your data (e.g. Which region produces highest margins?)..."
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all"
            />
            <button
              type="submit"
              disabled={loading || !inputQuery.trim()}
              className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-semibold text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-teal-500/20"
            >
              <span>Ask</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

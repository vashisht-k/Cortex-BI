import React, { useState } from 'react';
import { X, UploadCloud, Database, FileSpreadsheet, Server, Globe, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { uploadDataset, loadSampleDataset, connectSQL, connectTallyLive, connectCloudURL } from '../api';

export default function ConnectorsModal({ isOpen, onClose, onDatasetLoaded }) {
  const [activeSubTab, setActiveSubTab] = useState('samples');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  // SQL form state
  const [sqlConn, setSqlConn] = useState('sqlite:///./backend/data/samples/sample.db');
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM sales_data LIMIT 100;');

  // Tally state
  const [tallyHost, setTallyHost] = useState('http://localhost:9000');

  // Cloud URL state
  const [cloudUrl, setCloudUrl] = useState('');

  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await uploadDataset(file);
      setStatusMessage(res.message);
      onDatasetLoaded();
      setTimeout(onClose, 1200);
    } catch (err) {
      setErrorMessage(err.message || "Failed to upload dataset.");
    } finally {
      setLoading(false);
    }
  };

  const handleSampleLoad = async (sampleName) => {
    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await loadSampleDataset(sampleName);
      setStatusMessage(res.message);
      onDatasetLoaded();
      setTimeout(onClose, 1200);
    } catch (err) {
      setErrorMessage(err.message || "Failed to load sample dataset.");
    } finally {
      setLoading(false);
    }
  };

  const handleSQLSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await connectSQL(sqlConn, sqlQuery);
      setStatusMessage(res.message);
      onDatasetLoaded();
      setTimeout(onClose, 1200);
    } catch (err) {
      setErrorMessage(err.message || "SQL connection failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleTallySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await connectTallyLive(tallyHost);
      setStatusMessage(res.message);
      onDatasetLoaded();
      setTimeout(onClose, 1200);
    } catch (err) {
      setErrorMessage(err.message || "Failed to connect to Tally Gateway.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloudSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await connectCloudURL(cloudUrl);
      setStatusMessage(res.message);
      onDatasetLoaded();
      setTimeout(onClose, 1200);
    } catch (err) {
      setErrorMessage(err.message || "Failed to load cloud dataset.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-teal-400" />
            <h2 className="font-bold text-white text-base">SMB Data Connectors & Ingestion</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status feedback */}
        {statusMessage && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-teal-400" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Sub tabs */}
        <div className="flex border-b border-slate-800 px-6 pt-3 gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'samples', label: 'Sample Datasets', icon: FileSpreadsheet },
            { id: 'upload', label: 'Upload File', icon: UploadCloud },
            { id: 'tally', label: 'Tally ERP / Prime', icon: Server },
            { id: 'sql', label: 'SQL Database', icon: Database },
            { id: 'cloud', label: 'Google Sheets / URL', icon: Globe },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveSubTab(tab.id); setErrorMessage(null); setStatusMessage(null); }}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
                  activeSubTab === tab.id
                    ? 'border-teal-400 text-teal-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content area */}
        <div className="p-6">
          {/* Sample Datasets */}
          {activeSubTab === 'samples' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">Select a pre-loaded real-world dataset to test the multi-agent system instantly:</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => handleSampleLoad('ecommerce')}
                  disabled={loading}
                  className="flex flex-col text-left p-4 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 hover:border-teal-500/40 transition-all group"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-semibold text-sm text-slate-200 group-hover:text-teal-300">E-Commerce Retail Sales</span>
                    <span className="text-[10px] bg-teal-500/10 text-teal-400 border border-teal-500/20 px-1.5 py-0.5 rounded">40 Rows</span>
                  </div>
                  <p className="text-xs text-slate-400">Sales amounts, profit margins, discount %, product categories, return status.</p>
                </button>

                <button
                  onClick={() => handleSampleLoad('tally')}
                  disabled={loading}
                  className="flex flex-col text-left p-4 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 hover:border-teal-500/40 transition-all group"
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-semibold text-sm text-slate-200 group-hover:text-teal-300">Tally ERP Daybook Vouchers</span>
                    <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.5 rounded">Indian SMB</span>
                  </div>
                  <p className="text-xs text-slate-400">Voucher types (Sales, Purchase, Payment, Receipt), GST rates, Party ledgers, debits/credits.</p>
                </button>
              </div>
            </div>
          )}

          {/* File Upload */}
          {activeSubTab === 'upload' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">Upload your own business dataset in CSV, Excel (.xlsx/.xls), or Tally XML format:</p>
              <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-700 hover:border-teal-500/50 rounded-2xl cursor-pointer bg-slate-800/30 hover:bg-slate-800/50 transition-all">
                <UploadCloud className="w-10 h-10 text-teal-400 mb-2" />
                <span className="text-sm font-medium text-slate-200">Click or drag & drop file to upload</span>
                <span className="text-xs text-slate-500 mt-1">Supports CSV, Excel (.xlsx), and Tally Daybook (.xml)</span>
                <input type="file" accept=".csv,.xlsx,.xls,.xml" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          )}

          {/* Tally Connector */}
          {activeSubTab === 'tally' && (
            <form onSubmit={handleTallySubmit} className="space-y-4">
              <div className="p-3 rounded-lg bg-teal-500/5 border border-teal-500/20 text-xs text-teal-300">
                <strong>🇮🇳 Tally ERP 9 / TallyPrime Direct Gateway:</strong> Connects to Tally's native ODBC/XML HTTP interface running on your SMB server.
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Tally Gateway Host URL</label>
                <input
                  type="text"
                  value={tallyHost}
                  onChange={(e) => setTallyHost(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                  placeholder="http://localhost:9000"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">Ensure Tally is open and ODBC/Gateway server is enabled on port 9000.</span>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs transition-all flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Server className="w-4 h-4" />}
                Connect & Ingest Tally Vouchers
              </button>
            </form>
          )}

          {/* SQL Database */}
          {activeSubTab === 'sql' && (
            <form onSubmit={handleSQLSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">SQLAlchemy Connection URI</label>
                <input
                  type="text"
                  value={sqlConn}
                  onChange={(e) => setSqlConn(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-teal-500 font-mono"
                  placeholder="postgresql://user:pass@localhost:5432/dbname"
                />
                <span className="text-[11px] text-slate-500">Supports PostgreSQL, MySQL, SQLite, MSSQL</span>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">SQL Query to Extract</label>
                <textarea
                  rows={3}
                  value={sqlQuery}
                  onChange={(e) => setSqlQuery(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-teal-500 font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs transition-all flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                Run SQL Ingestion
              </button>
            </form>
          )}

          {/* Cloud Sheets / URL */}
          {activeSubTab === 'cloud' && (
            <form onSubmit={handleCloudSubmit} className="space-y-4">
              <p className="text-xs text-slate-400">Import directly from a published Google Sheet or public web CSV URL:</p>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Google Sheets or CSV Web URL</label>
                <input
                  type="url"
                  value={cloudUrl}
                  onChange={(e) => setCloudUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                  placeholder="https://docs.google.com/spreadsheets/d/... or https://raw.github.../data.csv"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs transition-all flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                Fetch Cloud Dataset
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}

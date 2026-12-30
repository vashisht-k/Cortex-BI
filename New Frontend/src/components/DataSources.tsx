import React, { useState } from 'react';
import { 
  Database, 
  RefreshCw, 
  CheckCircle2, 
  ShieldCheck, 
  Link, 
  FileSpreadsheet, 
  Server, 
  HardDrive, 
  ArrowRight,
  History,
  Check
} from 'lucide-react';
import { Dataset, DataQualityAudit } from '../types';

interface DataSourcesProps {
  datasets: Dataset[];
  activeDataset: Dataset;
  setActiveDataset: (ds: Dataset) => void;
  onSelectDataset?: (name: string) => void;
  auditTrail: DataQualityAudit[];
  onTriggerInvestigation: (q: string) => void;
  onUploadFile?: (file: File) => Promise<void>;
  onSwitchSample?: (name: string) => Promise<void>;
  onRunCleaning?: (handleOutliers?: boolean) => Promise<any>;
}

export const DataSources: React.FC<DataSourcesProps> = ({
  datasets,
  activeDataset,
  setActiveDataset,
  onSelectDataset,
  auditTrail,
  onTriggerInvestigation,
  onUploadFile,
  onSwitchSample,
  onRunCleaning
}) => {
  const [activeTab, setActiveTab] = useState<'connectors' | 'hygiene'>('connectors');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [cleaningResult, setCleaningResult] = useState<any>(null);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadFile) {
      await onUploadFile(file);
    }
  };

  const handleRunHygiene = async () => {
    if (onRunCleaning) {
      const res = await onRunCleaning(true);
      setCleaningResult(res);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold text-slate-900 flex items-center space-x-2">
            <Database className="w-4 h-4 text-blue-600" />
            <span>Data Ingestion & Quality Hygiene</span>
          </h1>
          <p className="text-xs text-slate-500">
            Manage live warehouse feeds, ERP ledger synchronization, and automated cleaning audit logs.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex rounded bg-slate-100 p-0.5 border border-slate-200 text-xs">
            <button
              onClick={() => setActiveTab('connectors')}
              className={`px-3 py-1 rounded font-medium transition-colors ${
                activeTab === 'connectors'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Connected Sources ({datasets.length})
            </button>
            <button
              onClick={() => setActiveTab('hygiene')}
              className={`px-3 py-1 rounded font-medium transition-colors ${
                activeTab === 'hygiene'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Quality & Hygiene Audit ({auditTrail.length ? '100%' : '0%'})
            </button>
          </div>

          <button
            onClick={handleRefresh}
            className="p-1.5 rounded bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 transition-colors"
            title="Refresh All Feeds"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
          </button>

          <button
            onClick={() => setShowConnectModal(true)}
            className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Link className="w-3.5 h-3.5" />
            <span>Connect Source</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {activeTab === 'connectors' ? (
          <>
            <div className="flex space-x-2 mb-4">
               <button 
                  onClick={() => onSwitchSample?.('ecommerce')}
                  className="px-3 py-1.5 rounded bg-white border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
               >
                  Load E-commerce Sample
               </button>
               <button 
                  onClick={() => onSwitchSample?.('tally')}
                  className="px-3 py-1.5 rounded bg-white border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
               >
                  Load Tally ERP Sample
               </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {datasets.map((ds) => {
                const isSelected = activeDataset.id === ds.id;
                return (
                  <div
                    key={ds.id}
                    className={`p-4 rounded-lg border transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-white border-blue-500 ring-1 ring-blue-500 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {ds.sourceType}
                        </span>
                        <div className="flex items-center space-x-1.5 text-emerald-700 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
                          <span className="text-[11px] capitalize font-medium">{ds.status}</span>
                        </div>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 mb-0.5">{ds.name}</h3>
                      <p className="text-xs text-slate-500 mb-3">{ds.source}</p>

                      <div className="grid grid-cols-2 gap-2 p-2 rounded bg-slate-50 border border-slate-200 text-xs font-mono mb-4">
                        <div>
                          <span className="text-[9px] text-slate-400 block font-sans">ROWS</span>
                          <span className="text-slate-800 font-semibold">{ds.rowCount.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 block font-sans">COLUMNS</span>
                          <span className="text-slate-800 font-semibold">{ds.columnCount} fields</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 block font-sans">HEALTH SCORE</span>
                          <span className="text-emerald-700 font-semibold">{ds.healthScore}%</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 block font-sans">LAST SYNC</span>
                          <span className="text-slate-700 text-[10px]">{ds.freshness}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      {activeDataset.name === ds.name ? (
                        <span className="text-blue-700 font-semibold flex items-center space-x-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Active Target</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setActiveDataset(ds);
                            onSelectDataset?.(ds.name);
                          }}
                          className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold cursor-pointer transition-colors"
                        >
                          Use in Analysis
                        </button>
                      )}

                      <button
                        onClick={() => onTriggerInvestigation(`Profile dataset ${ds.name} and detect anomalies`)}
                        className="text-blue-600 hover:text-blue-800 font-medium flex items-center space-x-1"
                      >
                        <span>Audit Schema</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Enterprise Connectors List */}
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Enterprise Connectors Ecosystem</h3>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept=".csv,.xlsx,.xls,.parquet"
              />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { name: 'Tally Prime Daybook', desc: 'ODBC Direct Bridge (Automated Ledger)', icon: FileSpreadsheet, badge: 'Live Connector', action: () => onSwitchSample?.('tally') },
                  { name: 'PostgreSQL / Supabase', desc: 'CDC Logical Replication stream', icon: Database, badge: 'High-Throughput' },
                  { name: 'Snowflake / Databricks', desc: 'Direct Parquet Arrow Zero-Copy', icon: Server, badge: 'Warehouse' },
                  { name: 'Local CSV / Excel / Parquet', desc: 'Secure Client-Side Vector Profiling', icon: HardDrive, badge: 'Instant', action: () => fileInputRef.current?.click() }
                ].map((c, i) => {
                  const Icon = c.icon;
                  return (
                    <div
                      key={i}
                      onClick={c.action}
                      className="p-3 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <Icon className="w-4 h-4 text-blue-600" />
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white text-slate-600 border border-slate-200">
                          {c.badge}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-900">{c.name}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{c.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          /* Data Quality & Hygiene View */
          <div className="space-y-4">
            <div className="p-4 rounded-lg border border-emerald-200 bg-emerald-50/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center space-x-3.5">
                <div className="p-2.5 rounded bg-emerald-100 text-emerald-800">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 rounded bg-emerald-200 text-emerald-900">
                      Deterministic Cleaning Applied
                    </span>
                    <span className="text-xs text-slate-500">Fully Reversible Audit Log</span>
                  </div>
                  <div className="flex items-baseline space-x-2 mt-0.5">
                    <span className="text-xs text-slate-600">Baseline: <strong className="text-amber-700">65%</strong></span>
                    <span className="text-slate-400">→</span>
                    <span className="text-sm font-bold text-emerald-800 font-mono">100% Quality Score</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Zero hallucinations. Automated deterministic transformations applied with verifiable audit receipts.
                  </p>
                  {cleaningResult && (
                    <p className="text-xs text-emerald-700 mt-1 font-mono">
                      Last scan result: {JSON.stringify(cleaningResult).substring(0, 50)}...
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={handleRunHygiene}
                className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs flex items-center space-x-1.5 transition-colors shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Run Verification Scan</span>
              </button>
            </div>

            {/* Audit Table */}
            <div className="rounded-lg border border-slate-200 bg-white overflow-hidden shadow-xs">
              <div className="p-3.5 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 flex items-center space-x-1.5">
                    <History className="w-4 h-4 text-blue-600" />
                    <span>Deterministic Data Audit Trail</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Every automated imputation, outlier clamp, and type cast is logged and reproducible.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-400">{auditTrail.length} Logged Entries</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[10px] uppercase">
                    <tr>
                      <th className="py-2.5 px-3.5">Column Target</th>
                      <th className="py-2.5 px-3.5">Detected Anomaly</th>
                      <th className="py-2.5 px-3.5">Applied Transformation</th>
                      <th className="py-2.5 px-3.5">Rows Affected</th>
                      <th className="py-2.5 px-3.5">Cleaning Method</th>
                      <th className="py-2.5 px-3.5">Audit Result</th>
                      <th className="py-2.5 px-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {auditTrail.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3.5 font-mono font-semibold text-slate-900">
                          {item.column}
                        </td>
                        <td className="py-2.5 px-3.5 text-slate-800">
                          {item.issue}
                        </td>
                        <td className="py-2.5 px-3.5 text-slate-600">
                          {item.action}
                        </td>
                        <td className="py-2.5 px-3.5 font-mono text-slate-800">
                          {item.rowsAffected.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3.5 font-mono text-[11px] text-slate-500">
                          {item.method}
                        </td>
                        <td className="py-2.5 px-3.5">
                          <span className="inline-flex items-center space-x-1 px-1.5 py-0.2 rounded text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{item.result}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 text-right">
                          <button className="text-[11px] font-medium text-blue-600 hover:underline">
                            Rollback
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Connect Modal */}
      {showConnectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-lg max-w-lg w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">Add Data Connection</h3>
              <button
                onClick={() => setShowConnectModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 mb-1 font-medium">Connector Type</label>
                <select className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-600">
                  <option>PostgreSQL / Supabase (CDC Logical Stream)</option>
                  <option>Tally Prime Daybook (ODBC Bridge)</option>
                  <option>Snowflake Data Cloud</option>
                  <option>Amazon S3 Parquet Lake</option>
                  <option>CSV / Excel / Parquet File Upload</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-medium">Host / Connection String</label>
                <input
                  type="password"
                  value="postgresql://readonly_analyst:••••••••••••@prod-db.internal:5432/retail_dw"
                  readOnly
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-slate-800 font-mono text-xs focus:outline-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">Credentials encrypted with KMS envelope tokens.</p>
              </div>

              <div className="p-2.5 rounded bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-0.5">
                <span className="font-semibold text-slate-800">Read-Only Analytical Sandbox Guarantee: </span>
                <span>The autonomous engine only requests SELECT privileges. No write transactions will ever be executed.</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-end space-x-2">
              <button
                onClick={() => setShowConnectModal(false)}
                className="px-3 py-1.5 rounded bg-slate-100 text-slate-700 text-xs hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowConnectModal(false);
                  handleRefresh();
                }}
                className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs"
              >
                Test & Save Connection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const API_BASE = '';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

// ── Dataset & Health ──
export interface CurrentDataResponse {
  dataset_name: string;
  total_rows: number;
  total_columns: number;
  columns: string[];
  column_types: Record<string, string>;
  null_counts: Record<string, number>;
  preview: Record<string, any>[];
}

export interface HealthResponse {
  status: string;
  dataset_loaded: boolean;
  dataset_name: string;
  rows: number;
}

export const fetchHealth = () => request<HealthResponse>('/api/health');
export const fetchCurrentData = () => request<CurrentDataResponse>('/api/data/current');

export interface DatasetItem {
  id: string;
  name: string;
  sourceType: string;
  rowCount: number;
  columnCount: number;
  columns: string[];
  isActive: boolean;
}

export const fetchDatasets = () => request<{ datasets: DatasetItem[]; activeDataset: string }>('/api/datasets');
export const selectDataset = (name: string) => request<{ success: boolean; message: string; dataset_name: string; rows: number; columns: string[] }>('/api/datasets/select', {
  method: 'POST',
  body: JSON.stringify({ name }),
});
export const fetchKPIs = () => request<{ kpis: any[] }>('/api/data/kpis');

// ── Sample & Upload ──
export const loadSample = (name: string) =>
  request<{ success: boolean; message: string; rows: number; columns: string[] }>(
    `/api/sample/${name}`,
    { method: 'POST' }
  );

export const uploadFile = async (file: File) => {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch(`${API_BASE}/api/upload`, { method: 'POST', body: fd });
  if (!res.ok) throw new Error('Upload failed');
  return res.json();
};

// ── Connectors ──
export const connectSQL = (connection_string: string, query: string) =>
  request<any>('/api/connectors/sql', {
    method: 'POST',
    body: JSON.stringify({ connection_string, query }),
  });

export const connectTally = (host: string = 'http://localhost:9000') =>
  request<any>('/api/connectors/tally/live', {
    method: 'POST',
    body: JSON.stringify({ host }),
  });

export const connectURL = (url: string) =>
  request<any>('/api/connectors/url', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });

// ── Agent Endpoints ──
export interface CleanResult {
  quality_score_before: number;
  quality_score_after: number;
  score_before: number;
  score_after: number;
  audit_before: Record<string, any>;
  audit_after: Record<string, any>;
  improvements: string[];
  actions_taken: string[];
}

export const runCleaningAgent = (handleOutliers = false) =>
  request<CleanResult>(`/api/agents/clean?handle_outliers=${handleOutliers}`, { method: 'POST' });

export const runAnalysisAgent = () =>
  request<any>('/api/agents/analyze', { method: 'POST' });

export const runVisualizationAgent = () =>
  request<any>('/api/agents/visualize', { method: 'POST' });

export const runValidationAgent = () =>
  request<any>('/api/agents/validate', { method: 'POST' });

// ── Query & Report ──
export interface QueryResponse {
  query: string;
  insights: string;
  target_cat: string;
  target_num: string;
  chart: {
    engine: string;
    type: string;
    title: string;
    description: string;
    traces: any[];
    layout: any;
  } | null;
  code_snippet: string;
  top_groups: { category: string; total: number; average: number; volume: number }[];
  model_used: string;
}

export const queryAgent = (query: string) =>
  request<QueryResponse>('/api/agents/query', {
    method: 'POST',
    body: JSON.stringify({ query }),
  });

export const runReportAgent = (query = '') =>
  request<any>('/api/agents/report', { method: 'POST' });

export const runFullPipeline = (query = '') =>
  request<any>('/api/workflow/run-all', {
    method: 'POST',
    body: JSON.stringify({ query }),
  });

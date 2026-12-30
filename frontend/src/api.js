const API_BASE = "http://127.0.0.1:8000/api";

export async function fetchCurrentData() {
  const res = await fetch(`${API_BASE}/data/current`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function uploadDataset(file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function loadSampleDataset(sampleName) {
  const res = await fetch(`${API_BASE}/sample/${sampleName}`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function connectSQL(connectionString, query) {
  const res = await fetch(`${API_BASE}/connectors/sql`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ connection_string: connectionString, query }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function connectTallyLive(host = "http://localhost:9000") {
  const res = await fetch(`${API_BASE}/connectors/tally/live`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ host }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function connectCloudURL(url) {
  const res = await fetch(`${API_BASE}/connectors/url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runCleaningAgent(handleOutliers = false) {
  const res = await fetch(`${API_BASE}/agents/clean?handle_outliers=${handleOutliers}`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runAnalysisAgent() {
  const res = await fetch(`${API_BASE}/agents/analyze`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runVisualizationAgent() {
  const res = await fetch(`${API_BASE}/agents/visualize`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runValidationAgent() {
  const res = await fetch(`${API_BASE}/agents/validate`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runReportAgent(query = "") {
  const res = await fetch(`${API_BASE}/agents/report?query=${encodeURIComponent(query)}`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runNaturalLanguageQuery(query) {
  const res = await fetch(`${API_BASE}/agents/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runFullPipeline(query = "") {
  const res = await fetch(`${API_BASE}/workflow/run-all`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

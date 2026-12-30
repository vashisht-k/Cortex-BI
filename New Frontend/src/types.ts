export interface DatasetColumn {
  name: string;
  type: 'integer' | 'float' | 'string' | 'boolean' | 'date' | 'currency';
  nullPct: number;
  uniqueValues: number;
  min?: string | number;
  max?: string | number;
  mean?: string | number;
  median?: string | number;
  distribution?: number[];
  description: string;
}

export interface Dataset {
  id: string;
  name: string;
  source: string;
  sourceType: 'PostgreSQL' | 'Snowflake' | 'S3 Parquet' | 'Tally Prime' | 'CSV Upload';
  rowCount: number;
  columnCount: number;
  freshness: string;
  lastSync: string;
  healthScore: number;
  status: 'healthy' | 'syncing' | 'degraded';
  columns: DatasetColumn[];
  sampleRows: Record<string, any>[];
}

export interface KPI {
  id: string;
  label: string;
  value: string;
  numericVal: number;
  change: string;
  isPositive: boolean;
  benchmark: string;
  sparkline: number[];
  whySummary: string;
  hypothesesTrigger: string;
  confidence: number;
  cohortImpact?: string;
}

export interface HealthIndicator {
  id: string;
  label: string;
  score: number; // 0 - 100
  trend: 'improving' | 'stable' | 'deteriorating';
  status: 'optimal' | 'moderate' | 'critical';
  formula: string;
  evidence: string;
}

export type AgentStepStatus = 'pending' | 'running' | 'completed' | 'failed' | 'retrying';

export interface AgentExecutionStep {
  id: string;
  agentName: string;
  title: string;
  description: string;
  status: AgentStepStatus;
  executionTimeMs?: number;
  toolUsed?: string;
  inputParams?: Record<string, any>;
  outputSummary?: string;
  evidenceGenerated?: string;
  codeSnippet?: string;
  timestamp: string;
}

export interface Hypothesis {
  id: string;
  title: string;
  description: string;
  status: 'Confirmed' | 'Refuted' | 'Inconclusive' | 'Investigating';
  confidence: number; // 0-100
  evidenceMetric: string;
  evidenceValue: string;
  pVal?: number;
  deltaImpact: string;
  investigationDetail: string;
  sqlEvidence: string;
  pythonEvidence: string;
}

export interface InvestigationRun {
  id: string;
  question: string;
  datasetName: string;
  timestamp: string;
  status: 'completed' | 'running' | 'idle';
  elapsedSec: number;
  executiveSummary: string;
  keyDrivers: string[];
  hypotheses: Hypothesis[];
  steps: AgentExecutionStep[];
  codeRun: {
    language: 'python' | 'sql';
    code: string;
    stdout: string;
    runtimeMs: number;
    memoryMb: number;
    sandboxStatus: 'exit_code_0' | 'error_recovered';
  };
  recommendations: Recommendation[];
}

export interface Recommendation {
  id: string;
  category: 'GROWTH' | 'MARGIN PROTECTION' | 'OPERATIONS' | 'INVENTORY' | 'CUSTOMERS';
  action: string;
  reason: string;
  expectedImpact: string;
  confidence: 'High (94%)' | 'Moderate (78%)' | 'Plausible (62%)';
  supportingEvidence: string;
  kpiTarget: string;
  urgency: 'Immediate (0-7d)' | 'Strategic (30d)' | 'Quarterly';
}

export interface DataQualityAudit {
  column: string;
  issue: string;
  action: string;
  rowsAffected: number;
  method: string;
  result: string;
  reversible: boolean;
}

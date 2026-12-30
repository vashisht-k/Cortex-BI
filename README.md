# Cortex BI — Autonomous Enterprise Data Science Cloud

**Next-Generation Autonomous Business Intelligence & Strategic Analytics Platform for Small and Medium Businesses (SMBs)**

---

## 🌟 Executive Overview
Traditional data science workflows (cleaning, exploratory analysis, correlation discovery, visualization, predictive modeling, and executive reporting) demand specialized teams of data analysts and engineers. 

**Cortex BI** delivers an end-to-end **Autonomous Multi-Agent Collaborative System** where specialized AI agents orchestrate data ingestion, data sanitization, interactive visual analytics, and boardroom briefings with zero manual scripting required.

---

## 🚀 Enterprise Architecture & Capabilities

### 1. 🏢 SMB Data Connectors Hub
- **File Ingestion:** Upload CSV, Excel (`.xlsx`, `.xls`), and Tally XML Daybook exports.
- **Tally ERP 9 / TallyPrime Live Gateway:** Query local Tally instance running on port 9000 or parse exported Daybook XMLs.
- **SQL Database Connector:** Ingest tables directly from PostgreSQL, MySQL, SQLite, and MS SQL.
- **Cloud Spreadsheets:** Instant one-click import from Google Sheets or Cloud CSV URLs.
- **Pre-Loaded Sample Datasets:**
  - *E-Commerce Retail Sales*: 40 transactions, product categories, discounts, sales, profits, returns.
  - *Tally ERP Daybook*: GST rates, voucher registers, party ledgers, debits/credits.

### 2. 🤖 Specialized Collaborative Intelligence Agents
1. **Manager Agent (Task Decomposition & Orchestration):** Interprets natural language queries, breaks complex goals into subtasks, and supervises handover across agents.
2. **Data Cleaning Agent (Automated Data Hygiene):** Calculates before/after Quality Scores (0-100%), resolves missing values with median/mode imputation, deduplicates rows, and detects Tukey IQR outliers.
3. **Data Analysis Agent (Statistical Discovery):** Computes parametric distribution summaries (mean, std, min, 25%, median, 75%, max, skewness) and Pearson multi-variable correlation coefficients.
4. **Visualization Agent (Dynamic Visual Suite):** Synthesizes 13 interactive chart formats via Plotly (Violin, Box, Bar, Horizontal Bar, Stacked Bar, Line, Area, Donut/Pie, Scatter, Histogram, Heatmap, Funnel, Radar).
5. **Validation Agent (Self-Correction Feedback Loop):** Verifies data sanity and mathematical integrity. If anomalies or null leakages occur, it triggers an autonomous self-correction loop to patch them before presentation.
6. **Report Agent (Executive Synthesis):** Assembles cross-agent findings into a structured executive report with strategic recommendations, downloadable as PDF or Markdown.

### 3. 🎨 Enterprise Design System
- Dual Light and Dark theme with persistence and dynamic Plotly chart re-theming.
- Real-time agentic code-editor progress stepper tracking sub-second execution.
- Reproducible Python 3.11 / Pandas / Plotly Express drawers.
- Interactive searchable and sortable Data Grid with schema type indicators.

---

## 💻 How to Run the Platform

### Option 1: One-Click Startup (Windows)
Double-click `run.bat` in the project root directory.

### Option 2: Command Line
```bash
# 1. Activate Python virtual environment
.\.venv\Scripts\activate

# 2. Run backend and dashboard server
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Open your browser and navigate to:
**`http://127.0.0.1:8000/`**

---

## 🔑 LLM API Key Configuration
Copy `.env.example` to `.env` and add your OpenRouter API key(s):
```env
OPENROUTER_API_KEYS=sk-or-v1-your-key-1,sk-or-v1-your-key-2
```
- Automatically rotates keys on rate-limits (HTTP 429).
- Defaults to active high-speed models with local parametric analytical fallback ensuring 100% uninterrupted uptime.

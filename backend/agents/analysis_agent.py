import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional
from backend.agents.base_agent import BaseAgent
from backend.core.sandbox import sandbox

class DataAnalysisAgent(BaseAgent):
    """
    Automated Data Analysis Agent.
    Performs exploratory and statistical analysis, correlation matrix,
    group-bys, automated business insights, and agentic code execution.
    """
    def __init__(self):
        super().__init__(
            name="Data Analysis Agent",
            role="analysis",
            description="Computes statistical distributions, correlations, group aggregations, and extracts domain insights."
        )

    def compute_summary_stats(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Generates statistical distribution summary for numerical features."""
        numeric_df = df.select_dtypes(include=[np.number])
        if numeric_df.empty:
            return {"numerical_summary": {}, "categorical_summary": self._compute_cat_summary(df)}

        summary = {}
        for col in numeric_df.columns:
            series = numeric_df[col].dropna()
            if not series.empty:
                summary[col] = {
                    "mean": round(float(series.mean()), 2),
                    "std": round(float(series.std()), 2) if len(series) > 1 else 0.0,
                    "min": round(float(series.min()), 2),
                    "25%": round(float(series.quantile(0.25)), 2),
                    "50%": round(float(series.median()), 2),
                    "75%": round(float(series.quantile(0.75)), 2),
                    "max": round(float(series.max()), 2),
                    "skew": round(float(series.skew()), 2) if len(series) > 2 else 0.0
                }

        cat_summary = self._compute_cat_summary(df)
        return {
            "numerical_summary": summary,
            "categorical_summary": cat_summary
        }

    def _compute_cat_summary(self, df: pd.DataFrame) -> Dict[str, Any]:
        cat_df = df.select_dtypes(include=["object", "category"])
        summary = {}
        for col in cat_df.columns:
            val_counts = df[col].value_counts().head(5).to_dict()
            summary[col] = {
                "unique_values": int(df[col].nunique()),
                "top_categories": {str(k): int(v) for k, v in val_counts.items()}
            }
        return summary

    def compute_correlations(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Calculates Pearson correlation matrix for numerical columns."""
        numeric_df = df.select_dtypes(include=[np.number])
        if numeric_df.shape[1] < 2:
            return {"matrix": {}, "top_correlations": []}

        corr = numeric_df.corr().round(3)
        corr_dict = corr.to_dict()

        # Find top correlated pairs
        pairs = []
        cols = corr.columns
        for i in range(len(cols)):
            for j in range(i + 1, len(cols)):
                val = corr.iloc[i, j]
                if not np.isnan(val):
                    pairs.append({
                        "col1": cols[i],
                        "col2": cols[j],
                        "correlation": round(float(val), 3),
                        "abs_correlation": round(abs(float(val)), 3)
                    })

        pairs.sort(key=lambda x: x["abs_correlation"], reverse=True)

        return {
            "matrix": corr_dict,
            "columns": list(cols),
            "top_correlations": pairs[:8]
        }


    def _find_best_matching_column(self, query: str, candidates: List[str], default_idx: Optional[int] = None) -> Optional[str]:
        if not candidates:
            return None
        q_lower = query.lower()
        
        # 1. Exact or whole token match
        for c in candidates:
            c_clean = c.lower().replace("_", " ")
            if c_clean in q_lower:
                return c
        
        # 2. Match significant individual words (len >= 4, ignoring stopwords)
        stopwords = {"this", "what", "about", "mean", "your", "tell", "show", "data", "dataset", "with", "from", "each", "have", "more", "date", "some"}
        for c in candidates:
            words = [w for w in c.lower().replace("_", " ").split() if len(w) >= 4 and w not in stopwords]
            if any(w in q_lower for w in words):
                return c

        # 3. Semantic keywords mapping
        keywords_map = {
            "sales": ["sales", "revenue", "turnover", "gross", "income", "amount", "spend", "dollar"],
            "profit": ["profit", "margin", "net_profit", "earnings", "ebit"],
            "discount": ["discount", "discount_percent", "rebate"],
            "quantity": ["quantity", "volume", "units", "items", "qty"],
            "category": ["category", "cat", "product_category", "type", "class"],
            "product": ["product", "sku", "item_name"],
            "segment": ["segment", "customer_segment", "customer_tier", "tier"],
            "region": ["region", "state", "city", "territory", "zone", "location", "area"],
            "voucher": ["voucher_type", "voucher", "account", "ledger"],
            "party": ["party_ledger_name", "party", "customer", "vendor", "client"]
        }

        for concept, kw_list in keywords_map.items():
            if any(kw in q_lower for kw in kw_list):
                for c in candidates:
                    c_low = c.lower()
                    if any(kw in c_low for kw in kw_list):
                        return c

        # If a default index is explicitly requested, pick meaningful column
        if default_idx is not None and candidates:
            # Prioritize business-critical columns over technical/date columns
            for prio in ["sales", "revenue", "profit", "amount", "category", "region", "product"]:
                for c in candidates:
                    if prio in c.lower():
                        return c
            non_id_candidates = [c for c in candidates if not any(id_word in c.lower() for id_word in ["id", "code", "no", "num", "hash"])]
            if non_id_candidates:
                return non_id_candidates[0]
            if 0 <= default_idx < len(candidates):
                return candidates[default_idx]

        return None

    def _build_chart_payload(self, query: str, df: pd.DataFrame, target_cat: str, target_num: str) -> Optional[Dict[str, Any]]:
        """
        Dynamically constructs an interactive visualization payload supporting all chart types
        (Violin, Box, Bar, Horizontal Bar, Stacked Bar, Line, Area, Pie, Donut, Scatter,
        Histogram, Heatmap, Funnel, Radar) via Plotly.
        """
        q_lower = query.lower()
        if df.empty or not target_num or target_num not in df.columns:
            return None

        clean_num_name = target_num.replace("_", " ").title()
        clean_cat_name = target_cat.replace("_", " ").title() if target_cat else "Segment"
        num_cols = df.select_dtypes(include=[np.number]).columns.tolist()

        # 1. Violin Chart / Violin Plot
        if any(w in q_lower for w in ["violin", "violinchart", "violinplot"]):
            traces = []
            if target_cat and target_cat in df.columns:
                top_cats = df[target_cat].value_counts().head(5).index.tolist()
                palette = ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ec4899"]
                for i, cat in enumerate(top_cats):
                    sub_vals = df[df[target_cat] == cat][target_num].dropna().tolist()[:250]
                    if sub_vals:
                        traces.append({
                            "type": "violin",
                            "name": str(cat),
                            "y": [round(float(v), 2) for v in sub_vals],
                            "box": {"visible": True},
                            "meanline": {"visible": True},
                            "points": "all",
                            "jitter": 0.35,
                            "line": {"color": palette[i % len(palette)]},
                            "scalemode": "count"
                        })
            else:
                vals = df[target_num].dropna().tolist()[:400]
                traces.append({
                    "type": "violin",
                    "name": clean_num_name,
                    "y": [round(float(v), 2) for v in vals],
                    "box": {"visible": True},
                    "meanline": {"visible": True},
                    "points": "all",
                    "jitter": 0.35,
                    "line": {"color": "#6366f1"}
                })

            return {
                "engine": "plotly",
                "type": "violin",
                "title": f"Violin Distribution: {clean_num_name} by {clean_cat_name}",
                "description": f"Displays kernel density curves, interquartile ranges, and individual transaction scatter points for {clean_num_name}.",
                "traces": traces,
                "layout": {
                    "yaxis": {"title": clean_num_name, "zeroline": False},
                    "xaxis": {"title": clean_cat_name}
                }
            }

        # 2. Box Plot
        if any(w in q_lower for w in ["box", "boxplot", "whisker"]):
            traces = []
            if target_cat and target_cat in df.columns:
                top_cats = df[target_cat].value_counts().head(5).index.tolist()
                for cat in top_cats:
                    sub_vals = df[df[target_cat] == cat][target_num].dropna().tolist()[:250]
                    if sub_vals:
                        traces.append({
                            "type": "box",
                            "name": str(cat),
                            "y": [round(float(v), 2) for v in sub_vals],
                            "boxpoints": "outliers"
                        })
            else:
                vals = df[target_num].dropna().tolist()[:400]
                traces.append({
                    "type": "box",
                    "name": clean_num_name,
                    "y": [round(float(v), 2) for v in vals],
                    "boxpoints": "outliers"
                })

            return {
                "engine": "plotly",
                "type": "box",
                "title": f"Box Plot Quartiles: {clean_num_name} across {clean_cat_name}",
                "description": f"Displays medians, quartiles (Q1/Q3), whiskers, and statistical anomalies for {clean_num_name}.",
                "traces": traces,
                "layout": {
                    "yaxis": {"title": clean_num_name},
                    "xaxis": {"title": clean_cat_name}
                }
            }

        # 3. Pie Chart & Donut Chart
        if any(w in q_lower for w in ["donut", "doughnut", "pie", "share", "percentage", "proportion"]):
            if target_cat and target_cat in df.columns:
                grouped = df.groupby(target_cat)[target_num].sum().sort_values(ascending=False).head(7)
                labels = [str(k) for k in grouped.index]
                values = [round(float(v), 2) for v in grouped.values]
                is_donut = "donut" in q_lower or "doughnut" in q_lower
                traces = [{
                    "type": "pie",
                    "labels": labels,
                    "values": values,
                    "hole": 0.45 if is_donut else 0,
                    "hoverinfo": "label+percent+value",
                    "textinfo": "percent+label",
                    "marker": {"colors": ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#3b82f6"]}
                }]
                return {
                    "engine": "plotly",
                    "type": "donut" if is_donut else "pie",
                    "title": f"{'Donut' if is_donut else 'Pie'} Distribution: {clean_num_name} by {clean_cat_name}",
                    "description": f"Proportional share breakdown across leading {clean_cat_name} tiers.",
                    "traces": traces,
                    "layout": {"showlegend": True, "legend": {"font": {"color": "#94a3b8"}}}
                }

        # 4. Horizontal Bar Chart (Ranking)
        if any(w in q_lower for w in ["horizontal bar", "barh", "horizontal", "ranking bar"]):
            if target_cat and target_cat in df.columns:
                grouped = df.groupby(target_cat)[target_num].sum().sort_values(ascending=True).tail(8)
                traces = [{
                    "type": "bar",
                    "orientation": "h",
                    "y": [str(k) for k in grouped.index],
                    "x": [round(float(v), 2) for v in grouped.values],
                    "marker": {"color": "#06b6d4"}
                }]
                return {
                    "engine": "plotly",
                    "type": "horizontal_bar",
                    "title": f"Horizontal Ranking: {clean_num_name} by {clean_cat_name}",
                    "description": f"Displays horizontal performance ranking for {clean_cat_name}.",
                    "traces": traces,
                    "layout": {
                        "xaxis": {"title": clean_num_name},
                        "yaxis": {"title": clean_cat_name}
                    }
                }

        # 5. Stacked Bar Chart / Multi-Metric Bar
        if any(w in q_lower for w in ["stacked", "stack", "grouped bar", "multi bar"]) and len(num_cols) >= 2:
            if target_cat and target_cat in df.columns:
                top_cats = df[target_cat].value_counts().head(6).index.tolist()
                m1 = target_num
                m2 = [c for c in num_cols if c != target_num][0]
                sub_df = df[df[target_cat].isin(top_cats)]
                grouped = sub_df.groupby(target_cat)[[m1, m2]].sum()
                traces = [
                    {"type": "bar", "name": m1.replace("_", " ").title(), "x": [str(k) for k in grouped.index], "y": [round(float(v), 2) for v in grouped[m1]], "marker": {"color": "#6366f1"}},
                    {"type": "bar", "name": m2.replace("_", " ").title(), "x": [str(k) for k in grouped.index], "y": [round(float(v), 2) for v in grouped[m2]], "marker": {"color": "#06b6d4"}}
                ]
                return {
                    "engine": "plotly",
                    "type": "stacked_bar",
                    "title": f"Stacked Bar: {m1.replace('_', ' ').title()} & {m2.replace('_', ' ').title()} by {clean_cat_name}",
                    "description": f"Dual-metric comparative breakdown across {clean_cat_name}.",
                    "traces": traces,
                    "layout": {"barmode": "stack", "xaxis": {"title": clean_cat_name}}
                }

        # 6. Line Chart & Temporal Area Trend
        if any(w in q_lower for w in ["line", "trend", "temporal", "time series", "trajectory", "area"]):
            date_col = None
            for c in df.columns:
                if any(d in c.lower() for d in ["date", "time", "year", "month", "day"]):
                    date_col = c
                    break
            is_area = "area" in q_lower
            if date_col:
                try:
                    temp_df = df.copy()
                    temp_df[date_col] = pd.to_datetime(temp_df[date_col], errors="coerce")
                    temp_df = temp_df.dropna(subset=[date_col]).sort_values(by=date_col)
                    temp_df["dt_label"] = temp_df[date_col].dt.strftime("%Y-%m-%d")
                    grouped = temp_df.groupby("dt_label")[target_num].sum().reset_index().tail(35)
                    x_vals = grouped["dt_label"].tolist()
                    y_vals = [round(float(v), 2) for v in grouped[target_num].tolist()]
                except Exception:
                    x_vals = [str(i) for i in range(min(len(df), 30))]
                    y_vals = [round(float(v), 2) for v in df[target_num].dropna().head(30).tolist()]
            else:
                grouped = df.groupby(target_cat)[target_num].sum().head(12) if target_cat and target_cat in df.columns else df[target_num].head(25)
                x_vals = [str(k) for k in grouped.index]
                y_vals = [round(float(v), 2) for v in grouped.values]

            traces = [{
                "type": "scatter",
                "mode": "lines+markers",
                "x": x_vals,
                "y": y_vals,
                "line": {"color": "#6366f1", "shape": "spline"},
                "fill": "tozeroy" if is_area else "none",
                "fillcolor": "rgba(99, 102, 241, 0.15)" if is_area else None
            }]
            return {
                "engine": "plotly",
                "type": "area" if is_area else "line",
                "title": f"{'Area' if is_area else 'Line'} Trend: {clean_num_name} Trajectory",
                "description": f"Chronological trajectory and velocity of {clean_num_name}.",
                "traces": traces,
                "layout": {
                    "xaxis": {"title": "Timeline / Cohort"},
                    "yaxis": {"title": clean_num_name}
                }
            }

        # 7. Correlation Heatmap Matrix
        if any(w in q_lower for w in ["heatmap", "matrix", "correlation matrix", "correlations"]):
            num_df = df.select_dtypes(include=[np.number])
            if num_df.shape[1] >= 2:
                corr = num_df.corr().round(2)
                traces = [{
                    "type": "heatmap",
                    "z": corr.values.tolist(),
                    "x": [c.replace("_", " ").title() for c in corr.columns],
                    "y": [c.replace("_", " ").title() for c in corr.columns],
                    "colorscale": "Viridis",
                    "hoverongaps": False
                }]
                return {
                    "engine": "plotly",
                    "type": "heatmap",
                    "title": "Pearson Correlation Heatmap Matrix",
                    "description": "Visualizes statistical interdependencies and collinearity across numerical metrics.",
                    "traces": traces,
                    "layout": {
                        "xaxis": {"tickangle": -30},
                        "yaxis": {"autorange": "reversed"}
                    }
                }

        # 8. Radar / Spider Polar Chart
        if any(w in q_lower for w in ["radar", "spider", "polar"]) and target_cat and target_cat in df.columns:
            grouped = df.groupby(target_cat)[target_num].mean().head(6)
            cats = [str(k) for k in grouped.index]
            cats.append(cats[0])
            vals = [round(float(v), 2) for v in grouped.values]
            vals.append(vals[0])
            traces = [{
                "type": "scatterpolar",
                "r": vals,
                "theta": cats,
                "fill": "toself",
                "line": {"color": "#6366f1"},
                "fillcolor": "rgba(99, 102, 241, 0.2)"
            }]
            return {
                "engine": "plotly",
                "type": "radar",
                "title": f"Radar Profile: Average {clean_num_name} across {clean_cat_name}",
                "description": f"Polar multi-dimensional benchmark for {clean_num_name}.",
                "traces": traces,
                "layout": {
                    "polar": {"radialaxis": {"visible": True, "color": "#64748b"}}
                }
            }

        # 9. Funnel Chart
        if any(w in q_lower for w in ["funnel", "pipeline", "dropoff"]) and target_cat and target_cat in df.columns:
            grouped = df.groupby(target_cat)[target_num].sum().sort_values(ascending=False).head(5)
            traces = [{
                "type": "funnel",
                "y": [str(k) for k in grouped.index],
                "x": [round(float(v), 2) for v in grouped.values],
                "marker": {"color": ["#6366f1", "#4f46e5", "#06b6d4", "#10b981", "#f59e0b"]}
            }]
            return {
                "engine": "plotly",
                "type": "funnel",
                "title": f"Conversion Funnel: {clean_num_name} across {clean_cat_name}",
                "description": f"Sequential volume progression of {clean_num_name}.",
                "traces": traces,
                "layout": {"yaxis": {"title": clean_cat_name}}
            }

        # 10. Bivariate Scatter Plot
        if any(w in q_lower for w in ["scatter", "correlation", "versus", "vs", "relation"]) and len(num_cols) >= 2:
            x_col = num_cols[0] if num_cols[0] != target_num else num_cols[1]
            y_col = target_num
            sample_df = df[[x_col, y_col]].dropna().head(200)
            traces = [{
                "type": "scatter",
                "mode": "markers",
                "x": [round(float(v), 2) for v in sample_df[x_col].tolist()],
                "y": [round(float(v), 2) for v in sample_df[y_col].tolist()],
                "marker": {"size": 7, "color": "#06b6d4", "opacity": 0.8}
            }]
            return {
                "engine": "plotly",
                "type": "scatter",
                "title": f"Bivariate Scatter: {y_col.replace('_', ' ').title()} vs {x_col.replace('_', ' ').title()}",
                "description": f"Highlights relational clustering between {x_col} and {y_col}.",
                "traces": traces,
                "layout": {
                    "xaxis": {"title": x_col.replace('_', ' ').title()},
                    "yaxis": {"title": y_col.replace('_', ' ').title()}
                }
            }

        # 11. Histogram / Distribution Density
        if any(w in q_lower for w in ["hist", "histogram", "distribution", "density"]):
            vals = df[target_num].dropna().tolist()[:600]
            traces = [{
                "type": "histogram",
                "x": [round(float(v), 2) for v in vals],
                "name": clean_num_name,
                "marker": {"color": "#6366f1"},
                "opacity": 0.85
            }]
            return {
                "engine": "plotly",
                "type": "histogram",
                "title": f"Frequency Distribution: {clean_num_name}",
                "description": f"Visualizes frequency count and dispersion skewness for {clean_num_name}.",
                "traces": traces,
                "layout": {
                    "xaxis": {"title": clean_num_name},
                    "yaxis": {"title": "Frequency / Count"}
                }
            }

        # 12. Standard Categorical Bar Chart (Triggered for visual inquiries or dimension breakdowns)
        visual_intent = any(w in q_lower for w in ["chart", "plot", "graph", "bar", "show", "visualize", "visualization", "breakdown", "highest", "top", "ranking", "compare", "comparison"])
        has_dimension_breakdown = " by " in q_lower or " per " in q_lower or " across " in q_lower

        if visual_intent or has_dimension_breakdown:
            if target_cat and target_cat in df.columns:
                grouped = df.groupby(target_cat)[target_num].sum().sort_values(ascending=False).head(8)
                traces = [{
                    "type": "bar",
                    "x": [str(k) for k in grouped.index],
                    "y": [round(float(v), 2) for v in grouped.values],
                    "marker": {"color": "#6366f1"}
                }]
                return {
                    "engine": "plotly",
                    "type": "bar",
                    "title": f"{clean_num_name} by {clean_cat_name}",
                    "description": f"Compares aggregate {clean_num_name} performance across leading {clean_cat_name} tiers.",
                    "traces": traces,
                    "layout": {
                        "xaxis": {"title": clean_cat_name},
                        "yaxis": {"title": clean_num_name}
                    }
                }

        return None

    def _generate_code_snippet(self, chart_payload: Optional[Dict[str, Any]], target_cat: str, target_num: str, query: str) -> str:
        """Generates reproducible Python code for the analysis/chart."""
        cat_var = target_cat or 'category'
        num_var = target_num or 'value'
        if chart_payload:
            ctype = chart_payload.get("type", "bar")
            if ctype == "violin":
                return f"""import pandas as pd
import plotly.express as px

# 1. Prepare distribution subset
df_clean = df[['{cat_var}', '{num_var}']].dropna()

# 2. Render kernel density violin plot with quartiles
fig = px.violin(
    df_clean,
    x='{cat_var}',
    y='{num_var}',
    color='{cat_var}',
    box=True,
    points='all',
    title="{chart_payload.get('title', '')}"
)
fig.update_layout(template='plotly_dark')
fig.show()"""
            elif ctype == "box":
                return f"""import pandas as pd
import plotly.express as px

df_clean = df[['{cat_var}', '{num_var}']].dropna()
fig = px.box(
    df_clean,
    x='{cat_var}',
    y='{num_var}',
    points='outliers',
    title="{chart_payload.get('title', '')}"
)
fig.update_layout(template='plotly_dark')
fig.show()"""
            elif ctype in ["donut", "pie"]:
                return f"""import pandas as pd
import plotly.express as px

# Aggregated proportion
summary = df.groupby('{cat_var}')['{num_var}'].sum().reset_index()
fig = px.pie(
    summary,
    names='{cat_var}',
    values='{num_var}',
    hole=0.45,
    title="{chart_payload.get('title', '')}"
)
fig.update_layout(template='plotly_dark')
fig.show()"""
            elif ctype == "heatmap":
                return """import pandas as pd
import plotly.express as px

# Pearson correlation matrix across numerical metrics
corr_matrix = df.select_dtypes(include='number').corr().round(2)
fig = px.imshow(
    corr_matrix,
    text_auto=True,
    aspect="auto",
    color_continuous_scale='Viridis',
    title="Correlation Heatmap Matrix"
)
fig.update_layout(template='plotly_dark')
fig.show()"""
            elif ctype == "scatter":
                return f"""import pandas as pd
import plotly.express as px

fig = px.scatter(
    df,
    x='{cat_var}',
    y='{num_var}',
    trendline='ols',
    title="{chart_payload.get('title', '')}"
)
fig.update_layout(template='plotly_dark')
fig.show()"""
            else:
                return f"""import pandas as pd
import plotly.express as px

# Group and compute aggregate rankings
ranking = df.groupby('{cat_var}')['{num_var}'].sum().sort_values(ascending=False).reset_index()
fig = px.bar(
    ranking.head(10),
    x='{cat_var}',
    y='{num_var}',
    title="{chart_payload.get('title', '')}"
)
fig.update_layout(template='plotly_dark')
fig.show()"""
        else:
            return f"""import pandas as pd

# Grouped parametric summary for {num_var} across {cat_var}
summary = df.groupby('{cat_var}')['{num_var}'].agg(['sum', 'mean', 'count']).sort_values(by='sum', ascending=False)
print(summary.head(10))"""

    def answer_query(self, query: str, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Interprets natural language queries, performs exact statistical aggregations,
        synthesizes interactive charts when requested, and produces high-intelligence
        executive business analytics without canned or repetitive responses.
        """
        self.log(f"Processing inquiry: '{query}'")
        q_low = query.lower().strip()

        # Filter out ID / serial / technical columns to focus on commercial dimensions
        all_nums = df.select_dtypes(include=[np.number]).columns.tolist()
        num_cols = [c for c in all_nums if not any(id_w in c.lower() for id_w in ["id", "code", "zip", "serial", "hash", "num", "no"])]
        if not num_cols and all_nums:
            num_cols = all_nums

        all_cats = df.select_dtypes(include=["object", "category"]).columns.tolist()
        cat_cols = [c for c in all_cats if not any(id_w in c.lower() for id_w in ["id", "code", "hash", "guid", "uuid"])]
        if not cat_cols and all_cats:
            cat_cols = all_cats

        # 1. Intent Detection
        is_greeting = any(w == q_low for w in ["hi", "hello", "hey", "who are you", "what can you do", "help", "greetings", "good morning", "good evening"])
        is_conversational = any(w in q_low for w in [
            "bro", "what are you answering", "what are u answering", "you are wrong", "no i mean",
            "not what i asked", "i mean this dataset", "i mean dataset", "listen", "answer properly",
            "why this is giving same output", "why giving same", "why same", "stop answering same", "huh"
        ])
        is_summary = any(w in q_low for w in [
            "what all this data is about", "what is this data about", "what is this dataset",
            "what dataset", "what all this dataset", "tell me about this data", "about this data",
            "about this dataset", "what does this data", "explain the dataset", "explain this dataset",
            "explain the data", "summarize", "summary", "overview", "what is this", "tell me about",
            "describe", "profile", "what does this dataset contain", "all this data"
        ])
        is_suggestion = any(w in q_low for w in [
            "suggest", "suggestion", "recommend", "how to improve", "how can i", "growth",
            "strategy", "increase profit", "reduce cost", "actions", "improve margin", "recommendation"
        ])
        is_visual = any(w in q_low for w in [
            "chart", "plot", "graph", "bar", "visualize", "visualization", "breakdown",
            "distribution", "violin", "box", "scatter", "trend", "pie", "donut", "heatmap", "histogram"
        ]) or (" by " in q_low or " per " in q_low or " across " in q_low)

        # 2. Select matching columns based on inquiry type
        if is_visual:
            best_cat = self._find_best_matching_column(query, cat_cols, default_idx=0)
            best_num = self._find_best_matching_column(query, num_cols, default_idx=0)
            chart_payload = self._build_chart_payload(query, df, best_cat, best_num)
        elif is_summary or is_greeting or is_conversational:
            best_cat = self._find_best_matching_column(query, cat_cols, default_idx=None)
            best_num = self._find_best_matching_column(query, num_cols, default_idx=None)
            chart_payload = None
        else:
            best_cat = self._find_best_matching_column(query, cat_cols, default_idx=None)
            best_num = self._find_best_matching_column(query, num_cols, default_idx=None)
            # Only build chart if both dimensions were explicitly matched
            chart_payload = self._build_chart_payload(query, df, best_cat, best_num) if (best_cat and best_num) else None

        # Effective dimensions for statistical calculations
        calc_cat = best_cat or (cat_cols[0] if cat_cols else "")
        calc_num = best_num or (num_cols[0] if num_cols else "")

        # Compute exact aggregations
        top_groups_table = []
        if calc_cat and calc_num and calc_cat in df.columns and calc_num in df.columns:
            try:
                grouped = df.groupby(calc_cat)[calc_num].agg(["sum", "mean", "count"]).sort_values(by="sum", ascending=False)
                for name, row in grouped.head(6).iterrows():
                    top_groups_table.append({
                        "category": str(name),
                        "total": round(float(row["sum"]), 2),
                        "average": round(float(row["mean"]), 2),
                        "volume": int(row["count"])
                    })
            except Exception:
                pass

        # Calculate metric distribution
        metric_stats = {}
        if calc_num and calc_num in df.columns:
            s = df[calc_num].dropna()
            if not s.empty:
                metric_stats = {
                    "min": round(float(s.min()), 2),
                    "q25": round(float(s.quantile(0.25)), 2),
                    "median": round(float(s.median()), 2),
                    "mean": round(float(s.mean()), 2),
                    "q75": round(float(s.quantile(0.75)), 2),
                    "max": round(float(s.max()), 2),
                    "std": round(float(s.std()), 2) if len(s) > 1 else 0.0
                }

        code_snippet = self._generate_code_snippet(chart_payload, calc_cat, calc_num, query)

        # Compute rich dataset overview context for LLM grounding
        sample_metrics = {}
        for col in num_cols[:5]:
            vals = df[col].dropna()
            if not vals.empty:
                sample_metrics[col] = {
                    "total": round(float(vals.sum()), 2),
                    "average": round(float(vals.mean()), 2),
                    "min": round(float(vals.min()), 2),
                    "max": round(float(vals.max()), 2)
                }

        cat_summary = {}
        for col in cat_cols[:5]:
            cat_summary[col] = {
                "unique_count": int(df[col].nunique()),
                "leading_values": df[col].value_counts().head(3).to_dict()
            }

        prompt = f"""
        You are an elite Autonomous AI Chief Data Scientist & Strategic Business Intelligence Partner for SMBs.
        Communicate with senior executive precision, clarity, and authority. Address the user's inquiry directly.
        DO NOT use repetitive canned templates. DO NOT repeat the same response.

        User Inquiry: "{query}"

        Grounded Dataset Telemetry:
        - Total Records: {len(df):,}
        - Available Columns: {list(df.columns)}
        - Core Financial & Quantitative Totals: {sample_metrics}
        - Operational Dimensions & Samples: {cat_summary}
        - Focus Dimension: {best_cat or 'General Scope'}
        - Focus Metric: {best_num or 'All Financials'}
        - Specific Metric Distribution: {metric_stats}
        - Dimension Rankings: {top_groups_table}

        Instructions:
        1. If the user asks what this data is about or for a summary: Describe this specific dataset in detail (what it records, business domain, key totals like revenue and profit, segments, and analytical use cases).
        2. If the user provides conversational feedback or corrections (e.g. "bro what are you answering", "no i mean this dataset"): Directly acknowledge it, clarify what the dataset is, and answer what they need.
        3. If the user asks for suggestions or recommendations: Provide prioritized, actionable business initiatives grounded in the concrete figures above.
        4. If the user requests a chart or visualization: Explain the distribution, quartiles, anomalies, and business implications.
        5. Format using clean GitHub-flavored markdown with bold metrics and bullet points.
        """

        llm_response = self.ask_llm(
            prompt=prompt,
            system_instruction="You are an enterprise AI Chief Data Scientist. Provide crisp, structured, boardroom-ready answers grounded in data."
        )

        insights_text = ""
        if llm_response.get("success") and llm_response.get("content"):
            insights_text = llm_response["content"].strip()
        else:
            # Dynamic, context-aware local intelligence engine
            insights_text = self._generate_dynamic_answer(
                query=query,
                df=df,
                best_cat=calc_cat,
                best_num=calc_num,
                top_groups=top_groups_table,
                metric_stats=metric_stats,
                is_greeting=is_greeting,
                is_conversational=is_conversational,
                is_summary=is_summary,
                is_suggestion=is_suggestion,
                chart_payload=chart_payload,
                sample_metrics=sample_metrics,
                cat_summary=cat_summary
            )

        return {
            "query": query,
            "insights": insights_text,
            "target_cat": best_cat or "",
            "target_num": best_num or "",
            "chart": chart_payload,
            "code_snippet": code_snippet,
            "top_groups": top_groups_table,
            "model_used": llm_response.get("model_used", "Cortex Autonomous Analytical Engine")
        }

    def _generate_dynamic_answer(
        self,
        query: str,
        df: pd.DataFrame,
        best_cat: str,
        best_num: str,
        top_groups: List[Dict[str, Any]],
        metric_stats: Dict[str, Any],
        is_greeting: bool,
        is_conversational: bool,
        is_summary: bool,
        is_suggestion: bool,
        chart_payload: Optional[Dict[str, Any]],
        sample_metrics: Dict[str, Any] = None,
        cat_summary: Dict[str, Any] = None
    ) -> str:
        """
        Dynamically generates natural, context-tailored intelligence when running locally.
        Ensures diverse, intelligent responses formatted to enterprise executive standards.
        """
        clean_num = best_num.replace('_', ' ').title() if best_num else "Value"
        clean_cat = best_cat.replace('_', ' ').title() if best_cat else "Segment"
        sample_metrics = sample_metrics or {}
        cat_summary = cat_summary or {}

        # 1. Conversational Feedback / User Correction
        if is_conversational:
            num_cols = list(sample_metrics.keys())
            cat_cols = list(cat_summary.keys())
            return f"""### Axiom Analytical Copilot

Understood! I am actively analyzing your dataset containing **{len(df):,} records** and **{len(df.columns)} operational dimensions**.

Here is what is currently available:
- **Numerical Metrics**: {', '.join([c.replace('_', ' ').title() for c in num_cols[:4]])}
- **Categorical Segments**: {', '.join([c.replace('_', ' ').title() for c in cat_cols[:4]])}

Tell me how you would like to proceed:
1. **Explain the dataset**: Ask *"What all this data is about?"*
2. **Key Metric Totals**: Ask *"What is the total revenue and profit?"*
3. **Regional Breakdown**: Ask *"Show sales by region"*
4. **Strategic Initiatives**: Ask *"Give suggestions to optimize margin"*
"""

        # 2. Greeting / Introductory intent
        if is_greeting:
            num_cols = list(sample_metrics.keys())
            cat_cols = list(cat_summary.keys())
            return f"""### Axiom Copilot Ready

Loaded **{len(df):,} records** across **{len(df.columns)} operational dimensions**.

- **Core Commercial Metrics**: {', '.join([c.replace('_', ' ').title() for c in num_cols[:4]])}
- **Primary Segmentation Dimensions**: {', '.join([c.replace('_', ' ').title() for c in cat_cols[:4]])}

How can I assist your business analysis today?
- Ask *"What all this data is about?"* for an executive dataset briefing.
- Ask *"Show violin distribution of Sales"* for deep dispersion analytics.
- Ask *"Break down Sales by Region"* for territorial rankings.
"""

        # 3. Summary & Dataset Overview Request
        if is_summary:
            # Calculate core financial metrics from sample_metrics
            sales_col = next((c for c in sample_metrics if any(k in c.lower() for k in ["sales", "revenue", "turnover", "gross"])), None)
            profit_col = next((c for c in sample_metrics if any(k in c.lower() for k in ["profit", "net_profit", "earnings"])), None)
            qty_col = next((c for c in sample_metrics if any(k in c.lower() for k in ["quantity", "volume", "units"])), None)

            total_sales = sample_metrics.get(sales_col, {}).get("total", 0) if sales_col else 0
            total_profit = sample_metrics.get(profit_col, {}).get("total", 0) if profit_col else 0
            margin_pct = (total_profit / total_sales * 100) if total_sales > 0 else 0
            avg_ticket = sample_metrics.get(sales_col, {}).get("average", 0) if sales_col else 0

            lines = [
                f"### Executive Dataset Overview & Business Scope",
                f"This dataset contains **{len(df):,} individual commercial transactions** across **{len(df.columns)} distinct operational columns**.",
                "",
                "#### 📊 High-Level Commercial Performance",
            ]
            if total_sales > 0:
                lines.append(f"- **Gross Turnover / Sales**: **${total_sales:,.2f}**")
            if total_profit > 0:
                lines.append(f"- **Operating Profit**: **${total_profit:,.2f}** (Operating Margin: **{margin_pct:.2f}%**)")
            if avg_ticket > 0:
                lines.append(f"- **Average Order Value (AOV)**: **${avg_ticket:,.2f}**")
            if qty_col:
                total_qty = sample_metrics.get(qty_col, {}).get("total", 0)
                lines.append(f"- **Total Units Sold**: **{int(total_qty):,} units**")

            lines.append("")
            lines.append("#### 🌐 Operational Segmentation & Scope")
            for col, info in list(cat_summary.items())[:4]:
                clean_name = col.replace('_', ' ').title()
                uniq = info.get("unique_count", 0)
                top_items = list(info.get("leading_values", {}).keys())
                top_str = ", ".join([str(k) for k in top_items[:3]])
                lines.append(f"- **{clean_name}**: **{uniq} distinct categories** (e.g. *{top_str}*)")

            lines.append("")
            lines.append("#### 💡 Recommended Questions to Ask")
            first_cat = list(cat_summary.keys())[0] if cat_summary else "Region"
            first_num = list(sample_metrics.keys())[0] if sample_metrics else "Sales"
            lines.append(f"1. *\"Break down {first_num.replace('_', ' ').title()} by {first_cat.replace('_', ' ').title()}\"*")
            lines.append(f"2. *\"Show distribution of {first_num.replace('_', ' ').title()}\"*")
            lines.append("3. *\"What are our top recommendations to improve profit margin?\"*")
            lines.append("4. *\"Detect anomalies and outliers in transactions\"*")

            return "\n".join(lines)

        # 4. Strategic Suggestions & Recommendations
        if is_suggestion:
            lines = [
                f"### 💡 Strategic Growth & Margin Optimization Initiatives",
                f"Based on rigorous statistical profiling of your **{len(df):,} transaction records**, here are prioritized, high-impact business initiatives:",
                ""
            ]
            if top_groups:
                leader = top_groups[0]
                runner_up = top_groups[1] if len(top_groups) > 1 else None
                lines.append(f"#### 1. Scale High-Yield Driver: **{leader['category']}**")
                lines.append(f"- **Opportunity**: Currently leads with **${leader['total']:,.2f}** in total {clean_num} (averaging **${leader['average']:,.2f}** across {leader['volume']} orders).")
                lines.append(f"- **Action**: Reallocate 15% of discretionary marketing budget into {leader['category']} campaigns and expand bundled offerings.")
                lines.append("")

                if runner_up:
                    lines.append(f"#### 2. Revitalize Secondary Tier: **{runner_up['category']}**")
                    lines.append(f"- **Opportunity**: Captures **${runner_up['total']:,.2f}** with an average ticket of **${runner_up['average']:,.2f}**.")
                    lines.append(f"- **Action**: Deploy targeted loyalty incentives to raise purchase frequency and close the performance gap.")
                    lines.append("")

                lines.append("#### 3. Protect Operating Margin Integrity")
                lines.append("- **Opportunity**: Analyze tail-end transactions with high discounting rates that dilute bottom-line profit.")
                lines.append("- **Action**: Enforce hard discount approval floors and audit contract pricing for long-tail clients.")
            else:
                lines.append("#### 1. Cohort Segmentation")
                lines.append("- **Action**: Partition customer accounts by recency, frequency, and monetary value (RFM) to tailor pricing strategies.")
                lines.append("#### 2. Operational Cost Containment")
                lines.append("- **Action**: Audit variance across transactional distribution to standardize fulfillment costs.")

            return "\n".join(lines)

        # 5. Chart / Visualization Inquiry (Only when chart_payload is explicitly generated)
        if chart_payload:
            chart_type = chart_payload.get("type", "chart").replace("_", " ").title()
            med = metric_stats.get("median", 0)
            mean = metric_stats.get("mean", 0)
            q25 = metric_stats.get("q25", 0)
            q75 = metric_stats.get("q75", 0)
            iqr_spread = round(q75 - q25, 2)

            lines = [
                f"### {chart_type} Analysis: {clean_num} across {clean_cat}",
                f"Interactive **{chart_type} visualization** rendered below based on **{len(df):,} records**.",
                "",
                "#### Distribution Telemetry",
                f"- **Median Benchmark**: **${med:,.2f}**",
                f"- **Parametric Mean**: **${mean:,.2f}**" + (" (indicates right-skewed upper tail)" if mean > med else ""),
                f"- **Interquartile Range (IQR)**: **${q25:,.2f}** to **${q75:,.2f}** (Spread: **${iqr_spread:,.2f}**)",
                f"- **Range**: Min **${metric_stats.get('min', 0):,.2f}** | Max **${metric_stats.get('max', 0):,.2f}**",
                "",
                "#### Strategic Observations"
            ]

            if top_groups:
                leader = top_groups[0]
                lines.append(f"1. **Primary Driver**: **{leader['category']}** leads volume with **${leader['total']:,.2f}** total {clean_num} across {leader['volume']} orders (averaging **${leader['average']:,.2f}**).")
                if len(top_groups) > 1:
                    secondary = top_groups[1]
                    lines.append(f"2. **Secondary Variance**: **{secondary['category']}** accounts for **${secondary['total']:,.2f}** total. Evaluate cross-selling strategies between both tiers.")
            else:
                lines.append(f"1. **Dispersion Control**: The spread between median (${med:,.2f}) and maximum (${metric_stats.get('max', 0):,.2f}) indicates high concentration in top contracts.")
                lines.append("2. **Standardization**: Establish consistent baseline pricing for middle-quartile transactions.")

            return "\n".join(lines)

        # 6. Default Metric Inquiry
        lines = [
            f"### Business Intelligence Analysis: {clean_num} across {clean_cat}",
            f"Evaluated **{len(df):,} records** focusing on **{clean_num}** by **{clean_cat}**.",
            ""
        ]

        if top_groups:
            top_leader = top_groups[0]
            lines.append(f"**Key Finding**: **{top_leader['category']}** leads overall commercial performance with **${top_leader['total']:,.2f}** in total {clean_num} (averaging **${top_leader['average']:,.2f}** per transaction across {top_leader['volume']} orders).")
            lines.append("")
            lines.append("#### 📊 Performance Breakdown")
            lines.append(f"| {clean_cat} | Total {clean_num} | Average | Volume |")
            lines.append("|---|---|---|---|")
            for g in top_groups:
                lines.append(f"| **{g['category']}** | ${g['total']:,.2f} | ${g['average']:,.2f} | {g['volume']} |")
            lines.append("")
            lines.append("#### 💡 Actionable Suggestions")
            lines.append(f"1. **Sustain Momentum in {top_leader['category']}**: Strengthen product margins and maintain healthy inventory buffers.")
            lines.append("2. **Eliminate Discount Leaks**: Audit lower-volume accounts to prevent margin dilution.")
        else:
            lines.append(f"Mean {clean_num} across operations is **${metric_stats.get('mean', 0):,.2f}** with median **${metric_stats.get('median', 0):,.2f}**.")

        return "\n".join(lines)

    def run(self, df: pd.DataFrame, query: Optional[str] = None) -> Dict[str, Any]:
        self.log("Running exploratory statistical profiling...")
        stats = self.compute_summary_stats(df)
        corrs = self.compute_correlations(df)

        query_result = None
        if query:
            query_result = self.answer_query(query, df)

        return {
            "agent": self.name,
            "role": self.role,
            "summary_statistics": stats,
            "correlations": corrs,
            "query_result": query_result,
            "logs": self.logs
        }


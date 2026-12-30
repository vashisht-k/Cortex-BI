import pandas as pd
import numpy as np
from typing import Dict, Any, List
from backend.agents.base_agent import BaseAgent

class VisualizationAgent(BaseAgent):
    """
    Automated Visualization Agent.
    Recommends and generates interactive charts (Bar, Line, Area, Scatter, Donut, Heatmap)
    formatted specifically for frontend Recharts rendering.
    """
    def __init__(self):
        super().__init__(
            name="Visualization Agent",
            role="visualization",
            description="Designs appropriate charts and transforms dataset into interactive visualization payloads."
        )

    def generate_recommended_charts(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Automatically constructs a suite of recommended charts for the dataset."""
        self.log("Evaluating dataset schema for optimal visual representations...")
        charts = []

        num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        cat_cols = df.select_dtypes(include=["object", "category"]).columns.tolist()

        # Check for potential date column
        date_col = None
        for col in df.columns:
            if "date" in col.lower() or "time" in col.lower() or "year" in col.lower() or "month" in col.lower():
                date_col = col
                break

        # 1. Temporal Line / Area Chart (if date column exists)
        if date_col and num_cols:
            try:
                temp_df = df.copy()
                temp_df[date_col] = pd.to_datetime(temp_df[date_col], errors="coerce")
                temp_df = temp_df.dropna(subset=[date_col]).sort_values(by=date_col)
                temp_df["date_str"] = temp_df[date_col].dt.strftime("%Y-%m-%d")
                
                metric = num_cols[0]
                grouped = temp_df.groupby("date_str")[metric].sum().reset_index()
                chart_data = grouped.tail(30).to_dict(orient="records")

                charts.append({
                    "id": "trend_over_time",
                    "type": "area",
                    "title": f"Trend Analysis: {metric} Over Time",
                    "xAxis": "date_str",
                    "dataKey": metric,
                    "color": "#3b82f6",
                    "data": chart_data,
                    "description": f"Displays cumulative trajectory and temporal variations of {metric}."
                })
            except Exception:
                pass

        # 2. Categorical Comparison Bar Chart
        if cat_cols and num_cols:
            primary_cat = cat_cols[0]
            primary_num = num_cols[0]
            
            grouped = df.groupby(primary_cat)[primary_num].sum().reset_index()
            grouped = grouped.sort_values(by=primary_num, ascending=False).head(10)
            
            charts.append({
                "id": "category_bar",
                "type": "bar",
                "title": f"{primary_num} by {primary_cat}",
                "xAxis": primary_cat,
                "dataKey": primary_num,
                "color": "#10b981",
                "data": grouped.to_dict(orient="records"),
                "description": f"Compares aggregate performance across leading {primary_cat} segments."
            })

        # 3. Secondary Category Bar / Donut (if second category exists)
        if len(cat_cols) > 1:
            second_cat = cat_cols[1]
            counts = df[second_cat].value_counts().head(6).reset_index()
            counts.columns = [second_cat, "count"]
            
            charts.append({
                "id": "distribution_pie",
                "type": "donut",
                "title": f"Distribution of {second_cat}",
                "xAxis": second_cat,
                "dataKey": "count",
                "color": "#8b5cf6",
                "data": counts.to_dict(orient="records"),
                "description": f"Proportional breakdown across {second_cat} categories."
            })

        # 4. Two-Variable Scatter Plot (if 2+ numeric columns)
        if len(num_cols) >= 2:
            x_col = num_cols[0]
            y_col = num_cols[1]
            
            sample_df = df[[x_col, y_col]].dropna().head(60)
            scatter_data = sample_df.to_dict(orient="records")

            charts.append({
                "id": "relationship_scatter",
                "type": "scatter",
                "title": f"Relationship: {x_col} vs {y_col}",
                "xAxis": x_col,
                "dataKey": y_col,
                "color": "#f59e0b",
                "data": scatter_data,
                "description": f"Examines correlation, density, and variance between {x_col} and {y_col}."
            })

        # 5. Numerical Distribution Histogram (Bins)
        if num_cols:
            hist_col = num_cols[0]
            series = df[hist_col].dropna()
            if len(series) > 5:
                counts, bin_edges = np.histogram(series, bins=8)
                bin_data = []
                for i in range(len(counts)):
                    bin_label = f"{round(bin_edges[i], 1)}-{round(bin_edges[i+1], 1)}"
                    bin_data.append({"bin": bin_label, "frequency": int(counts[i])})

                charts.append({
                    "id": "metric_distribution",
                    "type": "histogram",
                    "title": f"Distribution Profile: {hist_col}",
                    "xAxis": "bin",
                    "dataKey": "frequency",
                    "color": "#ec4899",
                    "data": bin_data,
                    "description": f"Histogram displaying spread and clustering frequencies of {hist_col}."
                })

        self.log(f"Generated {len(charts)} specialized visual charts for the dataset.")
        return charts

    def run(self, df: pd.DataFrame) -> Dict[str, Any]:
        recommended_charts = self.generate_recommended_charts(df)
        return {
            "agent": self.name,
            "role": self.role,
            "chart_count": len(recommended_charts),
            "charts": recommended_charts,
            "logs": self.logs
        }

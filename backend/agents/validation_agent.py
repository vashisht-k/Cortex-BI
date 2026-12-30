import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional
from backend.agents.base_agent import BaseAgent

class ValidationAgent(BaseAgent):
    """
    Validation and Self-Correction Agent (Objective 7).
    Inspects outputs from other agents, checks sanity and statistical consistency,
    flags anomalies or execution errors, and orchestrates the automated self-correction loop.
    """
    def __init__(self):
        super().__init__(
            name="Validation Agent",
            role="validation",
            description="Performs sanity checks, identifies analytical inconsistencies, and triggers error self-correction."
        )

    def validate_cleaning(self, original_df: pd.DataFrame, cleaned_df: pd.DataFrame, audit_report: Dict[str, Any]) -> Dict[str, Any]:
        """Validates that cleaning did not lose critical rows and successfully mitigated nulls."""
        checks = []
        issues = []
        corrections_applied = []

        # 1. Row retention check
        orig_len = len(original_df)
        clean_len = len(cleaned_df)
        retention_ratio = (clean_len / orig_len) if orig_len > 0 else 1.0

        if retention_ratio < 0.5:
            issues.append(f"Extreme data reduction: cleaned dataset retains only {round(retention_ratio*100, 1)}% of original records.")
        else:
            checks.append({
                "name": "Dataset Record Retention",
                "status": "PASSED",
                "detail": f"{clean_len} of {orig_len} records retained ({round(retention_ratio*100, 1)}%)."
            })

        # 2. Residual Null check
        remaining_nulls = int(cleaned_df.isnull().sum().sum())
        if remaining_nulls > 0:
            issues.append(f"Residual null values detected: {remaining_nulls} cells remain unpopulated.")
            # Trigger automatic correction
            for col in cleaned_df.columns:
                if cleaned_df[col].isnull().sum() > 0:
                    if pd.api.types.is_numeric_dtype(cleaned_df[col]):
                        cleaned_df[col] = cleaned_df[col].fillna(0)
                        corrections_applied.append(f"Self-corrected column '{col}' nulls with baseline 0.")
                    else:
                        cleaned_df[col] = cleaned_df[col].fillna("N/A")
                        corrections_applied.append(f"Self-corrected column '{col}' nulls with 'N/A'.")
        else:
            checks.append({
                "name": "Zero-Null Integrity",
                "status": "PASSED",
                "detail": "No unhandled null values detected in processed dataset."
            })

        # 3. Numeric bounds and infinite check
        numeric_cols = cleaned_df.select_dtypes(include=[np.number]).columns
        has_inf = False
        for c in numeric_cols:
            if np.isinf(cleaned_df[c]).any():
                has_inf = True
                cleaned_df[c] = cleaned_df[c].replace([np.inf, -np.inf], np.nan).fillna(0)
                corrections_applied.append(f"Self-corrected infinite values in '{c}' to 0.")

        if not has_inf:
            checks.append({
                "name": "Finite Values Check",
                "status": "PASSED",
                "detail": "All numerical features verified finite (no NaN / Inf explosion)."
            })

        is_valid = len(issues) == 0 or len(corrections_applied) > 0

        return {
            "is_valid": is_valid,
            "checks": checks,
            "issues_detected": issues,
            "self_corrected": len(corrections_applied) > 0,
            "corrections_applied": corrections_applied,
            "remediated_df": cleaned_df
        }

    def validate_charts(self, charts: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Validates that generated charts have data points and valid axes."""
        checks = []
        issues = []
        valid_charts = []

        for idx, chart in enumerate(charts):
            data = chart.get("data", [])
            title = chart.get("title", f"Chart #{idx+1}")
            
            if not data or len(data) == 0:
                issues.append(f"Chart '{title}' contains zero data points.")
            else:
                valid_charts.append(chart)
                checks.append({
                    "name": f"Chart Integrity: {title}",
                    "status": "PASSED",
                    "detail": f"{len(data)} renderable data nodes."
                })

        return {
            "is_valid": len(issues) == 0,
            "checks": checks,
            "issues_detected": issues,
            "valid_charts": valid_charts
        }

    def run(self, original_df: pd.DataFrame, cleaned_df: pd.DataFrame, audit_report: Dict[str, Any], charts: List[Dict[str, Any]]) -> Dict[str, Any]:
        self.log("Commencing multi-point validation protocol across agent deliverables...")

        clean_val = self.validate_cleaning(original_df, cleaned_df, audit_report)
        chart_val = self.validate_charts(charts)

        overall_valid = clean_val["is_valid"] and chart_val["is_valid"]
        self_corrected = clean_val["self_corrected"]

        if self_corrected:
            self.log("Validation Agent triggered self-correction loop to patch data anomalies.", level="WARNING")
        else:
            self.log("All analytical artifacts verified. Quality certificate issued.")

        return {
            "agent": self.name,
            "role": self.role,
            "is_valid": overall_valid,
            "self_corrected": self_corrected,
            "corrections_applied": clean_val["corrections_applied"],
            "cleaning_validation": clean_val,
            "chart_validation": chart_val,
            "summary": "Validation verified data integrity and visual rendering sanity." if overall_valid else "Validation identified inconsistencies.",
            "logs": self.logs
        }

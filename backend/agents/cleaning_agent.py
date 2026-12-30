import pandas as pd
import numpy as np
from typing import Dict, Any, List
from backend.agents.base_agent import BaseAgent

class DataCleaningAgent(BaseAgent):
    """
    Automated Data Quality & Cleaning Agent.
    Identifies missing values, duplicate records, incorrect data types, and outliers.
    Generates data quality score and cleans dataset.
    """
    def __init__(self):
        super().__init__(
            name="Data Cleaning Agent",
            role="cleaning",
            description="Inspects dataset quality, detects anomalies, handles nulls, duplicates, and outliers."
        )

    def audit_quality(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Calculates comprehensive data quality audit."""
        total_rows = len(df)
        total_cols = len(df.columns)
        total_cells = total_rows * total_cols if total_rows * total_cols > 0 else 1

        # Missing values
        null_counts = df.isnull().sum().to_dict()
        total_nulls = sum(null_counts.values())
        null_pct = (total_nulls / total_cells) * 100

        # Duplicates
        duplicate_rows = int(df.duplicated().sum())
        duplicate_pct = (duplicate_rows / total_rows * 100) if total_rows > 0 else 0

        # Outliers detection via IQR on numerical columns
        outlier_counts = {}
        total_outliers = 0
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        for col in numeric_cols:
            clean_series = df[col].dropna()
            if len(clean_series) > 4:
                q1 = clean_series.quantile(0.25)
                q3 = clean_series.quantile(0.75)
                iqr = q3 - q1
                if iqr > 0:
                    lower_bound = q1 - 1.5 * iqr
                    upper_bound = q3 + 1.5 * iqr
                    outliers = int(((clean_series < lower_bound) | (clean_series > upper_bound)).sum())
                    if outliers > 0:
                        outlier_counts[col] = outliers
                        total_outliers += outliers

        # Calculate Quality Score (0 - 100)
        # Deduct penalties for nulls, duplicates, outliers
        penalty_nulls = min(null_pct * 1.5, 40)
        penalty_dups = min(duplicate_pct * 2.0, 30)
        penalty_outliers = min((total_outliers / total_rows * 100 * 0.5) if total_rows > 0 else 0, 20)
        
        quality_score = max(5.0, round(100.0 - (penalty_nulls + penalty_dups + penalty_outliers), 1))

        # Detect potential type inconsistencies (e.g. date strings, currency symbols)
        type_recommendations = []
        for col in df.columns:
            if df[col].dtype == "object":
                sample_vals = df[col].dropna().astype(str).head(10).tolist()
                # Check for dates
                if any("/" in s or "-" in s for s in sample_vals) and any(any(c.isdigit() for c in s) for s in sample_vals):
                    try:
                        pd.to_datetime(df[col].dropna().head(5))
                        type_recommendations.append(f"Column '{col}' looks like a Date/Timestamp. Can be parsed to datetime.")
                    except Exception:
                        pass
                # Check for currency symbols or numbers formatted as strings
                if any("$" in s or "₹" in s or "Rs" in s or "%" in s for s in sample_vals):
                    type_recommendations.append(f"Column '{col}' contains currency or percentage symbols. Recommend numeric conversion.")

        return {
            "total_rows": total_rows,
            "total_columns": total_cols,
            "total_nulls": total_nulls,
            "null_percentage": round(null_pct, 2),
            "nulls_by_column": {k: int(v) for k, v in null_counts.items() if v > 0},
            "duplicate_rows": duplicate_rows,
            "duplicate_percentage": round(duplicate_pct, 2),
            "outliers_by_column": outlier_counts,
            "total_outliers": total_outliers,
            "quality_score": quality_score,
            "type_recommendations": type_recommendations
        }

    def clean_dataset(self, df: pd.DataFrame, handle_outliers: bool = False) -> Dict[str, Any]:
        """Applies automated data cleaning pipeline."""
        self.log("Starting automated data cleaning and quality remediation...")
        cleaned = df.copy()
        actions_taken = []

        initial_rows = len(cleaned)

        # 1. Deduplicate
        dups_count = int(cleaned.duplicated().sum())
        if dups_count > 0:
            cleaned = cleaned.drop_duplicates().reset_index(drop=True)
            actions_taken.append(f"Removed {dups_count} duplicate row(s).")
            self.log(f"Deduplication complete: dropped {dups_count} duplicate records.")

        # 2. String trimming & currency / number cleanup
        for col in cleaned.select_dtypes(include=["object"]).columns:
            cleaned[col] = cleaned[col].astype(str).str.strip()
            # If column contains only numbers after removing currency symbols
            sample = cleaned[col].dropna().head(10)
            if sample.str.replace(r"[\$,₹,€,£,%\s]", "", regex=True).str.replace(".", "", regex=False).str.isdigit().all():
                try:
                    cleaned[col] = cleaned[col].str.replace(r"[\$,₹,€,£,%\s]", "", regex=True)
                    cleaned[col] = pd.to_numeric(cleaned[col])
                    actions_taken.append(f"Parsed numeric values in column '{col}'.")
                except Exception:
                    pass

        # 3. Handle Missing Values
        numeric_cols = cleaned.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            null_count = int(cleaned[col].isnull().sum())
            if null_count > 0:
                median_val = cleaned[col].median()
                cleaned[col] = cleaned[col].fillna(median_val)
                actions_taken.append(f"Imputed {null_count} nulls in numeric column '{col}' with median ({round(median_val, 2)}).")

        categorical_cols = cleaned.select_dtypes(include=["object", "category"]).columns
        for col in categorical_cols:
            null_count = int(cleaned[col].isnull().sum())
            if null_count > 0:
                mode_series = cleaned[col].mode()
                fill_val = mode_series[0] if not mode_series.empty else "Unknown"
                cleaned[col] = cleaned[col].fillna(fill_val)
                actions_taken.append(f"Imputed {null_count} nulls in categorical column '{col}' with mode ('{fill_val}').")

        # 4. Outlier treatment (optional clipping via IQR bounds)
        if handle_outliers:
            for col in numeric_cols:
                q1 = cleaned[col].quantile(0.25)
                q3 = cleaned[col].quantile(0.75)
                iqr = q3 - q1
                if iqr > 0:
                    lb = q1 - 1.5 * iqr
                    ub = q3 + 1.5 * iqr
                    outliers_capped = ((cleaned[col] < lb) | (cleaned[col] > ub)).sum()
                    if outliers_capped > 0:
                        cleaned[col] = cleaned[col].clip(lower=lb, upper=ub)
                        actions_taken.append(f"Capped {outliers_capped} statistical outlier(s) in '{col}' using IQR boundaries.")

        final_audit = self.audit_quality(cleaned)
        self.log(f"Cleaning finished. Quality score improved to {final_audit['quality_score']}%")

        return {
            "cleaned_df": cleaned,
            "actions_taken": actions_taken,
            "initial_rows": initial_rows,
            "final_rows": len(cleaned),
            "final_audit": final_audit
        }

    def run(self, df: pd.DataFrame, handle_outliers: bool = False) -> Dict[str, Any]:
        audit_before = self.audit_quality(df)
        cleaning_result = self.clean_dataset(df, handle_outliers=handle_outliers)
        return {
            "agent": self.name,
            "role": self.role,
            "audit_before": audit_before,
            "audit_after": cleaning_result["final_audit"],
            "score_before": audit_before["quality_score"],
            "score_after": cleaning_result["final_audit"]["quality_score"],
            "actions_taken": cleaning_result["actions_taken"],
            "cleaned_df": cleaning_result["cleaned_df"],
            "logs": self.logs
        }

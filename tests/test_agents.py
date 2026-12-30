import sys
from pathlib import Path
import pandas as pd

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from backend.agents.cleaning_agent import DataCleaningAgent
from backend.agents.analysis_agent import DataAnalysisAgent
from backend.agents.visualization_agent import VisualizationAgent
from backend.agents.validation_agent import ValidationAgent
from backend.agents.report_agent import ReportAgent
from backend.agents.manager_agent import ManagerAgent

def test_multi_agent_pipeline():
    print("==================================================")
    print("[TEST] MULTI-AGENT DATA ANALYSIS PIPELINE")
    print("==================================================")

    sample_csv = ROOT_DIR / "backend" / "data" / "samples" / "ecommerce_sales.csv"
    assert sample_csv.exists(), f"Sample data file {sample_csv} not found!"

    raw_df = pd.read_csv(sample_csv)
    print(f"[OK] Loaded test dataset: {len(raw_df)} rows, {len(raw_df.columns)} columns.")

    # 1. Cleaning Agent
    print("\n[1/6] Running Data Cleaning Agent...")
    cleaner = DataCleaningAgent()
    clean_res = cleaner.run(raw_df, handle_outliers=True)
    assert clean_res["score_after"] >= clean_res["score_before"], "Quality score should not degrade after cleaning!"
    print(f"  -> Score Before: {clean_res['score_before']}% | Score After: {clean_res['score_after']}%")
    print(f"  -> Actions taken: {len(clean_res['actions_taken'])}")

    cleaned_df = clean_res["cleaned_df"]

    # 2. Analysis Agent
    print("\n[2/6] Running Data Analysis Agent...")
    analyzer = DataAnalysisAgent()
    analysis_res = analyzer.run(cleaned_df, query="Which product category is most profitable?")
    assert "summary_statistics" in analysis_res, "Summary stats missing!"
    print(f"  -> Analyzed {len(analysis_res['summary_statistics']['numerical_summary'])} numerical features.")
    print(f"  -> Found {len(analysis_res['correlations']['top_correlations'])} top correlation pairs.")

    # 3. Visualization Agent
    print("\n[3/6] Running Visualization Agent...")
    visualizer = VisualizationAgent()
    viz_res = visualizer.run(cleaned_df)
    assert viz_res["chart_count"] > 0, "No charts generated!"
    print(f"  -> Generated {viz_res['chart_count']} visual charts ({[c['type'] for c in viz_res['charts']]}).")

    # 4. Validation Agent
    print("\n[4/6] Running Validation Agent...")
    validator = ValidationAgent()
    val_res = validator.run(raw_df, cleaned_df, clean_res["audit_after"], viz_res["charts"])
    assert val_res["is_valid"] is True, "Validation failed!"
    print(f"  -> Validation result: VALID={val_res['is_valid']}, SELF_CORRECTED={val_res['self_corrected']}")

    # 5. Report Agent
    print("\n[5/6] Running Report Agent...")
    reporter = ReportAgent()
    rep_res = reporter.run("ecommerce_sales.csv", clean_res, analysis_res, val_res)
    assert "full_markdown" in rep_res["report"], "Markdown report missing!"
    print(f"  -> Report generated successfully ({len(rep_res['report']['full_markdown'])} chars).")

    # 6. End-to-End Manager Pipeline
    print("\n[6/6] Running Manager Agent End-to-End...")
    manager = ManagerAgent()
    pipeline_res = manager.run(raw_df, "ecommerce_sales.csv", "Analyze sales drivers")
    assert pipeline_res["success"] is True, "Manager pipeline failed!"
    print(f"  -> Pipeline executed in {pipeline_res['duration_seconds']}s with {len(pipeline_res['timeline'])} timeline steps.")

    print("\n[PASS] ALL AGENTS VERIFIED AND PASSING SUCCESSFULLY!")

if __name__ == "__main__":
    test_multi_agent_pipeline()

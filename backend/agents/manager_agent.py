import time
import pandas as pd
from typing import Dict, Any, List, Optional
from backend.agents.base_agent import BaseAgent
from backend.agents.cleaning_agent import DataCleaningAgent
from backend.agents.analysis_agent import DataAnalysisAgent
from backend.agents.visualization_agent import VisualizationAgent
from backend.agents.validation_agent import ValidationAgent
from backend.agents.report_agent import ReportAgent

class ManagerAgent(BaseAgent):
    """
    Central Manager Agent (Objective 3).
    Understands user natural language query, plans workflow,
    coordinates specialized agents, and supervises self-correction.
    """
    def __init__(self):
        super().__init__(
            name="Manager Agent",
            role="manager",
            description="Coordinates task decomposition, plans multi-agent pipeline, and supervises workflow execution."
        )
        self.cleaning_agent = DataCleaningAgent()
        self.analysis_agent = DataAnalysisAgent()
        self.visualization_agent = VisualizationAgent()
        self.validation_agent = ValidationAgent()
        self.report_agent = ReportAgent()

    def plan_workflow(self, query: str = "", dataset_name: str = "dataset") -> List[Dict[str, Any]]:
        """Decomposes the analytical objective into specialized agent tasks."""
        self.log(f"Planning multi-agent workflow for query: '{query or 'Comprehensive Analysis'}' on {dataset_name}")
        tasks = [
            {
                "id": "task_cleaning",
                "agent": "Data Cleaning Agent",
                "role": "cleaning",
                "task": "Audit data quality, remove duplicates, handle missing values and outliers",
                "status": "ready"
            },
            {
                "id": "task_analysis",
                "agent": "Data Analysis Agent",
                "role": "analysis",
                "task": "Compute descriptive statistics, correlations, and extract key analytical insights",
                "status": "pending"
            },
            {
                "id": "task_visualization",
                "agent": "Visualization Agent",
                "role": "visualization",
                "task": "Synthesize optimal interactive charts and visual distribution profiles",
                "status": "pending"
            },
            {
                "id": "task_validation",
                "agent": "Validation Agent",
                "role": "validation",
                "task": "Audit data integrity, check sanity of outputs, and apply self-correction if required",
                "status": "pending"
            },
            {
                "id": "task_reporting",
                "agent": "Report Agent",
                "role": "report",
                "task": "Compile unified executive intelligence report and strategic takeaways",
                "status": "pending"
            }
        ]
        return tasks

    def execute_pipeline(self, df: pd.DataFrame, dataset_name: str = "Dataset", query: str = "") -> Dict[str, Any]:
        """
        Executes the complete multi-agent pipeline sequentially,
        with validation and self-correction.
        """
        start_time = time.time()
        workflow_timeline = []

        def record_step(agent_name: str, action: str, status: str, details: Any = None):
            workflow_timeline.append({
                "time": time.strftime("%H:%M:%S"),
                "agent": agent_name,
                "action": action,
                "status": status,
                "details": details
            })

        # Step 1: Manager Plans
        record_step(self.name, "Formulated multi-agent execution plan", "COMPLETED", {"query": query, "rows": len(df)})

        # Step 2: Cleaning Agent
        record_step(self.cleaning_agent.name, "Auditing and cleaning dataset", "RUNNING")
        clean_result = self.cleaning_agent.run(df, handle_outliers=False)
        cleaned_df = clean_result["cleaned_df"]
        record_step(
            self.cleaning_agent.name,
            f"Quality upgraded {clean_result['score_before']}% ➔ {clean_result['score_after']}%",
            "COMPLETED",
            {"actions": clean_result["actions_taken"]}
        )

        # Step 3: Analysis Agent
        record_step(self.analysis_agent.name, "Computing statistics & correlations", "RUNNING")
        analysis_result = self.analysis_agent.run(cleaned_df, query=query)
        record_step(self.analysis_agent.name, "Statistical profiling complete", "COMPLETED")

        # Step 4: Visualization Agent
        record_step(self.visualization_agent.name, "Generating interactive charts", "RUNNING")
        viz_result = self.visualization_agent.run(cleaned_df)
        record_step(self.visualization_agent.name, f"Synthesized {viz_result['chart_count']} visual representations", "COMPLETED")

        # Step 5: Validation Agent & Self-Correction
        record_step(self.validation_agent.name, "Executing integrity and sanity verification", "RUNNING")
        val_result = self.validation_agent.run(
            original_df=df,
            cleaned_df=cleaned_df,
            audit_report=clean_result["audit_after"],
            charts=viz_result["charts"]
        )

        if val_result.get("self_corrected"):
            record_step(
                self.validation_agent.name,
                "Identified anomalies: executed self-correction feedback loop",
                "SELF_CORRECTED",
                {"corrections": val_result["corrections_applied"]}
            )
        else:
            record_step(self.validation_agent.name, "Validation verified: all sanity checks passed", "COMPLETED")

        # Step 6: Report Agent
        record_step(self.report_agent.name, "Compiling executive intelligence report", "RUNNING")
        report_result = self.report_agent.run(
            dataset_name=dataset_name,
            cleaning_data=clean_result,
            analysis_data=analysis_result,
            validation_data=val_result,
            user_query=query
        )
        record_step(self.report_agent.name, "Executive report synthesized successfully", "COMPLETED")

        total_duration = round(time.time() - start_time, 2)
        record_step(self.name, f"All agent tasks delivered in {total_duration}s", "COMPLETED")

        return {
            "success": True,
            "duration_seconds": total_duration,
            "timeline": workflow_timeline,
            "cleaning": clean_result,
            "analysis": analysis_result,
            "visualization": viz_result,
            "validation": val_result,
            "report": report_result,
            "cleaned_df_preview": cleaned_df.head(50).to_dict(orient="records"),
            "columns": list(cleaned_df.columns),
            "row_count": len(cleaned_df)
        }

    def run(self, df: pd.DataFrame, dataset_name: str = "Dataset", query: str = "") -> Dict[str, Any]:
        return self.execute_pipeline(df, dataset_name, query)

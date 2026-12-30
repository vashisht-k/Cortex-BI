import io
import sys
import traceback
import pandas as pd
import numpy as np
from typing import Dict, Any

class CodeSandbox:
    """
    Agentic Python code sandbox for data analysis.
    Executes generated data operations safely, isolates output,
    and returns tracebacks to empower the Validation Agent's self-correction loop.
    """

    @staticmethod
    def execute(code: str, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Executes code with `df` available in the local scope.
        Returns:
            success: bool
            stdout: str
            result: any
            error: str (traceback if failed)
        """
        # Clean markdown code blocks if present
        clean_code = code.strip()
        if clean_code.startswith("```python"):
            clean_code = clean_code[9:]
        elif clean_code.startswith("```"):
            clean_code = clean_code[3:]
        if clean_code.endswith("```"):
            clean_code = clean_code[:-3]
        clean_code = clean_code.strip()

        stdout_capture = io.StringIO()
        old_stdout = sys.stdout

        # Local environment with standard analytics libraries
        local_scope = {
            "df": df.copy(),
            "pd": pd,
            "np": np,
            "result": None
        }

        try:
            sys.stdout = stdout_capture
            exec(clean_code, {"__builtins__": __builtins__}, local_scope)
            sys.stdout = old_stdout

            output_text = stdout_capture.getvalue()
            res = local_scope.get("result", None)

            # If result is DataFrame, convert to serializable dict
            if isinstance(res, pd.DataFrame):
                res = res.head(50).to_dict(orient="records")
            elif isinstance(res, pd.Series):
                res = res.head(50).to_dict()

            return {
                "success": True,
                "code_executed": clean_code,
                "stdout": output_text,
                "result": res,
                "modified_df": local_scope.get("df") if not local_scope["df"].equals(df) else None,
                "error": None
            }
        except Exception as e:
            sys.stdout = old_stdout
            tb = traceback.format_exc()
            return {
                "success": False,
                "code_executed": clean_code,
                "stdout": stdout_capture.getvalue(),
                "result": None,
                "error": f"{type(e).__name__}: {str(e)}",
                "traceback": tb
            }

sandbox = CodeSandbox()

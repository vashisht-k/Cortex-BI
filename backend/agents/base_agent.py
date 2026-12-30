import time
from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from backend.core.llm_client import llm_client

class BaseAgent(ABC):
    """
    Abstract base class for all specialized agents in the Multi-Agent System.
    """
    def __init__(self, name: str, role: str, description: str):
        self.name = name
        self.role = role
        self.description = description
        self.logs: List[Dict[str, Any]] = []

    def log(self, message: str, level: str = "INFO", details: Optional[Any] = None):
        entry = {
            "timestamp": time.strftime("%H:%M:%S"),
            "agent": self.name,
            "level": level,
            "message": message,
            "details": details
        }
        self.logs.append(entry)

    def ask_llm(self, prompt: str, system_instruction: str = "") -> Dict[str, Any]:
        """Queries the assigned LLM with automatic key pool rotation."""
        return llm_client.generate(
            prompt=prompt,
            system_instruction=system_instruction or f"You are an elite Autonomous AI Data Scientist and Business Intelligence Partner at Cortex BI. Provide crisp, accurate, executive-level insights and high-ROI recommendations.",
            agent_type=self.role
        )

    @abstractmethod
    def run(self, *args, **kwargs) -> Dict[str, Any]:
        """Execute the agent's core task."""
        pass

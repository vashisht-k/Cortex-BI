import os
from pathlib import Path
from dotenv import load_dotenv

# Find root .env or backend .env
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
BACKEND_DIR = Path(__file__).resolve().parent.parent

load_dotenv(ROOT_DIR / ".env")
load_dotenv(BACKEND_DIR / ".env")

# OpenRouter API Key Pool (loaded from .env / environment variables)
_raw_keys = os.getenv("OPENROUTER_API_KEYS", "")
if _raw_keys:
    API_KEYS = [k.strip() for k in _raw_keys.split(",") if k.strip()]
else:
    single_key = os.getenv("OPENROUTER_API_KEY", "")
    API_KEYS = [single_key.strip()] if single_key.strip() else []

# Active, verified Free OpenRouter Models by specialized role
AGENT_MODELS = {
    "manager": "inclusionai/ling-3.0-flash-sante:free",
    "cleaning": "inclusionai/ling-3.0-flash-sante:free",
    "analysis": "inclusionai/ling-3.0-flash-sante:free",
    "visualization": "inclusionai/ling-3.0-flash-sante:free",
    "validation": "inclusionai/ling-3.0-flash-sante:free",
    "report": "inclusionai/ling-3.0-flash-sante:free",
}

# Reliable fallback free models if primary encounters quota or load
FALLBACK_FREE_MODELS = [
    "inclusionai/ling-3.0-flash-sante:free",
    "qwen/qwen3.8-27b:free",
    "liquid/lfm-2.5-2.6b:free",
    "dots-studio/dots-3-note-preview:free",
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free"
]

SAMPLES_DIR = BACKEND_DIR / "data" / "samples"
UPLOAD_DIR = BACKEND_DIR / "data" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

import json
import logging
import time
import requests
from typing import Optional, Dict, Any, List
from backend.core.config import API_KEYS, AGENT_MODELS, FALLBACK_FREE_MODELS

logger = logging.getLogger("MultiAgent.LLMClient")

class LLMClient:
    def __init__(self):
        self.api_keys = list(API_KEYS)
        self.current_key_idx = 0
        self.key_cooldowns: Dict[str, float] = {}

    def _get_active_key(self) -> Optional[str]:
        if not self.api_keys:
            return None
        now = time.time()
        for _ in range(len(self.api_keys)):
            key = self.api_keys[self.current_key_idx]
            self.current_key_idx = (self.current_key_idx + 1) % len(self.api_keys)
            cooldown = self.key_cooldowns.get(key, 0)
            if now > cooldown:
                return key
        # If all keys cooled down, pick the one with oldest cooldown
        oldest_key = min(self.key_cooldowns.keys(), key=lambda k: self.key_cooldowns[k], default=self.api_keys[0])
        return oldest_key

    def _mark_key_rate_limited(self, key: str, cooldown_secs: float = 60.0):
        self.key_cooldowns[key] = time.time() + cooldown_secs
        logger.warning(f"Key {key[:14]}... marked as rate-limited for {cooldown_secs}s")

    def generate(
        self,
        prompt: str,
        system_instruction: str = "You are a professional AI Data Analyst agent.",
        agent_type: str = "manager",
        temperature: float = 0.2,
        max_tokens: int = 1500,
        response_json: bool = False
    ) -> Dict[str, Any]:
        """
        Sends generation request to OpenRouter with automatic key rotation and model fallback.
        """
        primary_model = AGENT_MODELS.get(agent_type, "openrouter/free")
        candidate_models = [primary_model] + [m for m in FALLBACK_FREE_MODELS if m != primary_model]

        headers_base = {
            "HTTP-Referer": "https://cortex-bi.io",
            "X-Title": "Cortex BI Autonomous Enterprise Analytics",
            "Content-Type": "application/json"
        }

        # Try active free models with responsive 10s timeout
        for model in candidate_models[:2]:
            api_key = self._get_active_key()
            if not api_key:
                break

            headers = dict(headers_base)
            headers["Authorization"] = f"Bearer {api_key}"

            payload = {
                "model": model,
                "messages": [
                    {"role": "system", "content": system_instruction},
                    {"role": "user", "content": prompt}
                ],
                "temperature": temperature,
                "max_tokens": max_tokens
            }

            try:
                resp = requests.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=10.0
                )

                if resp.status_code == 200:
                    data = resp.json()
                    if "choices" in data and len(data["choices"]) > 0:
                        msg = data["choices"][0].get("message", {})
                        content = (msg.get("content") or msg.get("reasoning") or "").strip()
                        if content:
                            return {
                                "success": True,
                                "content": content,
                                "model_used": model,
                                "key_used": api_key[:12] + "...",
                                "tokens": data.get("usage", {})
                            }
                elif resp.status_code == 429:
                    self._mark_key_rate_limited(api_key, cooldown_secs=30.0)
            except Exception as e:
                logger.debug(f"Attempt failed for model {model}: {e}")
                pass

        # If OpenRouter is unavailable or completely timed out, return fallback response
        return {
            "success": False,
            "content": "",
            "model_used": "local_fallback",
            "error": "All OpenRouter free model attempts were busy or rate-limited. Falling back to local intelligence."
        }

# Global singleton
llm_client = LLMClient()

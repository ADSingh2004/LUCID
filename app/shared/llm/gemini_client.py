"""
Shared Gemini LLM Client
Used by both Baseline and LUCID modes to ensure identical LLM access.
"""

from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.core.config import settings
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from typing import Optional, Any


class GeminiClient:
    """
    Unified Gemini API client for both baseline and LUCID modes.
    Ensures fair comparison by using the same underlying API for both systems.
    """
    
    def __init__(self):
        self.baseline_model = settings.BASELINE_MODEL
        self.lucid_model = settings.LUCID_MODEL
        self.baseline_api_key = settings.BASELINE_API_KEY
        self.lucid_api_key = settings.LUCID_API_KEY

    @retry(
        stop=stop_after_attempt(4),
        wait=wait_exponential(multiplier=1.5, min=2, max=10),
        retry=retry_if_exception_type(APIError),
        reraise=True
    )
    async def _call_gemini(
        self, 
        client: genai.Client, 
        model_name: str, 
        prompt: str, 
        schema: Optional[Any] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048
    ) -> str:
        """Internal method to call Gemini with retry logic."""
        config_args = {
            "temperature": temperature,
            "max_output_tokens": max_tokens,
        }
        if schema:
            config_args["response_mime_type"] = "application/json"
            config_args["response_schema"] = schema

        response = await client.aio.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(**config_args)
        )
        return response.text or "No response generated."

    async def generate_baseline_response(
        self, 
        prompt: str, 
        temperature: float = 0.7,
        max_tokens: int = 2048
    ) -> str:
        """
        Generate response using baseline model.
        Baseline gets simple context injection without cognitive processing.
        """
        try:
            client = genai.Client(api_key=self.baseline_api_key)
            return await self._call_gemini(
                client, 
                self.baseline_model, 
                prompt,
                temperature=temperature,
                max_tokens=max_tokens
            )
        except Exception as e:
            return f"Error communicating with Gemini (Baseline): {str(e)}"

    async def generate_lucid_response(
        self, 
        prompt: str, 
        schema: Optional[Any] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048
    ) -> str:
        """
        Generate response using LUCID model.
        LUCID gets full orchestrated context with reasoning and validation.
        """
        try:
            client = genai.Client(api_key=self.lucid_api_key)
            return await self._call_gemini(
                client, 
                self.lucid_model, 
                prompt,
                schema=schema,
                temperature=temperature,
                max_tokens=max_tokens
            )
        except Exception as e:
            return f"Error communicating with Gemini (LUCID): {str(e)}"

    async def generate_response(
        self, 
        prompt: str, 
        mode: str = "baseline",
        schema: Optional[Any] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048
    ) -> str:
        """
        Universal method to generate responses.
        Routes to appropriate model based on mode.
        """
        if mode == "baseline":
            return await self.generate_baseline_response(
                prompt, 
                temperature=temperature,
                max_tokens=max_tokens
            )
        else:
            return await self.generate_lucid_response(
                prompt, 
                schema=schema,
                temperature=temperature,
                max_tokens=max_tokens
            )

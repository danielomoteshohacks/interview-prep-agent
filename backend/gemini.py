"""One place that builds the Gemini client.

The client is created on first use rather than at import time, so the server can
start (and the tests can run) without a key, and a missing key produces a clear
error on the request that needs it.
"""
import os
from functools import lru_cache

from dotenv import load_dotenv
from google import genai

load_dotenv()

# Configurable because Google retires model ids; gemini-2.5-flash, which this
# project first used, was shut down on 1 December 2026.
MODEL = os.getenv("GEMINI_MODEL") or "gemini-3.5-flash-lite"


class GeminiNotConfigured(RuntimeError):
    pass


@lru_cache(maxsize=1)
def _client(api_key: str):
    return genai.Client(api_key=api_key)


def get_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise GeminiNotConfigured("GEMINI_API_KEY is not set on the server.")
    return _client(api_key)

"""Test setup: a throwaway SQLite database and a fake Gemini client.

No test here talks to Google or Tavily. The fake returns fixed JSON shaped like
the schemas the app asks Gemini for, and records the prompts it was given.
"""
import io
import json
import os
import sys
import tempfile
from types import SimpleNamespace

# Must be set before the app modules are imported, because they read them at import.
_db_dir = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_db_dir}/test.db"
os.environ["JWT_SECRET_KEY"] = "test-only-secret-key-not-used-anywhere-else"
os.environ["GEMINI_API_KEY"] = "fake-key-for-tests"
os.environ["TAVILY_API_KEY"] = ""
os.environ["ALLOWED_ORIGINS"] = "https://app.example.test"
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import fitz
import pytest
from fastapi.testclient import TestClient

import gemini
import main
import models

FAKE_RESPONSES = {
    "ResumeData": {"skills": ["Python"], "experience": ["Built an API"], "education": ["BSc"]},
    "GapAnalysis": {"matched_skills": ["Python"], "missing_skills": ["Kubernetes"],
                    "weak_bullets": [], "alignment_summary": "Partial fit."},
    "EvaluationResponse": {"technical_feedback": "Name the trade-off.", "behavioral_feedback": "Add a metric.",
                           "cultural_alignment": "Unclear.", "hiring_signal": "Leaning No",
                           "next_question": "How did you measure that?"},
}


class FakeGemini:
    def __init__(self):
        self.calls = []
        self.error = None
        self.models = SimpleNamespace(generate_content=self.generate_content)

    def generate_content(self, model, contents, config=None):
        if self.error:
            raise self.error
        self.calls.append(contents)
        schema = getattr(config, "response_schema", None)
        if schema:
            return SimpleNamespace(text=json.dumps(FAKE_RESPONSES[schema.__name__]))
        if isinstance(contents, list):  # screenshot transcription
            return SimpleNamespace(text="Backend Engineer. Requires Python.")
        return SimpleNamespace(text="Tell me about a time you owned a failure.")


@pytest.fixture
def fake_gemini(monkeypatch):
    fake = FakeGemini()
    monkeypatch.setattr(gemini, "get_client", lambda: fake)
    return fake


@pytest.fixture
def client():
    models.Base.metadata.drop_all(bind=main.engine)
    models.Base.metadata.create_all(bind=main.engine)
    return TestClient(main.app)


def signup_and_login(client, email):
    password = "a-test-password"
    assert client.post("/auth/signup", json={"email": email, "password": password}).status_code == 200
    res = client.post("/auth/login", data={"username": email, "password": password})
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def make_pdf(text="Synthetic Candidate. Skills: Python, SQL."):
    """A generated, clearly fake resume. Never put a real one in the tests."""
    doc = fitz.open()
    page = doc.new_page()
    if text:
        page.insert_text((72, 72), text)
    return io.BytesIO(doc.tobytes())

import pytest
from google.genai import errors as genai_errors

import gemini
import models
from conftest import make_pdf, signup_and_login
from database import SessionLocal

SESSION_BODY = {"company_name": "Example Corp", "job_description": "Python backend engineer."}


def upload(client, headers, pdf=None, name="resume.pdf"):
    return client.post("/upload-resume", headers=headers,
                       files={"file": (name, pdf or make_pdf(), "application/pdf")})


def start(client, headers):
    resume_id = upload(client, headers).json()["resume_id"]
    res = client.post("/sessions", headers=headers, json={**SESSION_BODY, "resume_id": resume_id})
    assert res.status_code == 200
    return resume_id, res.json()


def turn_count():
    with SessionLocal() as db:
        return db.query(models.Turn).count()


def test_full_flow(client, fake_gemini):
    headers = signup_and_login(client, "ada@example.com")
    profile = client.put("/api/profile", headers=headers,
                         json={"industry": "Technology", "target_role": "Backend Engineer", "target_company": ""})
    assert profile.status_code == 200

    _, session = start(client, headers)
    assert session["first_question"] == "Tell me about a time you owned a failure."
    assert session["gap_analysis"]["missing_skills"] == ["Kubernetes"]
    assert session["company_researched"] is False

    res = client.post("/chat", headers=headers, json={"session_id": session["session_id"], "answer": "I added a cache."})
    assert res.status_code == 200
    assert res.json()["next_question"] == "How did you measure that?"
    assert "Backend Engineer" in fake_gemini.calls[-1]  # graded against the chosen role
    assert turn_count() == 3


@pytest.mark.parametrize("method,path,kwargs", [
    ("post", "/sessions", {"json": {**SESSION_BODY, "resume_id": 1}}),
    ("post", "/chat", {"json": {"session_id": 1, "answer": "hi"}}),
    ("put", "/api/profile", {"json": {"industry": "a", "target_role": "b"}}),
    ("post", "/upload-resume", {"files": {"file": ("a.pdf", b"x", "application/pdf")}}),
    ("post", "/job-description/extract", {"files": {"file": ("a.png", b"x", "image/png")}}),
])
def test_endpoints_require_a_valid_token(client, fake_gemini, method, path, kwargs):
    assert getattr(client, method)(path, **kwargs).status_code == 401
    bad = {"Authorization": "Bearer not-a-token"}
    assert getattr(client, method)(path, headers=bad, **kwargs).status_code == 401
    assert fake_gemini.calls == []


def test_other_users_cannot_use_your_resume_or_session(client, fake_gemini):
    owner = signup_and_login(client, "owner@example.com")
    resume_id, session = start(client, owner)
    intruder = signup_and_login(client, "intruder@example.com")
    calls, turns = len(fake_gemini.calls), turn_count()

    res = client.post("/sessions", headers=intruder, json={**SESSION_BODY, "resume_id": resume_id})
    assert res.status_code == 404
    res = client.post("/chat", headers=intruder, json={"session_id": session["session_id"], "answer": "hi"})
    assert res.status_code == 404
    assert (len(fake_gemini.calls), turn_count()) == (calls, turns)


def test_auth_rejects_bad_input(client):
    signup_and_login(client, "ada@example.com")
    again = client.post("/auth/signup", json={"email": "ada@example.com", "password": "a-test-password"})
    assert again.status_code == 400
    wrong = client.post("/auth/login", data={"username": "ada@example.com", "password": "nope-nope"})
    assert wrong.status_code == 401
    for password in ("short", "x" * 73):
        res = client.post("/auth/signup", json={"email": "b@example.com", "password": password})
        assert res.status_code == 422


def test_upload_rejects_bad_files(client, fake_gemini):
    headers = signup_and_login(client, "ada@example.com")
    assert upload(client, headers, name="resume.txt").status_code == 400
    assert upload(client, headers, pdf=b"not a pdf").status_code == 400
    assert upload(client, headers, pdf=make_pdf(text="")).status_code == 400
    assert upload(client, headers, pdf=b"0" * (4 * 1024 * 1024 + 1)).status_code == 413
    assert fake_gemini.calls == []


def test_screenshot_transcription(client, fake_gemini):
    headers = signup_and_login(client, "ada@example.com")
    res = client.post("/job-description/extract", headers=headers,
                      files={"file": ("jd.png", b"\x89PNG fake", "image/png")})
    assert res.json() == {"job_description": "Backend Engineer. Requires Python."}


def test_failed_grading_saves_nothing(client, fake_gemini):
    headers = signup_and_login(client, "ada@example.com")
    _, session = start(client, headers)
    before = turn_count()
    fake_gemini.error = genai_errors.APIError(429, {"error": {"status": "RESOURCE_EXHAUSTED"}})
    res = client.post("/chat", headers=headers, json={"session_id": session["session_id"], "answer": "hi"})
    assert res.status_code == 502
    assert "rate limited" in res.json()["detail"]
    assert turn_count() == before


def test_missing_gemini_key_is_a_clear_error(client, monkeypatch):
    headers = signup_and_login(client, "ada@example.com")
    monkeypatch.delenv("GEMINI_API_KEY")
    res = upload(client, headers)
    assert res.status_code == 503
    assert "GEMINI_API_KEY" in res.json()["detail"]


def test_cors_only_allows_configured_origins(client):
    def preflight(origin):
        return client.options("/chat", headers={"Origin": origin, "Access-Control-Request-Method": "POST"})

    assert preflight("https://app.example.test").headers["access-control-allow-origin"] == "https://app.example.test"
    assert "access-control-allow-origin" not in preflight("https://evil.example").headers

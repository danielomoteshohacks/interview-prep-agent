# Pragma

Pragma is a mock interview web app. You upload your resume and a job description, it compares the two, asks you an interview question, and gives written feedback and a follow-up question after each answer.

It is not deployed anywhere yet. [DEPLOY.md](DEPLOY.md) explains how to host it for free.

## What it does

- Email and password accounts. Each user can only use their own resumes and interview sessions.
- Reads the text of a PDF resume and uses Gemini to pull out skills, experience and education.
- Takes the job description as pasted text or as a PNG/JPEG screenshot, which Gemini transcribes.
- Optionally searches the web for the company (Tavily) before writing the first question.
- Lists matched and missing skills, then runs a text interview. Each answer gets technical, communication and culture feedback, a hiring signal and a follow-up question.

## Screenshots

Taken from the app running locally with synthetic data. No Gemini key was available, so the AI text marked `[stand-in AI]` comes from a small local stand-in server, not from a model.

![Landing page](docs/screenshots/landing.png)
![Resume and job description step](docs/screenshots/upload.png)
![Interview with feedback](docs/screenshots/interview.png)

## Stack

- Backend: Python 3.12, FastAPI, SQLAlchemy, SQLite locally or PostgreSQL (for example Supabase), JWT and bcrypt, PyMuPDF
- AI: Google Gemini through `google-genai`; LangGraph runs the four preparation steps in order; Tavily for optional web search
- Frontend: React, TypeScript, Vite, Tailwind CSS, Framer Motion

## Setup

You need Python 3.12 or newer, Node.js 22 and a free [Gemini API key](https://aistudio.google.com/apikey).

Backend:

```bash
git clone https://github.com/danielomoteshohacks/interview-prep-agent.git
cd interview-prep-agent/backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # then set JWT_SECRET_KEY and GEMINI_API_KEY
uvicorn main:app --reload
```

Frontend, in a second terminal:

```bash
cd interview-prep-agent/frontend
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:5173. Without `DATABASE_URL` the backend uses a local SQLite file. Without `TAVILY_API_KEY` it skips company research and says so in the app.

## Tests

```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest
```

The tests use a temporary SQLite database and a fake Gemini client, so they need no keys. They cover sign-up, login, upload, starting an interview, chat, the ownership checks, CORS, bad uploads and AI failures. CI runs them, plus the frontend lint and build.

## API

| Method | Path | Login required |
| --- | --- | --- |
| GET | `/` | No |
| POST | `/auth/signup`, `/auth/login` | No |
| PUT | `/api/profile` | Yes |
| POST | `/upload-resume` | Yes |
| POST | `/job-description/extract` | Yes |
| POST | `/sessions` | Yes, and the resume must be yours |
| POST | `/chat` | Yes, and the session must be yours |

## Limitations

- The AI features have only been tested against stand-ins. The quality of real Gemini and Tavily output has not been checked.
- PostgreSQL has not been tested; automated and browser tests used SQLite.
- Refreshing the page signs you out and leaves the interview. There is no page for past sessions.
- There is no rate limiting. On a public deployment, anyone who signs up uses your Gemini quota.
- No email verification or password reset.
- No database migrations. Tables are created on startup and later schema changes need manual work.
- Scanned (image only) resumes are not supported, and uploads are limited to 4 MB.
- Text only. There is no voice input.
- Resume text is stored in the database and sent to Google for processing.

## License

[MIT](LICENSE)

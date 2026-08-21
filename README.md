# Pragma 🚀
> Enterprise-grade, multi-modal AI interview preparation platform powered by LangGraph, Gemini 2.5, FastAPI, and a Supabase PostgreSQL backend.

![Pragma Architecture](https://img.shields.io/badge/Architecture-Enterprise%20FullStack-blue)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-005571?logo=fastapi)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?logo=react)
![Supabase](https://img.shields.io/badge/Database-Supabase%20PostgreSQL-3ECF8E?logo=supabase)

---

## 💡 About The Project
Pragma bridges the gap between static resume screening and rigorous, real-world technical and behavioral evaluation. Designed to support professionals across multiple sectors (Technology, Finance, Healthcare, Creative Arts, and Management), it simulates high-pressure interview loops mirroring top-tier industry standards.

---

## 🛠️ Core Architecture & Tech Stack

### Backend
* **Framework:** FastAPI (Asynchronous Python API)
* **Database & ORM:** Supabase PostgreSQL managed via SQLAlchemy & Alembic
* **Security & Auth:** JWT (JSON Web Tokens), `bcrypt` password hashing, and OAuth2 password flows
* **AI Engine:** LangGraph state machine powered by Google GenAI (`gemini-2.5-flash`), featuring automated company research, resume gap analysis, and adversarial interview loops
* **Document Parsing:** PyMuPDF (`fitz`) for memory-efficient PDF processing

### Frontend
* **Framework:** React with Vite & TypeScript
* **Styling & Theme:** Tailwind CSS with a pristine default Light Theme and persistent manual dark mode switching
* **Animations:** Framer Motion viewport scroll animations and interactive UI state transitions
* **Icons & UI Elements:** Lucide React

---

## 📂 Project Structure

```text
interview-prep-agent/
├── backend/
│   ├── auth.py             # JWT token creation and bcrypt hashing logic
│   ├── database.py         # SQLAlchemy engine and session management
│   ├── main.py             # FastAPI entry point & API endpoints
│   ├── models.py           # SQLAlchemy database schemas (Users, Sessions, Turns)
│   ├── schemas.py          # Pydantic data validation models
│   ├── orchestrator.py     # LangGraph AI state machine logic
│   ├── resume_parser.py    # Gemini-powered resume structuring engine
│   └── requirements.txt    # Python dependencies
└── frontend/
    ├── src/
    │   ├── App.tsx         # Root component & routing setup
    │   ├── Apply.tsx       # Gamified onboarding wizard & multi-modal upload
    │   └── index.css       # Tailwind configuration & global styles
    └── package.json        # Node dependencies & scripts



🚀 Getting Started
Prerequisites
Python 3.10+

Node.js & npm

A Supabase PostgreSQL database URL

A Google Gemini API Key


1. Clone the Repository

git clone [https://github.com/danielomoteshohacks/interview-prep-agent.git](https://github.com/danielomoteshohacks/interview-prep-agent.git)
cd interview-prep-agent

2. Backend Setup
Navigate to the backend folder, configure your environment, and launch the server:

cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt

Create a .env file inside the backend folder:

GEMINI_API_KEY=your_gemini_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
DATABASE_URL=postgresql://your_supabase_connection_string
JWT_SECRET_KEY=your_secure_random_hex_key

Run the FastAPI server:

uvicorn main:app --reload

3. Frontend Setup
Open a separate terminal window, navigate to the frontend folder, and launch the Vite development server:

cd frontend
npm install
npm run dev

🛡️ License
Distributed under the MIT License. See LICENSE for more information.
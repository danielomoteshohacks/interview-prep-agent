from pydantic import BaseModel
from orchestrator import interview_app, InterviewState
import json
import fitz  # PyMuPDF
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from jose import JWTError, jwt

from database import engine, get_db
import models
import schemas
import auth
from resume_parser import parse_resume_with_gemini

import os
from google import genai
from google.genai import types
from pydantic import Field

# Initialize Gemini Client for the Chat Endpoint
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# Create the database tables in Supabase if they don't exist yet
models.Base.metadata.create_all(bind=engine)

# Initialize the FastAPI app
app = FastAPI(title="Interview Prep Agent API")

# Configure CORS so your future frontend can communicate with this backend safely
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, this would be your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# SECURITY & AUTHENTICATION DEPENDENCIES
# ==========================================
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """Validates the JWT token and returns the currently logged-in user."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

# ==========================================
# AUTHENTICATION ENDPOINTS
# ==========================================
@app.post("/auth/signup", response_model=schemas.UserResponse)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    """Registers a new user and hashes their password."""
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(email=user.email, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/auth/login", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Verifies credentials and returns a JWT access token."""
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token_expires = auth.timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# ==========================================
# GAMIFIED ONBOARDING ENDPOINT
# ==========================================
@app.put("/api/profile", response_model=schemas.UserResponse)
def update_user_profile(
    profile: schemas.UserProfileUpdate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Saves the user's industry, role, and target company choices."""
    current_user.industry = profile.industry
    current_user.target_role = profile.target_role
    current_user.target_company = profile.target_company
    
    db.commit()
    db.refresh(current_user)
    return current_user

# ==========================================
# CORE PLATFORM ENDPOINTS
# ==========================================
@app.get("/")
def health_check():
    """Simple check to make sure the server is alive."""
    return {"status": "Backend is running flawlessly!"}

@app.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...), 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user) # Now requires authentication
):
    """Accepts a PDF, extracts text, structures it with Gemini, and saves it to Supabase."""
    
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    try:
        # 1. Read the PDF file directly from memory
        file_bytes = await file.read()
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        raw_text = ""
        for page in doc:
            raw_text += page.get_text()
            
        # 2. Pass the text to our Gemini parser
        print("Parsing resume with Gemini...")
        parsed_json_str = parse_resume_with_gemini(raw_text)
        parsed_data = json.loads(parsed_json_str)

        # 3. Save the parsed resume to our Supabase database, linked to the authenticated user
        print("Saving to Supabase...")
        db_resume = models.Resume(
            user_id=current_user.id,
            raw_text=raw_text,
            parsed_json=parsed_data
        )
        db.add(db_resume)
        db.commit()
        db.refresh(db_resume)

        return {
            "message": "Resume processed successfully!", 
            "resume_id": db_resume.id, 
            "parsed_data": parsed_data
        }
        
    except Exception as e:
        print(f"Error processing resume: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error during resume processing.")

class SessionStartRequest(BaseModel):
    resume_id: int
    company_name: str
    job_description: str

@app.post("/sessions")
def start_session(req: SessionStartRequest, db: Session = Depends(get_db)):
    print(f"Starting session for {req.company_name}...")
    
    # 1. Fetch the saved resume from the Supabase database
    db_resume = db.query(models.Resume).filter(models.Resume.id == req.resume_id).first()
    if not db_resume:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    # 2. Build the initial state for LangGraph
    initial_state: InterviewState = {
        "company_name": req.company_name,
        "job_description": req.job_description,
        "raw_resume": db_resume.raw_text,
        "parsed_resume": db_resume.parsed_json,
        "company_brief": {},
        "resume_gap_analysis": {},
        "current_question": "",
        "user_answer": "",
        "evaluations": [],
        "final_report": {}
    }
    
    # 3. Run the AI State Machine
    print("Running AI Orchestrator...")
    result = interview_app.invoke(initial_state)
    
    # 4. Save the new Session to the database
    db_session = models.Session(
        user_id=db_resume.user_id,
        resume_id=db_resume.id,
        job_description=req.job_description,
        company_name=req.company_name,
        company_brief=result["company_brief"],
        state="behavioral" 
    )
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    
    # 5. Save the first AI question as a "Turn"
    db_turn = models.Turn(
        session_id=db_session.id,
        role="agent",
        content=result["current_question"],
        turn_type="question"
    )
    db.add(db_turn)
    db.commit()
    
    return {
        "session_id": db_session.id,
        "gap_analysis": result["resume_gap_analysis"],
        "first_question": result["current_question"]
    }

class ChatRequest(BaseModel):
    session_id: int
    answer: str

class EvaluationResponse(BaseModel):
    technical_feedback: str = Field(description="Brutal, FAANG-standard critique of the technical architecture, trade-offs, and depth in the answer.")
    behavioral_feedback: str = Field(description="Critique on communication clarity, structure (STAR), and quantifiable impact. Did they actually answer the prompt?")
    cultural_alignment: str = Field(description="How well the answer aligns with the specific company's core values and culture.")
    hiring_signal: str = Field(description="The strict interview signal: 'Strong Hire', 'Hire', 'Leaning No', or 'Strong No'.")
    next_question: str = Field(description="A highly specific, aggressive follow-up question that pokes a hole in their previous answer or forces them to defend a technical choice.")

@app.post("/chat")
def chat_turn(req: ChatRequest, db: Session = Depends(get_db)):
    print(f"Processing FAANG-standard evaluation for Session {req.session_id}...")
    
    # 1. Fetch the Session and Company context
    session = db.query(models.Session).filter(models.Session.id == req.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # 2. Fetch the very last question the agent asked
    last_turn = db.query(models.Turn).filter(
        models.Turn.session_id == req.session_id,
        models.Turn.role == "agent"
    ).order_by(models.Turn.id.desc()).first()

    if not last_turn:
        raise HTTPException(status_code=400, detail="No question found to answer.")

    # 3. Save the user's incoming answer to the database
    user_turn = models.Turn(
        session_id=req.session_id, 
        role="user", 
        content=req.answer, 
        turn_type="answer"
    )
    db.add(user_turn)
    db.commit()

    # 4. Extract company context for the grading rubric
    company_context = session.company_brief if session.company_brief else {}
    culture = company_context.get("culture", "Standard high-performance tech culture.")
    interview_focus = company_context.get("interview_process", "Standard technical and behavioral evaluation.")

    # 5. Ask Gemini to evaluate with a ruthless, firm-standard rubric
    prompt = f"""
    You are a Bar Raiser and Senior Engineering Manager at {session.company_name}. 
    You are conducting a strict, real-world interview for a Senior Backend role.

    Company Culture & Grading Rubric: {culture}
    Interview Focus: {interview_focus}

    You asked the candidate: 
    "{last_turn.content}"

    The candidate replied: 
    "{req.answer}"

    Evaluate this answer with extreme rigor. Do not be overly polite. Act like a FAANG interviewer assessing a candidate. 
    1. Technical Depth: Did they explain the 'why' behind their trade-offs? Did they demonstrate senior-level system design knowledge?
    2. Behavioral: Did they provide verifiable metrics and impact? Was the communication dense and structured?
    3. Culture Fit: Do they embody the specific traits {session.company_name} looks for?
    
    Provide the structured feedback, give a decisive hiring signal, and ask a ruthless follow-up question that directly challenges a specific claim or technical choice they just made in their answer.
    """

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=EvaluationResponse,
        ),
    )
    
    eval_data = json.loads(response.text)

    # 6. Save the agent's next question to the database to keep the loop going
    agent_turn = models.Turn(
        session_id=req.session_id, 
        role="agent", 
        content=eval_data["next_question"], 
        turn_type="question"
    )
    db.add(agent_turn)
    db.commit()

    return eval_data
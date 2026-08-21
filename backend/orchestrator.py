import os
import json
from typing import TypedDict, List, Optional
from dotenv import load_dotenv

from langgraph.graph import StateGraph, END
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from resume_parser import extract_text_from_pdf, parse_resume_with_gemini
from company_research import research_company, synthesize_brief

load_dotenv()

# Initialize Gemini Client
api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

# 1. Define the Global State that travels across every node
class InterviewState(TypedDict):
    company_name: str
    job_description: str
    raw_resume: str
    parsed_resume: dict
    company_brief: dict
    resume_gap_analysis: dict
    current_question: str
    user_answer: str
    evaluations: List[dict]
    final_report: dict

# 2. Schema for Resume Gap Analysis
class GapAnalysis(BaseModel):
    matched_skills: list[str] = Field(description="Skills present in both resume and job description")
    missing_skills: list[str] = Field(description="Critical skills required by job but absent from resume")
    weak_bullets: list[str] = Field(description="Areas where project bullets lack quantitative impact or clarity")
    alignment_summary: str = Field(description="Overall high-level summary of candidate-to-job fit")

# --- NODE 1: Intake & Resume Parsing ---
def intake_node(state: InterviewState) -> dict:
    print("\n[State Machine] 1. Executing Intake...")
    
    # If the resume was already parsed during the upload endpoint, skip re-parsing!
    if state.get("parsed_resume"):
        return {"parsed_resume": state["parsed_resume"]}
        
    raw_text = state["raw_resume"]
    parsed_json_str = parse_resume_with_gemini(raw_text)
    parsed_data = json.loads(parsed_json_str)
    return {"parsed_resume": parsed_data}

# --- NODE 2: Company Research ---
def research_node(state: InterviewState) -> dict:
    print(f"\n[State Machine] 2. Executing Deep Research for '{state['company_name']}'...")
    raw_search = research_company(state["company_name"])
    brief_json_str = synthesize_brief(state["company_name"], raw_search)
    brief_data = json.loads(brief_json_str)
    return {"company_brief": brief_data}

# --- NODE 3: Resume vs. Job Gap Analysis ---
def gap_analysis_node(state: InterviewState) -> dict:
    print("\n[State Machine] 3. Analyzing Resume against Job Description...")
    prompt = f"""
    You are an expert hiring manager. Compare this candidate's parsed resume against the target job description.
    Identify matched skills, missing skills, and suggest weak areas to drill during the interview.

    Candidate Resume Data:
    {json.dumps(state['parsed_resume'])}

    Target Job Description:
    {state['job_description']}
    """
    
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=GapAnalysis,
        ),
    )
    return {"resume_gap_analysis": json.loads(response.text)}

# --- NODE 4: Behavioral Question Generator ---
def behavioral_question_node(state: InterviewState) -> dict:
    print("\n[State Machine] 4. Generating Grounded Behavioral Question...")
    brief = state["company_brief"]
    gaps = state["resume_gap_analysis"]
    
    prompt = f"""
    You are a senior interviewer at {state['company_name']}.
    Conduct a behavioral interview turn. Use the company's specific interview values:
    Culture: {brief.get('culture')}
    Interview Focus: {brief.get('interview_process')}
    Candidate Gaps: {json.dumps(gaps)}

    Generate ONE targeted, high-impact behavioral question that tests if the candidate demonstrates 
    the company's core values while touching upon their background.
    Return ONLY the question text.
    """
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    return {"current_question": response.text.strip()}

# --- BUILD THE LANGGRAPH STATE MACHINE ---
workflow = StateGraph(InterviewState)

# Add Nodes
workflow.add_node("intake", intake_node)
workflow.add_node("research", research_node)
workflow.add_node("gap_analysis", gap_analysis_node)
workflow.add_node("behavioral_round", behavioral_question_node)

# Define Explicit Flow
workflow.set_entry_point("intake")
workflow.add_edge("intake", "research")
workflow.add_edge("research", "gap_analysis")
workflow.add_edge("gap_analysis", "behavioral_round")
workflow.add_edge("behavioral_round", END)

# Compile Graph
interview_app = workflow.compile()

if __name__ == "__main__":
    print("Testing LangGraph Pipeline...")
    
    # 1. Load actual resume text
    resume_text = extract_text_from_pdf("my_resume.pdf")
    
    # 2. Sample target job description
    sample_job_desc = """
    Software Engineer - Backend (L4/L5)
    Requirements:
    - Strong experience in Python, API design, and distributed systems.
    - Deep knowledge of PostgreSQL, relational databases, and data modeling.
    - Experience with cloud architecture and on-call ownership of production services.
    - Strong communication, proactive problem-solving, and alignment with customer obsession.
    """
    
    initial_state: InterviewState = {
        "company_name": "Amazon",
        "job_description": sample_job_desc,
        "raw_resume": resume_text,
        "parsed_resume": {},
        "company_brief": {},
        "resume_gap_analysis": {},
        "current_question": "",
        "user_answer": "",
        "evaluations": [],
        "final_report": {}
    }
    
    result = interview_app.invoke(initial_state)
    
    print("\n==========================================")
    print("           PIPELINE EXECUTION COMPLETE     ")
    print("==========================================")
    print("\n--- RESUME GAP ANALYSIS ---")
    print(json.dumps(result["resume_gap_analysis"], indent=2))
    
    print("\n--- GENERATED INTERVIEW QUESTION ---")
    print(result["current_question"])
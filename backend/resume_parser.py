import sys
import fitz  # PyMuPDF
from dotenv import load_dotenv
from google.genai import types
from pydantic import BaseModel, Field

import gemini

# Load environment variables
load_dotenv()

# 1. Define the strict JSON structure we want Gemini to return
class ResumeData(BaseModel):
    skills: list[str] = Field(description="List of technical and soft skills extracted from the resume")
    experience: list[str] = Field(description="Summary of work experience, projects, and past roles")
    education: list[str] = Field(description="Degrees, certifications, and educational background")

def extract_text_from_pdf(pdf_path: str) -> str:
    """Reads a PDF file and extracts all raw text."""
    try:
        doc = fitz.open(pdf_path)
        text = ""
        for page in doc:
            text += page.get_text()
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""

def parse_resume_with_gemini(raw_text: str) -> str:
    """Sends raw text to Gemini and forces it to return structured JSON."""
    prompt = f"""
    You are an expert technical recruiter. Extract the skills, experience, and education 
    from the following resume text. 
    
    Resume Text:
    {raw_text}
    """
    
    response = gemini.get_client().models.generate_content(
        model=gemini.MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=ResumeData,
        ),
    )
    return response.text

if __name__ == "__main__":
    # Manual check against the real API: python resume_parser.py path/to/resume.pdf
    text = extract_text_from_pdf(sys.argv[1])
    print(parse_resume_with_gemini(text) if text else "Could not read any text from that PDF.")

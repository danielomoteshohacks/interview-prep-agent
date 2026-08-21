import os
import fitz  # PyMuPDF
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

# Load environment variables
load_dotenv()

# Initialize Gemini Client
api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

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
    
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=ResumeData,
        ),
    )
    return response.text

if __name__ == "__main__":
    # Test the pipeline
    pdf_filename = "my_resume.pdf"
    
    print(f"1. Extracting text from {pdf_filename}...")
    raw_resume_text = extract_text_from_pdf(pdf_filename)
    
    if raw_resume_text:
        print("2. Text extracted! Sending to Gemini for structuring...")
        structured_json = parse_resume_with_gemini(raw_resume_text)
        
        print("\n--- Structured Resume JSON ---")
        print(structured_json)
    else:
        print("Failed to extract text. Make sure 'my_resume.pdf' is in the backend folder.")
import json
import os
from dotenv import load_dotenv
from tavily import TavilyClient
from google.genai import types
from pydantic import BaseModel, Field

import gemini

# Load environment variables
load_dotenv()

# 1. Expanded strict JSON structure for deep interview context
class CompanyBrief(BaseModel):
    culture: str = Field(description="Core values and company culture")
    tech_stack: list[str] = Field(description="Probable or known tech stack/tools used")
    recent_news: str = Field(description="Recent company news or product launches")
    interview_process: str = Field(description="Detailed breakdown of their interview process, rounds, LeetCode patterns, and specific candidate stories or behavioral focuses")

def research_company(company_name: str, role: str) -> str:
    """Runs multiple deep targeted web searches to build massive context."""
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        # Web research is optional; the interview still works without it.
        print("TAVILY_API_KEY is not set; skipping company web research.")
        return ""
    tavily_client = TavilyClient(api_key=api_key)
    print(f"\n1. Running deep targeted searches for '{company_name}'...")
    
    # We use the 2-3 targeted queries allowed by the MVP plan to get specific data
    queries = [
        f"{company_name} {role} tools, culture and recent news",
        f"{company_name} {role} interview process questions candidate experiences"
    ]
    
    aggregated_context = ""
    
    for q in queries:
        try:
            print(f"   -> Querying live web: {q}")
            search_result = tavily_client.search(
                query=q,
                search_depth="advanced",  # Forces Tavily to scrape deeper page content
                max_results=3 # Pulls the top 3 deep results per query
            )
            if not search_result['results']:
                continue
            aggregated_context += f"--- Results for: {q} ---\n"
            aggregated_context += "\n\n".join([result['content'] for result in search_result['results']])
            aggregated_context += "\n\n"
        except Exception as e:
            print(f"   -> Tavily Search Error for '{q}': {e}")
            
    return aggregated_context

def synthesize_brief(company_name: str, raw_context: str) -> str:
    """Uses Gemini to structure the massive raw search data into a clean JSON brief."""
    if not raw_context.strip():
        # Never ask the model to "summarise" research that does not exist: it would invent it.
        return json.dumps({
            "culture": "Not researched. Assume a standard professional culture.",
            "tech_stack": [],
            "recent_news": "Not researched.",
            "interview_process": "Not researched. Use a standard behavioral interview.",
        })
    print("2. Synthesizing deep research with Gemini...")
    prompt = f"""
    You are an expert technical recruiter preparing a candidate. 
    Based on the following highly detailed raw web search data, create a comprehensive company brief for {company_name}.
    Pay special attention to the 'interview_process' field. Extract any actual candidate stories, known technical rounds, LeetCode patterns, or behavioral focuses mentioned in the data.
    
    Raw Data:
    {raw_context}
    """
    
    response = gemini.get_client().models.generate_content(
        model=gemini.MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=CompanyBrief,
        ),
    )
    return response.text

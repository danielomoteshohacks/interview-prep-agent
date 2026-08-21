import os
import chromadb
from dotenv import load_dotenv
from google import genai

# Load environment variables
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

# 1. Initialize ChromaDB locally
# This will create a physical folder called 'chroma_data' in your backend directory
chroma_client = chromadb.PersistentClient(path="./chroma_data")

# 2. Create a collection (think of this as a table for vector data)
collection = chroma_client.get_or_create_collection(name="interview_questions")

# 3. Our initial seed batch of SWE questions (Behavioral & Technical)
seed_questions = [
    {
        "id": "q1", 
        "type": "behavioral", 
        "text": "Tell me about a time you had to optimize a resource-constrained system. What were the specific tradeoffs you made, and what was the impact?"
    },
    {
        "id": "q2", 
        "type": "technical", 
        "text": "Explain how you would design a backend API using FastAPI that needs to handle both standard REST endpoints and real-time WebSocket streaming."
    },
    {
        "id": "q3", 
        "type": "technical", 
        "text": "What is Row-Level Security in PostgreSQL, and in what specific scenarios is it superior to handling authorization strictly in the application layer?"
    },
    {
        "id": "q4", 
        "type": "behavioral", 
        "text": "Describe a situation where you had to quickly learn a completely new framework or algorithm to ship a project end-to-end. How did you manage that learning curve?"
    },
    {
        "id": "q5", 
        "type": "technical", 
        "text": "How do you manage and track database migrations in a production environment?"
    }
]

print("Initializing database and contacting Gemini for embeddings...")

# 4. Generate embeddings and store them
for q in seed_questions:
    try:
        # Call Gemini to turn the text into a mathematical vector (embedding)
        response = client.models.embed_content(
            model="gemini-embedding-2",
            contents=q["text"]
        )
        
        # Add the embedding, the actual text, and metadata to ChromaDB
        collection.add(
            ids=[q["id"]],
            embeddings=[response.embeddings[0].values],
            documents=[q["text"]],
            metadatas=[{"type": q["type"]}]
        )
        print(f"Successfully embedded and saved: {q['id']}")
    except Exception as e:
        print(f"Failed to embed {q['id']}: {e}")

print("\nSeeding complete! Your RAG vector store is ready.")
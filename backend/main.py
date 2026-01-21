from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
import uvicorn
import os
from dotenv import load_dotenv
from services.pdf_processor import extract_text_from_pdf
from services.llm_client import summarize_text
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI()

# CORS configuration
origins = [
    "http://localhost:5173",  # Vite default port
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SummaryResponse(BaseModel):
    original_text_preview: str
    summary: str

@app.post("/upload", response_model=SummaryResponse)
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed.")
    
    try:
        content = await file.read()
        extracted_text = extract_text_from_pdf(content)
        
        if not extracted_text:
             raise HTTPException(status_code=400, detail="Could not extract text from PDF. It might be an image-only PDF.")

        summary = summarize_text(extracted_text)
        
        return SummaryResponse(
            original_text_preview=extracted_text[:500] + "..." if len(extracted_text) > 500 else extracted_text,
            summary=summary
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

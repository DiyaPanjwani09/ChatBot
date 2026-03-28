from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import os
from dotenv import load_dotenv
from services.ai_service import ai_service
from typing import Dict, List, Optional

# Load environment variables
load_dotenv()

app = FastAPI(title="AI Tutor Backend")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple in-memory session store
sessions: Dict[str, List[Dict[str, str]]] = {}

class ChatRequest(BaseModel):
    user_id: str
    message: str
    image_data: Optional[str] = None

class ScamAnalysisRequest(BaseModel):
    message: str

class FeedbackRequest(BaseModel):
    message_text: str
    rating: str  # "up" or "down"

@app.get("/")
async def root():
    return {"message": "AI Tutor API is running"}

@app.post("/feedback")
async def feedback(request: FeedbackRequest):
    try:
        ai_service.store_feedback(request.message_text, request.rating)
        return {"status": "success"}
    except Exception as e:
        print(f"Feedback error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat(request: ChatRequest):
    try:
        # Robust Input Check
        clean_message = request.message.strip()
        if not clean_message and not request.image_data:
            return {"response": "Namaste! Lagta hai aapne kuch kaha nahi. Kripya microphone wala button dabakar puchiye, jaise: 'UPI kya hai?'"}
        
        if len(clean_message) < 2 and not request.image_data:
            return {"response": "Main aapki baat puri tarah samajh nahi paaya. Kya aap thoda vistaar mein batayenge?"}
        
        session_id = request.user_id
        if session_id not in sessions:
            sessions[session_id] = []
        
        # Core AI Call
        response_text = await ai_service.get_chat_response(clean_message, sessions[session_id], request.image_data)
        
        if not response_text or not str(response_text).strip():
            response_text = "Maaf kijiye, main aapki puri help nahi kar paa raha hoon abhi. Kya aap kuch aur puchenge?"

        # Save History
        sessions[session_id].append({"text": clean_message, "sender": "user"})
        sessions[session_id].append({"text": response_text, "sender": "ai"})
        
        if len(sessions[session_id]) > 20:
            sessions[session_id] = sessions[session_id][-20:]
            
        return {"response": response_text}
    except Exception as e:
        print(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class OCRRequest(BaseModel):
    image_data: str

@app.post("/ocr")
async def ocr(request: OCRRequest):
    try:
        analysis = await ai_service.analyze_image_with_ocr(request.image_data)
        return analysis
    except Exception as e:
        print(f"OCR error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze-scam")
async def analyze_scam(request: ScamAnalysisRequest):
    try:
        analysis = await ai_service.analyze_scam_message(request.message)
        return analysis
    except Exception as e:
        print(f"Analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

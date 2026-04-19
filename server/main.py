"""
NexusChat Backend Server
FastAPI server that serves the chat API with ML pipeline integration.
"""

import os
import sys
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

sys.path.insert(0, os.path.dirname(__file__))

from ml.intent_classifier import IntentClassifier
from ml.rag_pipeline import RAGPipeline
from services.chat_service import generate_response

app = FastAPI(
    title="NexusChat API",
    description="AI-powered customer support chatbot with custom ML pipeline",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("\n🧠 Initializing NexusChat ML Pipeline...")
intent_classifier = IntentClassifier()
rag_pipeline = RAGPipeline()
print("✅ NexusChat server ready!\n")


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    api_key: str = ""


class ChatResponse(BaseModel):
    response: str
    intent: dict
    sources: list


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "intent_classifier": intent_classifier.model is not None,
        "rag_pipeline": rag_pipeline.ready,
        "version": "1.0.0"
    }


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    if not request.api_key:
        raise HTTPException(status_code=400, detail="API key is required. Set it in Settings.")

    intent_result = intent_classifier.predict(request.message)

    rag_results = rag_pipeline.retrieve(request.message, top_k=3)

    history = [{"role": m.role, "content": m.content} for m in request.history]

    response_text = generate_response(
        message=request.message,
        history=history,
        api_key=request.api_key,
        intent_result=intent_result,
        rag_results=rag_results
    )

    sources = [
        {
            "title": r["title"],
            "category": r["category"],
            "relevance": r.get("relevance_score", 0)
        }
        for r in rag_results
    ]

    return ChatResponse(
        response=response_text,
        intent=intent_result,
        sources=sources
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3001)

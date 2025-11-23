from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import httpx
import json
import uuid
import time
from datetime import datetime

from app.core.config import settings
from app.services.logging import append_log, load_logs

router = APIRouter(prefix="/api", tags=["chat"])

class ChatRequest(BaseModel):
    prompt: str

@router.post("/chat/stream")
async def chat_stream(req: ChatRequest):

    async def generate():
        request_id = str(uuid.uuid4())
        started_at = datetime.utcnow().isoformat()
        start_time = time.time()
        full_answer = ""

        payload = {
            "model": settings.OLLAMA_MODEL,
            "prompt": req.prompt,
            "stream": True
        }

        async with httpx.AsyncClient(timeout=None) as client:
            try:
                async with client.stream("POST", settings.OLLAMA_URL, json=payload) as resp:

                    if resp.status_code != 200:
                        raise HTTPException(500, "Ollama error")

                    async for line in resp.aiter_lines():
                        if not line:
                            continue

                        try:
                            data = json.loads(line)
                        except:
                            continue

                        chunk = data.get("response", "")
                        if chunk:
                            full_answer += chunk
                            yield chunk.encode("utf-8")

                        if data.get("done"):
                            break

            finally:
                append_log({
                    "id": request_id,
                    "prompt": req.prompt,
                    "answer": full_answer,
                    "started_at": started_at,
                    "finished_at": datetime.utcnow().isoformat(),
                    "duration_ms": int((time.time() - start_time) * 1000),
                    "answer_length": len(full_answer),
                    "model": settings.OLLAMA_MODEL
                })

    return StreamingResponse(generate(), media_type="text/plain")

@router.get("/logs")
def get_logs(limit: int = 20):
    logs = load_logs()
    logs = logs[-limit:]
    logs.reverse()
    return {"items": logs}

@router.get("/stats")
def stats():
    logs = load_logs()
    return {
        "total_requests": len(logs),
        "total_answer_chars": sum(l.get("answer_length", 0) for l in logs)
    }

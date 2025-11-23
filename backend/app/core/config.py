from pathlib import Path
import os

BACKEND_DIR = Path(__file__).resolve().parents[2]

class Settings:
    def __init__(self):
        self.OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
        self.OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "gemma3:4b")
        
        self.LOG_FILE_PATH = BACKEND_DIR / "logs.jsonl"

settings = Settings()

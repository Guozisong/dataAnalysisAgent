import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    HOLOGRES_HOST = os.getenv("HOLOGRES_HOST", "localhost")
    HOLOGRES_PORT = os.getenv("HOLOGRES_PORT", "80")
    HOLOGRES_DB = os.getenv("HOLOGRES_DB", "postgres")
    HOLOGRES_USER = os.getenv("HOLOGRES_USER", "postgres")
    HOLOGRES_PASSWORD = os.getenv("HOLOGRES_PASSWORD", "")
    
    DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
    DEEPSEEK_BASE_URL = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")

settings = Config()

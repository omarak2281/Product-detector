import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Base directory
BASE_DIR = Path(__file__).parent

# Environment variables
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
AI_BG_ENABLED = True  # Always enabled since we use free services
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR}/productshot.db")

# File upload settings
MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}

# Rate limiting
RATE_LIMIT_REQUESTS = 100
RATE_LIMIT_WINDOW = 3600  # 1 hour

# Export presets
EXPORT_PRESETS = {
    "1:1": {"width": 1080, "height": 1080},
    "4:5": {"width": 1080, "height": 1350},
    "16:9": {"width": 1920, "height": 1080},
    "1080x1350": {"width": 1080, "height": 1350},
    "1080x1080": {"width": 1080, "height": 1080},
    "1200x628": {"width": 1200, "height": 628},
}

# AI Background Generation Settings
DEFAULT_AI_PROMPTS = [
    "modern studio backdrop",
    "soft gradient background",
    "wooden table surface",
    "marble texture",
    "beach sunset",
    "forest nature",
    "corporate office",
    "minimalist white",
    "vintage paper",
    "glass surface"
]

DEFAULT_AI_STYLES = [
    "minimalist",
    "vintage",
    "modern",
    "corporate",
    "artistic",
    "natural",
    "elegant",
    "casual"
]

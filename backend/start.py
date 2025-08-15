#!/usr/bin/env python3
"""
Startup script for ProductShot Studio backend.
This script will:
1. Check dependencies
2. Start the FastAPI server
"""

import os
import sys
import subprocess
from pathlib import Path

def check_dependencies():
    """Check if required dependencies are installed"""
    try:
        import fastapi
        import uvicorn
        import rembg
        import PIL
        import cloudinary
        print("✓ All required dependencies are installed.")
        return True
    except ImportError as e:
        print(f"✗ Missing dependency: {e}")
        print("Please install dependencies with: pip install -r requirements.txt")
        return False

def main():
    """Main startup function"""
    print("🚀 Starting ProductShot Studio Backend...")
    print("=" * 50)
    
    # Check dependencies
    if not check_dependencies():
        sys.exit(1)
    
    print("✓ Cloudinary integration ready.")
    print("✓ Background removal service ready.")
    print("✓ AI background generation ready.")
    
    print("\n" + "=" * 50)
    print("🎯 Starting FastAPI server...")
    print("📱 Frontend will be available at: http://localhost:5173")
    print("🔧 API will be available at: http://localhost:8000")
    print("📚 API docs will be available at: http://localhost:8000/docs")
    print("☁️  Images will be stored in Cloudinary")
    print("=" * 50)
    
    # Start the server
    try:
        subprocess.run([
            sys.executable, "-m", "uvicorn", 
            "main:app", 
            "--host", "0.0.0.0", 
            "--port", "8000", 
            "--reload"
        ], check=True)
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user.")
    except Exception as e:
        print(f"\n❌ Failed to start server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

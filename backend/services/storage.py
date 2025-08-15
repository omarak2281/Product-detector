import os
import uuid
import shutil
from pathlib import Path
from typing import Optional
from fastapi import UploadFile, HTTPException
from settings import UPLOADS_DIR, BACKGROUNDS_DIR, ALLOWED_EXTENSIONS, MAX_FILE_SIZE

def save_upload(file: UploadFile, directory: Path = None) -> str:
    """
    Save an uploaded file and return the file path
    """
    if directory is None:
        directory = UPLOADS_DIR
    
    # Validate file size (robust across UploadFile variants)
    size_attr = getattr(file, "size", None)
    if size_attr is None:
        try:
            # Try to detect size by reading stream (non-destructive)
            pos = file.file.tell()
            file.file.seek(0, os.SEEK_END)
            size_attr = file.file.tell()
            file.file.seek(pos)
        except Exception:
            size_attr = None
    if size_attr is not None and size_attr > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 15MB.")
    
    # Validate file extension
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    
    # Generate unique filename
    filename = f"{uuid.uuid4().hex}{file_ext}"
    file_path = directory / filename
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            buffer.write(file.file.read())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")
    
    # Return the saved file path as string
    return str(file_path)

def save_background(file: UploadFile, name: Optional[str] = None) -> str:
    """
    Save a background image and return the file path
    """
    # Use original filename if no name provided
    if not name:
        name = Path(file.filename).stem
    
    # Generate unique filename
    file_ext = Path(file.filename).suffix.lower()
    filename = f"{name}_{uuid.uuid4().hex[:8]}{file_ext}"
    file_path = BACKGROUNDS_DIR / filename
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save background: {str(e)}")
    
    return str(file_path)

def delete_file(file_path: str) -> bool:
    """
    Delete a file and return success status
    """
    try:
        path = Path(file_path)
        if path.exists():
            path.unlink()
            return True
        return False
    except Exception:
        return False

def get_file_url(file_path: str, base_url: str = "http://localhost:8000") -> str:
    """
    Convert file path to URL for frontend access
    """
    # Extract the relative path from static directory
    static_path = Path(file_path)
    if "static" in str(static_path):
        # Find the part after "static"
        static_index = str(static_path).find("static")
        relative_path = str(static_path)[static_index:]
        # Normalize to URL-style forward slashes
        relative_path = relative_path.replace('\\', '/')
        return f"{base_url}/{relative_path}"
    else:
        # Ensure forward slashes in URL
        return f"{base_url}/static/uploads/{Path(file_path).name}"

def validate_image_file(file: UploadFile) -> bool:
    """
    Validate that the uploaded file is a valid image
    """
    # Check file size
    size_attr = getattr(file, "size", None)
    if size_attr is None:
        try:
            pos = file.file.tell()
            file.file.seek(0, os.SEEK_END)
            size_attr = file.file.tell()
            file.file.seek(pos)
        except Exception:
            size_attr = None
    if size_attr is not None and size_attr > MAX_FILE_SIZE:
        return False
    
    # Check file extension
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        return False
    
    # Check MIME type
    if not file.content_type or not file.content_type.startswith('image/'):
        return False
    
    return True

def cleanup_old_files(directory: Path, max_age_hours: int = 24) -> int:
    """
    Clean up old temporary files
    Returns number of files deleted
    """
    import time
    current_time = time.time()
    deleted_count = 0
    
    try:
        for file_path in directory.iterdir():
            if file_path.is_file():
                file_age = current_time - file_path.stat().st_mtime
                if file_age > (max_age_hours * 3600):
                    file_path.unlink()
                    deleted_count += 1
    except Exception:
        pass
    
    return deleted_count

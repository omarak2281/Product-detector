import cloudinary
import cloudinary.uploader
import cloudinary.api
from pathlib import Path
import tempfile
import os
from typing import Optional, Tuple, Dict, Any
from fastapi import UploadFile, HTTPException

# Cloudinary configuration via environment variables
# Set these in your deployment environment (Render/Netlify):
#   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME")
CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY")
CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET")
CLOUDINARY_FOLDER = os.getenv("CLOUDINARY_FOLDER", "product-images")

# Cloudinary folder structure
CLOUDINARY_FOLDERS = {
    "originals": f"{CLOUDINARY_FOLDER}/originals",
    "removed_bg": f"{CLOUDINARY_FOLDER}/removed-bg",
    "backgrounds": f"{CLOUDINARY_FOLDER}/backgrounds",
    "ai_backgrounds": f"{CLOUDINARY_FOLDER}/ai-backgrounds",
    "templates": f"{CLOUDINARY_FOLDER}/templates",
    "outputs": f"{CLOUDINARY_FOLDER}/outputs"
}

def _ensure_cloudinary_configured():
    """Validate Cloudinary credentials are present and configure SDK."""
    if not (CLOUDINARY_CLOUD_NAME and CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET):
        raise HTTPException(
            status_code=500,
            detail=(
                "Cloudinary credentials are missing. Set CLOUDINARY_CLOUD_NAME, "
                "CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in environment."
            ),
        )
    # Configure SDK (idempotent)
    cloudinary.config(
        cloud_name=CLOUDINARY_CLOUD_NAME,
        api_key=CLOUDINARY_API_KEY,
        api_secret=CLOUDINARY_API_SECRET,
    )

class CloudinaryService:
    """Service for handling Cloudinary operations"""
    
    @staticmethod
    async def upload_file(
        file: UploadFile, 
        folder: str, 
        public_id: Optional[str] = None,
        transformation: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Upload a file to Cloudinary
        
        Args:
            file: Uploaded file
            folder: Cloudinary folder (e.g., 'originals', 'backgrounds')
            public_id: Optional custom public ID
            transformation: Optional Cloudinary transformations
            
        Returns:
            Dict containing upload result with URL and public_id
        """
        try:
            _ensure_cloudinary_configured()
            # Validate folder
            if folder not in CLOUDINARY_FOLDERS:
                raise ValueError(f"Invalid folder: {folder}")
            
            # Read uploaded content and upload directly from memory to avoid Windows file locking issues
            content = await file.read()

            # Upload to Cloudinary
            upload_params = {
                "folder": CLOUDINARY_FOLDERS[folder],
                "resource_type": "image",
                "use_filename": True,
                "unique_filename": True
            }

            if public_id:
                upload_params["public_id"] = public_id

            if transformation:
                upload_params["transformation"] = transformation

            result = cloudinary.uploader.upload(
                content,
                **upload_params
            )

            return {
                "url": result["secure_url"],
                "public_id": result["public_id"],
                "folder": folder,
                "format": result["format"],
                "width": result["width"],
                "height": result["height"]
            }
                
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")
    
    @staticmethod
    async def upload_from_path(
        file_path: str, 
        folder: str, 
        public_id: Optional[str] = None,
        transformation: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Upload a file from local path to Cloudinary
        
        Args:
            file_path: Local file path
            folder: Cloudinary folder
            public_id: Optional custom public ID
            transformation: Optional Cloudinary transformations
            
        Returns:
            Dict containing upload result
        """
        try:
            _ensure_cloudinary_configured()
            if not os.path.exists(file_path):
                raise FileNotFoundError(f"File not found: {file_path}")
            
            # Validate folder
            if folder not in CLOUDINARY_FOLDERS:
                raise ValueError(f"Invalid folder: {folder}")
            
            upload_params = {
                "folder": CLOUDINARY_FOLDERS[folder],
                "resource_type": "image",
                "use_filename": True,
                "unique_filename": True
            }
            
            if public_id:
                upload_params["public_id"] = public_id
            
            if transformation:
                upload_params["transformation"] = transformation
            
            result = cloudinary.uploader.upload(
                file_path,
                **upload_params
            )
            
            return {
                "url": result["secure_url"],
                "public_id": result["public_id"],
                "folder": folder,
                "format": result["format"],
                "width": result["width"],
                "height": result["height"]
            }
            
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")
    
    @staticmethod
    def delete_file(public_id: str) -> bool:
        """
        Delete a file from Cloudinary
        
        Args:
            public_id: Cloudinary public ID
            
        Returns:
            True if deletion successful
        """
        try:
            _ensure_cloudinary_configured()
            result = cloudinary.uploader.destroy(public_id)
            return result.get("result") == "ok"
        except Exception:
            return False
    
    @staticmethod
    def get_url(public_id: str, transformation: Optional[Dict[str, Any]] = None) -> str:
        """
        Get Cloudinary URL for a file
        
        Args:
            public_id: Cloudinary public ID
            transformation: Optional transformations
            
        Returns:
            Cloudinary URL
        """
        try:
            _ensure_cloudinary_configured()
            if transformation:
                return cloudinary.CloudinaryImage(public_id).build_url(**transformation)
            else:
                return cloudinary.CloudinaryImage(public_id).build_url()
        except Exception:
            return ""
    
    @staticmethod
    async def seed_templates() -> list:
        """
        Seed template backgrounds to Cloudinary
        Returns list of seeded template URLs
        """
        # For now, return empty list since we're using simple placeholder templates
        # This avoids the PIL import issues during startup
        return []
    
    @staticmethod
    def generate_placeholder_url(folder: str, filename: str) -> str:
        """
        Generate a placeholder Cloudinary URL for development/testing
        
        Args:
            folder: Cloudinary folder
            filename: Filename
            
        Returns:
            Placeholder Cloudinary URL
        """
        return f"https://res.cloudinary.com/{CLOUDINARY_CLOUD_NAME}/image/upload/v1/{CLOUDINARY_FOLDERS[folder]}/{filename}"

import os
import json
import tempfile
import requests
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, Form, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from typing import List, Optional
from datetime import datetime

from models import *
from database import get_session, create_db_and_tables
from services.bg_remove import remove_background
from services.enhance import enhance_image
from services.compose import compose_image, get_export_presets
from services.ai_bg import generate_ai_background, is_ai_enabled
from services.cloudinary_service import CloudinaryService
from settings import FRONTEND_ORIGIN

# Create FastAPI app
app = FastAPI(
    title="ProductShot Studio API",
    description="AI-powered product photography enhancement and composition with Cloudinary integration",
    version="2.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "*"] if FRONTEND_ORIGIN == "http://localhost:5173" else [FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event
@app.on_event("startup")
async def startup_event():
    # Create database tables
    create_db_and_tables()
    
    # Seed templates if they don't exist
    await seed_templates()

async def seed_templates():
    """Seed the database with starter templates"""
    try:
        session = next(get_session())
        
        # Check if templates already exist
        existing_templates = session.exec(
            select(Background).where(Background.type == "template")
        ).all()
        
        if not existing_templates:
            print("Seeding templates...")
            
            # Create simple template backgrounds using placeholder URLs
            # These will be replaced by actual Cloudinary images when the service is ready
            simple_templates = [
                {
                    "id": "white-studio",
                    "name": "White Studio",
                    "url": "https://via.placeholder.com/1080x1080/FFFFFF/000000?text=White+Studio",
                    "type": "template"
                },
                {
                    "id": "gradient-blue",
                    "name": "Blue Gradient",
                    "url": "https://via.placeholder.com/1080x1080/4A90E2/FFFFFF?text=Blue+Gradient",
                    "type": "template"
                },
                {
                    "id": "wooden-table",
                    "name": "Wooden Table",
                    "url": "https://via.placeholder.com/1080x1080/8B4513/FFFFFF?text=Wooden+Table",
                    "type": "template"
                },
                {
                    "id": "marble-texture",
                    "name": "Marble Texture",
                    "url": "https://via.placeholder.com/1080x1080/F0F0F0/808080?text=Marble",
                    "type": "template"
                },
                {
                    "id": "minimalist-gray",
                    "name": "Minimalist Gray",
                    "url": "https://via.placeholder.com/1080x1080/B4B4B4/FFFFFF?text=Minimalist",
                    "type": "template"
                },
                {
                    "id": "corporate-blue",
                    "name": "Corporate Blue",
                    "url": "https://via.placeholder.com/1080x1080/4682B4/FFFFFF?text=Corporate",
                    "type": "template"
                },
                {
                    "id": "vintage-paper",
                    "name": "Vintage Paper",
                    "url": "https://via.placeholder.com/1080x1080/F5F5DC/808080?text=Vintage",
                    "type": "template"
                },
                {
                    "id": "glass-surface",
                    "name": "Glass Surface",
                    "url": "https://via.placeholder.com/1080x1080/F0F8FF/808080?text=Glass",
                    "type": "template"
                }
            ]
            
            # Create database records for each template
            for template in simple_templates:
                background = Background(
                    name=template["name"],
                    original_url=template["url"],
                    processed_url=template["url"],
                    type="template",
                    tags="template,starter",
                    cloudinary_public_id=template["id"]
                )
                session.add(background)
            
            session.commit()
            print(f"✓ Seeded {len(simple_templates)} templates successfully!")
        
        session.close()
        
    except Exception as e:
        print(f"Template seeding failed: {e}")
        # Continue without templates - the app will still work

# Background removal endpoint
@app.post("/api/process/remove-bg", response_model=RemoveBgResponse)
async def remove_bg(
    request: Request,
    file: UploadFile = File(...),
    session: Session = Depends(get_session)
):
    """Remove background from uploaded product image and save both versions to Cloudinary"""
    try:
        # Validate file
        if not file.content_type or not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        print(f"Processing image: {file.filename}, content-type: {file.content_type}")
        
        # Upload original image to Cloudinary
        print("Uploading original image to Cloudinary...")
        original_upload = await CloudinaryService.upload_file(file, "originals")
        print(f"Original image uploaded: {original_upload['url']}")
        
        # Create temporary file for background removal
        with tempfile.NamedTemporaryFile(delete=False, suffix=f".{original_upload['format']}") as temp_file:
            # Download from Cloudinary to temp file
            print("Downloading image from Cloudinary for processing...")
            response = requests.get(original_upload['url'])
            response.raise_for_status()  # Raise exception for bad status codes
            temp_file.write(response.content)
            temp_file.flush()
            print(f"Image downloaded to temp file: {temp_file.name}")
            
            # Remove background
            print("Removing background...")
            processed_path = remove_background(temp_file.name)
            print(f"Background removed, saved to: {processed_path}")
            
            # Upload processed image to Cloudinary
            print("Uploading processed image to Cloudinary...")
            processed_upload = await CloudinaryService.upload_from_path(
                processed_path, 
                "removed_bg",
                public_id=f"removed_bg_{original_upload['public_id']}"
            )
            print(f"Processed image uploaded: {processed_upload['url']}")
            
            # Clean up temp files
            os.unlink(temp_file.name)
            os.unlink(processed_path)
            print("Temp files cleaned up")
        
        # Save to ProductImage table
        print("Saving to database...")
        product_image = ProductImage(
            name=file.filename or "Product Image",
            original_url=original_upload['url'],
            removed_bg_url=processed_upload['url'],
            cloudinary_public_id_original=original_upload['public_id'],
            cloudinary_public_id_removed=processed_upload['public_id']
        )
        session.add(product_image)
        session.commit()
        session.refresh(product_image)
        print(f"Product image saved with ID: {product_image.id}")
        
        return RemoveBgResponse(
            original_image_url=original_upload['url'],
            processed_image_url=processed_upload['url'],
            product_id=product_image.id
        )
        
    except requests.RequestException as e:
        print(f"HTTP request error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to download image: {str(e)}")
    except Exception as e:
        print(f"Background removal error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Background removal failed: {str(e)}")

# Get uploaded product images
@app.get("/api/product-images", response_model=List[ProductImageResponse])
async def get_product_images(session: Session = Depends(get_session)):
    """Get list of uploaded product images"""
    try:
        items = session.exec(
            select(ProductImage).order_by(ProductImage.uploaded_at.desc())
        ).all()
        return items
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Image enhancement endpoint
@app.post("/api/process/enhance", response_model=EnhanceResponse)
async def enhance_img(req: Request, request: EnhanceRequest):
    """Enhance an image with auto-levels, contrast, and clarity"""
    try:
        # Download image from Cloudinary URL
        import tempfile
        import requests
        
        response = requests.get(request.image_url)
        if response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to download image")
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as temp_file:
            temp_file.write(response.content)
            temp_file.flush()
            
            # Enhance image
            enhanced_path = enhance_image(temp_file.name, request.strength)
            
            # Upload enhanced image to Cloudinary
            enhanced_upload = await CloudinaryService.upload_from_path(
                enhanced_path, 
                "outputs",
                public_id=f"enhanced_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
            )
            
            # Clean up temp files
            os.unlink(temp_file.name)
            os.unlink(enhanced_path)
            
            return EnhanceResponse(enhanced_image_url=enhanced_upload['url'])
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Get backgrounds endpoint
@app.get("/api/backgrounds")
async def get_backgrounds(request: Request, session: Session = Depends(get_session)):
    """Get list of saved backgrounds from DB (templates, AI, uploaded) with Cloudinary URLs"""
    try:
        items = session.exec(select(Background).order_by(Background.created_at.desc())).all()
        return [
            {
                "id": item.id,
                "name": item.name,
                "original_url": item.original_url,
                "processed_url": item.processed_url,
                "type": item.type,
                "tags": item.tags,
                "created_at": item.created_at,
            }
            for item in items
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Upload background endpoint
@app.post("/api/backgrounds", response_model=BackgroundUploadResponse)
async def upload_background(
    request: Request,
    file: UploadFile = File(...),
    name: Optional[str] = Form(None),
    tags: Optional[str] = Form(""),
    session: Session = Depends(get_session)
):
    """Upload a new background image to Cloudinary"""
    try:
        # Validate file
        if not file.content_type or not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        # Upload to Cloudinary
        upload_result = await CloudinaryService.upload_file(
            file, 
            "backgrounds",
            public_id=name or None
        )
        
        # Create database record
        background = Background(
            name=(name or file.filename or "Background"),
            original_url=upload_result['url'],
            processed_url=upload_result['url'],
            type="uploaded",
            tags=tags,
            cloudinary_public_id=upload_result['public_id']
        )
        session.add(background)
        session.commit()
        session.refresh(background)
        
        return BackgroundUploadResponse(
            id=background.id,
            name=background.name,
            original_url=background.original_url,
            processed_url=background.processed_url,
            type=background.type,
            tags=background.tags,
            created_at=background.created_at
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Delete background endpoint
@app.delete("/api/backgrounds/{background_id}")
async def delete_background(
    background_id: int,
    session: Session = Depends(get_session)
):
    """Delete a background image from Cloudinary and database"""
    try:
        background = session.get(Background, background_id)
        if not background:
            raise HTTPException(status_code=404, detail="Background not found")
        
        # Delete from Cloudinary if public_id exists
        if background.cloudinary_public_id:
            CloudinaryService.delete_file(background.cloudinary_public_id)
        
        # Delete database record
        session.delete(background)
        session.commit()
        
        return {"message": "Background deleted successfully"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Get templates endpoint
@app.get("/api/templates")
async def get_templates():
    """Get starter template backgrounds from Cloudinary"""
    try:
        session = next(get_session())
        templates = session.exec(
            select(Background).where(Background.type == "template")
        ).all()
        session.close()
        
        return [
            {
                "id": item.id,
                "name": item.name,
                "url": item.original_url,
                "type": item.type
            }
            for item in templates
        ]
        
    except Exception as e:
        print(f"Error loading templates: {e}")
        return []

# Composition endpoint
@app.post("/api/compose", response_model=ComposeResponse)
async def compose(req: Request, request: ComposeRequest):
    """Compose product image with background"""
    try:
        # Get background URL
        if request.background_id:
            # Get from database
            session = next(get_session())
            background = session.get(Background, request.background_id)
            if not background:
                raise HTTPException(status_code=404, detail="Background not found")
            background_url = background.original_url
            session.close()
        elif request.background_url:
            background_url = request.background_url
        else:
            raise HTTPException(status_code=400, detail="Background ID or URL required")
        
        # Download images for composition
        import tempfile
        import requests
        
        # Download product image
        product_response = requests.get(request.product_image_url)
        if product_response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to download product image")
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as product_temp:
            product_temp.write(product_response.content)
            product_temp.flush()
            
            # Download background image
            bg_response = requests.get(background_url)
            if bg_response.status_code != 200:
                raise HTTPException(status_code=400, detail="Failed to download background image")
            
            with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as bg_temp:
                bg_temp.write(bg_response.content)
                bg_temp.flush()
                
                # Compose image
                composed_path = compose_image(
                    product_temp.name,
                    bg_temp.name,
                    request.canvas.dict(),
                    request.export.dict()
                )
                
                # Upload composed image to Cloudinary
                composed_upload = await CloudinaryService.upload_from_path(
                    composed_path, 
                    "outputs",
                    public_id=f"composed_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
                )
                
                # Clean up temp files
                os.unlink(product_temp.name)
                os.unlink(bg_temp.name)
                os.unlink(composed_path)
                
                return ComposeResponse(download_url=composed_upload['url'])
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Export endpoint (with option to export without background)
@app.post("/api/export", response_model=ComposeResponse)
async def export_image(req: Request, request: ComposeRequest):
    """Export composed image with option to export without background"""
    try:
        # Get background URL
        if request.background_id:
            session = next(get_session())
            background = session.get(Background, request.background_id)
            if not background:
                session.close()
                raise HTTPException(status_code=404, detail="Background not found")
            background_url = background.original_url
        elif request.background_url:
            background_url = request.background_url
        else:
            raise HTTPException(status_code=400, detail="Background ID or URL required")

        # Download images for composition
        import tempfile
        import requests
        
        # Download product image
        product_response = requests.get(request.product_image_url)
        if product_response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to download product image")
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as product_temp:
            product_temp.write(product_response.content)
            product_temp.flush()
            
            if request.export.include_background and background_url:
                # Download background image
                bg_response = requests.get(background_url)
                if bg_response.status_code != 200:
                    raise HTTPException(status_code=400, detail="Failed to download background image")
                
                with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as bg_temp:
                    bg_temp.write(bg_response.content)
                    bg_temp.flush()
                    
                    # Compose with background
                    composed_path = compose_image(
                        product_temp.name,
                        bg_temp.name,
                        request.canvas.dict(),
                        request.export.dict()
                    )
                    
                    # Clean up background temp file
                    os.unlink(bg_temp.name)
            else:
                # Export without background (just the product with transparent background)
                composed_path = compose_image(
                    product_temp.name,
                    None,  # No background
                    request.canvas.dict(),
                    request.export.dict()
                )
            
            # Upload composed image to Cloudinary
            composed_upload = await CloudinaryService.upload_from_path(
                composed_path, 
                "outputs",
                public_id=f"exported_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
            )
            
            # Clean up temp files
            os.unlink(product_temp.name)
            os.unlink(composed_path)
            
            # Persist composition if DB context available and background_id provided
            if request.background_id:
                try:
                    params = {
                        "canvas": request.canvas.dict(),
                        "export": request.export.dict(),
                    }
                    comp = Composition(
                        product_url=request.product_image_url,
                        background_id=request.background_id,
                        params_json=json.dumps(params),
                        export_url=composed_upload['url'],
                    )
                    if session is None:
                        session = next(get_session())
                    session.add(comp)
                    session.commit()
                except Exception as db_err:
                    print(f"Failed to save composition: {db_err}")
                finally:
                    if session is not None:
                        session.close()

            return ComposeResponse(download_url=composed_upload['url'])
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Export presets endpoint
@app.get("/api/export-presets")
async def export_presets():
    try:
        return get_export_presets()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# AI background suggestions endpoint
@app.post("/api/ai/suggest-backgrounds", response_model=List[AISuggestResponse])
async def ai_suggest_backgrounds(req: Request, request: AISuggestRequest):
    """Generate AI background suggestions and save to Cloudinary"""
    try:
        if not is_ai_enabled():
            raise HTTPException(status_code=404, detail="AI background generation not enabled")
        
        # Generate background image file
        background_path = generate_ai_background(
            request.prompt,
            request.style,
            1080,  # Default size
            1080
        )
        
        # Upload to Cloudinary
        background_upload = await CloudinaryService.upload_from_path(
            background_path, 
            "ai_backgrounds",
            public_id=f"ai_{request.prompt[:30].replace(' ', '_')}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        )
        
        # Save to DB for unified backgrounds listing
        session = next(get_session())
        bg = Background(
            name=f"AI {request.prompt[:30]}",
            original_url=background_upload['url'],
            processed_url=background_upload['url'],
            type="ai",
            tags="ai,generated",
            cloudinary_public_id=background_upload['public_id']
        )
        session.add(bg)
        session.commit()
        session.refresh(bg)
        session.close()
        
        # Clean up temp file
        os.unlink(background_path)
        
        return [AISuggestResponse(
            url=background_upload['url'],
            prompt_used=request.prompt,
            background_id=bg.id
        )]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "ProductShot Studio API v2.0", "storage": "Cloudinary"}

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "ProductShot Studio API v2.0",
        "version": "2.0.0",
        "storage": "Cloudinary",
        "docs": "/docs"
    }

# Unified backgrounds endpoint
@app.get("/api/all-backgrounds")
async def get_all_backgrounds(request: Request, session: Session = Depends(get_session)):
    """Unified backgrounds endpoint: templates, AI-generated, uploaded from Cloudinary"""
    items = session.exec(select(Background).order_by(Background.created_at.desc())).all()
    return [
        {
            "id": item.id,
            "name": item.name,
            "original_url": item.original_url,
            "processed_url": item.processed_url,
            "type": item.type,
            "tags": item.tags,
            "created_at": item.created_at,
        }
        for item in items
    ]

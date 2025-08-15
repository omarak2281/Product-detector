from datetime import datetime
from typing import Optional, List
from sqlmodel import SQLModel, Field, JSON, Column
from pydantic import BaseModel


class BackgroundBase(SQLModel):
    name: str
    original_url: str  # Cloudinary URL
    processed_url: str  # Cloudinary URL
    cloudinary_public_id: Optional[str] = None  # Cloudinary public ID for management
    type: str  # 'template', 'ai', 'uploaded'
    tags: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Background(BackgroundBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)


class BackgroundCreate(BackgroundBase):
    pass


class BackgroundRead(BackgroundBase):
    id: int
    
    class Config:
        from_attributes = True


class ProductImageBase(SQLModel):
    name: str
    original_url: str  # Cloudinary URL for original image
    removed_bg_url: str  # Cloudinary URL for background-removed version
    cloudinary_public_id_original: Optional[str] = None
    cloudinary_public_id_removed: Optional[str] = None
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)


class ProductImage(ProductImageBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)


class ProductImageCreate(ProductImageBase):
    pass


class ProductImageRead(ProductImageBase):
    id: int


class CompositionBase(SQLModel):
    product_url: str  # Cloudinary URL
    background_id: int
    params_json: str = Field(sa_column=Column(JSON))
    export_url: str  # Cloudinary URL
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Composition(CompositionBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)


class CompositionCreate(CompositionBase):
    pass


class CompositionRead(CompositionBase):
    id: int


# API Models
class RemoveBgRequest(BaseModel):
    pass


class RemoveBgResponse(BaseModel):
    original_image_url: str
    processed_image_url: str
    product_id: int  # ID of the saved product image


class EnhanceRequest(BaseModel):
    image_url: str
    strength: float = Field(ge=0.0, le=1.0)


class EnhanceResponse(BaseModel):
    enhanced_image_url: str


class CanvasParams(BaseModel):
    w: int
    h: int
    scale: float = 1.0
    rotation: float = 0.0
    x: float = 0.0
    y: float = 0.0
    shadow: dict = Field(default_factory=lambda: {
        "blur": 10,
        "opacity": 0.3,
        "offset": 5
    })


class ExportParams(BaseModel):
    format: str = "png"  # "png" or "jpg"
    quality: int = 95
    include_background: bool = True  # New: option to export without background


class ComposeRequest(BaseModel):
    product_image_url: str
    background_id: Optional[int] = None
    background_url: Optional[str] = None
    canvas: CanvasParams
    export: ExportParams


class ComposeResponse(BaseModel):
    download_url: str


class AISuggestRequest(BaseModel):
    prompt: str
    style: Optional[str] = None


class AISuggestResponse(BaseModel):
    url: str
    prompt_used: str
    background_id: int  # ID of the saved AI background


class BackgroundUploadRequest(BaseModel):
    name: Optional[str] = None
    tags: Optional[str] = None
    type: str = "uploaded"


class BackgroundUploadResponse(BaseModel):
    id: int
    name: str
    original_url: str
    processed_url: str
    type: str
    tags: str
    created_at: datetime


class ProductImageResponse(BaseModel):
    id: int
    name: str
    original_url: str
    removed_bg_url: str
    uploaded_at: datetime


class TemplateResponse(BaseModel):
    id: str
    name: str
    url: str
    type: str

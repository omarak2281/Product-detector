import os
import uuid
import tempfile
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter
import rembg

# Initialize rembg model
rembg_session = None

def get_rembg_session():
    global rembg_session
    if rembg_session is None:
        rembg_session = rembg.new_session()
    return rembg_session

def remove_background(image_path: str) -> str:
    """
    Remove background from an image using rembg
    Returns the path to the processed transparent PNG image
    """
    try:
        # Load the image
        input_image = Image.open(image_path)
        
        # Convert to RGB if necessary (rembg works better with RGB)
        if input_image.mode != 'RGB':
            input_image = input_image.convert('RGB')
        
        # Remove background
        session = get_rembg_session()
        output_image = rembg.remove(input_image, session=session)
        
        # Convert to PIL Image if it's not already
        if not isinstance(output_image, Image.Image):
            output_image = Image.fromarray(output_image)
        
        # Ensure the image is in RGBA mode for transparency
        if output_image.mode != 'RGBA':
            output_image = output_image.convert('RGBA')
        
        # Clean edges with morphological operations
        output_image = clean_edges(output_image)
        
        # Create temporary file for output
        with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as temp_file:
            output_path = temp_file.name
        
        # Save the processed image as PNG with transparency
        output_image.save(output_path, "PNG", optimize=True)
        
        return output_path
        
    except Exception as e:
        raise Exception(f"Background removal failed: {str(e)}")

def clean_edges(image: Image.Image, feather_radius: int = 2) -> Image.Image:
    """
    Clean edges and add subtle feathering for better compositing
    """
    try:
        # Ensure image is in RGBA mode
        if image.mode != 'RGBA':
            image = image.convert('RGBA')
        
        # Get alpha channel
        alpha = image.split()[-1]
        
        # Apply slight blur to alpha for feathering
        alpha = alpha.filter(ImageFilter.GaussianBlur(radius=feather_radius))
        
        # Reconstruct image with cleaned alpha
        r, g, b, _ = image.split()
        cleaned_image = Image.merge('RGBA', (r, g, b, alpha))
        
        return cleaned_image
        
    except Exception as e:
        # If edge cleaning fails, return original image
        print(f"Edge cleaning failed: {e}")
        return image

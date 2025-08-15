import uuid
import tempfile
from pathlib import Path
from PIL import Image, ImageFilter
from typing import Optional

def compose_image(
    product_image_path: str,
    background_path: Optional[str],
    canvas_params: dict,
    export_params: dict
) -> str:
    """
    Compose a product image over a background (or without background) with specified parameters
    Returns the path to the composed image
    """
    try:
        # Load product image
        product_image = Image.open(product_image_path)
        
        # Get canvas dimensions
        canvas_width = canvas_params.get('w', 1080)
        canvas_height = canvas_params.get('h', 1080)
        
        # Create new canvas
        if background_path:
            # Load and resize background
            background_image = Image.open(background_path)
            background_image = background_image.resize((canvas_width, canvas_height), Image.Resampling.LANCZOS)
            canvas = Image.new('RGBA', (canvas_width, canvas_height), (0, 0, 0, 0))
        else:
            # No background - create transparent canvas
            canvas = Image.new('RGBA', (canvas_width, canvas_height), (0, 0, 0, 0))
        
        # Apply transformations to product image
        transformed_product = apply_transformations(
            product_image, 
            canvas_params,
            canvas_width,
            canvas_height
        )
        
        # Create shadow if specified
        if canvas_params.get('shadow', {}).get('opacity', 0) > 0:
            shadow = create_shadow(
                transformed_product,
                canvas_params['shadow']
            )
            # Paste shadow first
            canvas.paste(shadow, (0, 0), shadow)
        
        # Paste transformed product
        canvas.paste(transformed_product, (0, 0), transformed_product)
        
        # Paste background if provided
        if background_path:
            canvas = Image.alpha_composite(background_image.convert('RGBA'), canvas)
        
        # Generate output filename
        format_ext = export_params.get('format', 'png').lower()
        output_filename = f"composed_{uuid.uuid4().hex[:8]}.{format_ext}"
        
        # Use temp file for output
        with tempfile.NamedTemporaryFile(delete=False, suffix=f".{format_ext}") as temp_file:
            output_path = temp_file.name
        
        # Save with appropriate format and quality
        if format_ext == 'jpg':
            # Convert to RGB for JPEG
            canvas_rgb = Image.new('RGB', canvas.size, (255, 255, 255))
            canvas_rgb.paste(canvas, mask=canvas.split()[-1])
            quality = export_params.get('quality', 95)
            canvas_rgb.save(output_path, "JPEG", quality=quality)
        else:
            canvas.save(output_path, "PNG")
        
        return output_path
        
    except Exception as e:
        raise Exception(f"Image composition failed: {str(e)}")

def apply_transformations(
    image: Image.Image, 
    params: dict, 
    canvas_width: int, 
    canvas_height: int
) -> Image.Image:
    """
    Apply scale, rotation, and positioning transformations
    """
    # Scale
    scale = params.get('scale', 1.0)
    if scale != 1.0:
        new_size = (int(image.width * scale), int(image.height * scale))
        image = image.resize(new_size, Image.Resampling.LANCZOS)
    
    # Rotation
    rotation = params.get('rotation', 0.0)
    if rotation != 0.0:
        image = image.rotate(rotation, expand=True, resample=Image.Resampling.BICUBIC)
    
    # Create a new canvas for positioning
    final_canvas = Image.new('RGBA', (canvas_width, canvas_height), (0, 0, 0, 0))
    
    # Calculate position (center by default)
    x = params.get('x', 0)
    y = params.get('y', 0)
    
    # Center the image if no specific position
    if x == 0 and y == 0:
        x = (canvas_width - image.width) // 2
        y = (canvas_height - image.height) // 2
    
    # Paste the transformed product at the calculated position
    final_canvas.paste(image, (x, y), image)
    
    return final_canvas

def create_shadow(image: Image.Image, shadow_params: dict) -> Image.Image:
    """
    Create a shadow effect for the product image
    """
    try:
        # Extract shadow parameters
        blur_radius = shadow_params.get('blur', 10)
        opacity = shadow_params.get('opacity', 0.3)
        offset = shadow_params.get('offset', 5)
        
        # Create shadow image (black with alpha)
        shadow = Image.new('RGBA', image.size, (0, 0, 0, int(255 * opacity)))
        
        # Apply blur
        if blur_radius > 0:
            shadow = shadow.filter(ImageFilter.GaussianBlur(radius=blur_radius))
        
        # Create new canvas with offset
        shadow_canvas = Image.new('RGBA', image.size, (0, 0, 0, 0))
        shadow_canvas.paste(shadow, (offset, offset), shadow)
        
        return shadow_canvas
        
    except Exception as e:
        print(f"Shadow creation failed: {e}")
        # Return transparent image if shadow fails
        return Image.new('RGBA', image.size, (0, 0, 0, 0))

def get_export_presets():
    """
    Get available export presets
    """
    return {
        "1:1": {"width": 1080, "height": 1080},
        "4:5": {"width": 1080, "height": 1350},
        "16:9": {"width": 1920, "height": 1080},
        "1080x1350": {"width": 1080, "height": 1350},
        "1080x1080": {"width": 1080, "height": 1080},
        "1200x628": {"width": 1200, "height": 628},
    }

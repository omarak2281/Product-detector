import uuid
import tempfile
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

def enhance_image(image_path: str, strength: float = 0.8) -> str:
    """
    Enhance an image with auto-levels, contrast, and clarity
    Returns the path to the enhanced image
    """
    try:
        # Load the image
        image = Image.open(image_path)
        
        # Convert to RGB if necessary
        if image.mode == 'RGBA':
            # Create white background for RGBA images
            background = Image.new('RGB', image.size, (255, 255, 255))
            background.paste(image, mask=image.split()[-1])
            image = background
        elif image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Apply enhancements based on strength
        enhanced_image = apply_enhancements(image, strength)
        
        # Create temporary file for output
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as temp_file:
            output_path = temp_file.name
        
        # Save the enhanced image
        enhanced_image.save(output_path, "JPEG", quality=95)
        
        return output_path
        
    except Exception as e:
        raise Exception(f"Image enhancement failed: {str(e)}")

def apply_enhancements(image: Image.Image, strength: float) -> Image.Image:
    """
    Apply various image enhancements
    """
    # Auto-contrast
    image = ImageOps.autocontrast(image, cutoff=1)
    
    # Contrast enhancement
    contrast_factor = 1.0 + (strength * 0.3)  # 1.0 to 1.3
    contrast_enhancer = ImageEnhance.Contrast(image)
    image = contrast_enhancer.enhance(contrast_factor)
    
    # Brightness adjustment based on image statistics
    brightness_factor = calculate_brightness_factor(image, strength)
    brightness_enhancer = ImageEnhance.Brightness(image)
    image = brightness_enhancer.enhance(brightness_factor)
    
    # Saturation enhancement
    saturation_factor = 1.0 + (strength * 0.2)  # 1.0 to 1.2
    saturation_enhancer = ImageEnhance.Color(image)
    image = saturation_enhancer.enhance(saturation_factor)
    
    # Sharpness enhancement (unsharp mask)
    sharpness_factor = 1.0 + (strength * 0.5)  # 1.0 to 1.5
    sharpness_enhancer = ImageEnhance.Sharpness(image)
    image = sharpness_enhancer.enhance(sharpness_factor)
    
    return image

def calculate_brightness_factor(image: Image.Image, strength: float) -> float:
    """
    Calculate optimal brightness factor based on image statistics
    """
    # Convert to grayscale for analysis
    gray = image.convert('L')
    
    # Calculate mean and standard deviation
    import numpy as np
    gray_array = np.array(gray)
    mean_brightness = np.mean(gray_array)
    std_brightness = np.std(gray_array)
    
    # Adjust brightness based on image characteristics
    if mean_brightness < 100:  # Dark image
        factor = 1.0 + (strength * 0.4)  # Brighten more
    elif mean_brightness > 180:  # Bright image
        factor = 1.0 - (strength * 0.2)  # Darken slightly
    else:  # Normal brightness
        factor = 1.0 + (strength * 0.1)  # Slight brightening
    
    # Clamp factor to reasonable range
    return max(0.7, min(1.5, factor))

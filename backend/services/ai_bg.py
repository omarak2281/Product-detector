import os
import uuid
import tempfile
import requests
from pathlib import Path
from PIL import Image, ImageDraw

def is_ai_enabled() -> bool:
    """Return whether AI background generation is available."""
    # For now, always enabled since we have a fallback implementation
    return True

def generate_ai_background(prompt: str, style: str = None, width: int = 1080, height: int = 1080) -> str:
    """
    Generate AI background using Hugging Face free models
    Returns the path to the generated background
    """
    try:
        # Use Hugging Face's free text-to-image model
        return generate_with_huggingface(prompt, style, width, height)
    except Exception as e:
        print(f"AI generation failed: {e}")
        # Fallback to generating a simple gradient background
        return generate_fallback_background(prompt, width, height)

def generate_with_huggingface(prompt: str, style: str = None, width: int = 1080, height: int = 1080) -> str:
    """
    Generate background using Hugging Face's free models
    """
    # Enhance prompt for better background generation
    enhanced_prompt = f"{prompt} background"
    if style:
        enhanced_prompt += f", {style} style"
    
    # Add photography-specific terms for better results
    enhanced_prompt += ", photography backdrop, studio lighting, neutral, no objects, high detail, professional"
    
    try:
        # Use Hugging Face's free inference API (no API key required)
        # This uses a free model that's good for backgrounds
        api_url = "https://api-inference.huggingface.co/models/runwayml/stable-diffusion-v1-5"
        
        payload = {
            "inputs": enhanced_prompt,
            "parameters": {
                "width": width,
                "height": height,
                "num_inference_steps": 20,
                "guidance_scale": 7.5
            }
        }
        
        response = requests.post(api_url, json=payload, timeout=60)
        
        if response.status_code == 200:
            # Save the generated image to temporary file
            return save_generated_image_to_temp(response.content, prompt, "huggingface")
        else:
            # If Hugging Face fails, fall back to gradient generation
            print(f"Hugging Face API error: {response.status_code}")
            return generate_fallback_background(prompt, width, height)
            
    except Exception as e:
        print(f"Hugging Face generation failed: {e}")
        return generate_fallback_background(prompt, width, height)

def generate_fallback_background(prompt: str, width: int = 1080, height: int = 1080) -> str:
    """
    Generate a simple gradient background as fallback
    """
    try:
        # Create a simple gradient background based on the prompt
        
        # Create a new image with gradient
        image = Image.new('RGB', (width, height))
        draw = ImageDraw.Draw(image)
        
        # Generate colors based on prompt keywords
        colors = generate_colors_from_prompt(prompt)
        
        # Create gradient
        for y in range(height):
            # Interpolate between colors
            ratio = y / height
            r = int(colors[0][0] * (1 - ratio) + colors[1][0] * ratio)
            g = int(colors[0][1] * (1 - ratio) + colors[1][1] * ratio)
            b = int(colors[0][2] * (1 - ratio) + colors[1][2] * ratio)
            
            draw.line([(0, y), (width, y)], fill=(r, g, b))
        
        # Save the generated image to temporary file
        return save_generated_image_to_temp(image_to_bytes(image), prompt, "fallback")
        
    except Exception as e:
        print(f"Fallback background generation failed: {e}")
        # Ultimate fallback: solid color
        return generate_solid_background(prompt, width, height)

def generate_solid_background(prompt: str, width: int = 1080, height: int = 1080) -> str:
    """
    Generate a solid color background as ultimate fallback
    """
    try:
        # Create a simple solid color background
        image = Image.new('RGB', (width, height))
        draw = ImageDraw.Draw(image)
        
        # Get a color based on prompt
        color = get_color_from_prompt(prompt)
        draw.rectangle([0, 0, width, height], fill=color)
        
        return save_generated_image_to_temp(image_to_bytes(image), prompt, "solid")
        
    except Exception as e:
        print(f"Solid background generation failed: {e}")
        raise Exception("All background generation methods failed")

def generate_colors_from_prompt(prompt: str) -> tuple:
    """
    Generate two colors based on prompt keywords
    """
    prompt_lower = prompt.lower()
    
    # Define color schemes based on common keywords
    if any(word in prompt_lower for word in ['beach', 'ocean', 'water', 'blue']):
        return ((100, 150, 255), (200, 220, 255))  # Blue to light blue
    elif any(word in prompt_lower for word in ['sunset', 'warm', 'orange', 'peach']):
        return ((255, 150, 100), (255, 200, 150))  # Orange to peach
    elif any(word in prompt_lower for word in ['forest', 'green', 'nature']):
        return ((100, 150, 100), (200, 220, 200))  # Green to light green
    elif any(word in prompt_lower for word in ['studio', 'gray', 'neutral']):
        return ((100, 100, 100), (200, 200, 200))  # Gray to light gray
    elif any(word in prompt_lower for word in ['wood', 'brown', 'warm']):
        return ((139, 69, 19), (205, 133, 63))  # Brown to tan
    elif any(word in prompt_lower for word in ['marble', 'white', 'clean']):
        return ((240, 240, 240), (255, 255, 255))  # Off-white to white
    else:
        # Default gradient
        return ((240, 240, 250), (250, 250, 255))  # Light blue to white

def get_color_from_prompt(prompt: str) -> tuple:
    """
    Get a single color based on prompt
    """
    prompt_lower = prompt.lower()
    
    if any(word in prompt_lower for word in ['beach', 'ocean', 'water', 'blue']):
        return (150, 200, 255)
    elif any(word in prompt_lower for word in ['sunset', 'warm', 'orange', 'peach']):
        return (255, 180, 120)
    elif any(word in prompt_lower for word in ['forest', 'green', 'nature']):
        return (150, 200, 150)
    elif any(word in prompt_lower for word in ['studio', 'gray', 'neutral']):
        return (180, 180, 180)
    elif any(word in prompt_lower for word in ['wood', 'brown', 'warm']):
        return (160, 120, 80)
    elif any(word in prompt_lower for word in ['marble', 'white', 'clean']):
        return (245, 245, 245)
    else:
        return (240, 240, 250)

def image_to_bytes(image: Image.Image) -> bytes:
    """
    Convert PIL image to bytes
    """
    import io
    img_byte_arr = io.BytesIO()
    image.save(img_byte_arr, format='JPEG', quality=95)
    img_byte_arr.seek(0)
    return img_byte_arr.getvalue()

def save_generated_image_to_temp(image_data: bytes, prompt: str, source: str) -> str:
    """
    Save generated image data to temporary file
    """
    try:
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as temp_file:
            temp_file.write(image_data)
            temp_file.flush()
            return temp_file.name
        
    except Exception as e:
        raise Exception(f"Failed to save generated image: {str(e)}")

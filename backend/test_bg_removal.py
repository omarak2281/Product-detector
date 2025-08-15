#!/usr/bin/env python3
"""
Test script for background removal functionality
"""

import os
from pathlib import Path
from services.bg_remove import remove_background
from settings import UPLOADS_DIR, OUTPUTS_DIR

def test_background_removal():
    """Test background removal with a sample image"""
    print("🧪 Testing background removal...")
    
    # Check if there are any uploaded images to test with
    upload_files = list(UPLOADS_DIR.glob("*.jpg")) + list(UPLOADS_DIR.glob("*.png"))
    
    if not upload_files:
        print("⚠ No test images found in uploads directory")
        print("  Please upload an image first to test background removal")
        return False
    
    # Use the first available image
    test_image = upload_files[0]
    print(f"📸 Testing with: {test_image.name}")
    
    try:
        # Remove background
        result_path = remove_background(str(test_image))
        
        if Path(result_path).exists():
            print(f"✅ Background removal successful!")
            print(f"   Input: {test_image}")
            print(f"   Output: {result_path}")
            print(f"   File size: {Path(result_path).stat().st_size} bytes")
            
            # Check if it's a PNG file
            if result_path.endswith('.png'):
                print("   Format: PNG (transparent) ✓")
            else:
                print("   Format: Not PNG ✗")
            
            return True
        else:
            print("❌ Background removal failed - output file not found")
            return False
            
    except Exception as e:
        print(f"❌ Background removal failed: {e}")
        return False

def test_ai_background_generation():
    """Test AI background generation"""
    print("\n🤖 Testing AI background generation...")
    
    try:
        from services.ai_bg import generate_ai_background
        
        # Test with a simple prompt
        result_path = generate_ai_background("modern studio backdrop", "minimalist", 512, 512)
        
        if Path(result_path).exists():
            print(f"✅ AI background generation successful!")
            print(f"   Output: {result_path}")
            print(f"   File size: {Path(result_path).stat().st_size} bytes")
            return True
        else:
            print("❌ AI background generation failed - output file not found")
            return False
            
    except Exception as e:
        print(f"❌ AI background generation failed: {e}")
        return False

if __name__ == "__main__":
    print("🚀 ProductShot Studio - Functionality Tests")
    print("=" * 50)
    
    # Test background removal
    bg_removal_success = test_background_removal()
    
    # Test AI generation
    ai_generation_success = test_ai_background_generation()
    
    print("\n" + "=" * 50)
    print("📊 Test Results:")
    print(f"   Background Removal: {'✅ PASS' if bg_removal_success else '❌ FAIL'}")
    print(f"   AI Generation: {'✅ PASS' if ai_generation_success else '❌ FAIL'}")
    
    if bg_removal_success and ai_generation_success:
        print("\n🎉 All tests passed! The system is working correctly.")
    else:
        print("\n⚠ Some tests failed. Check the error messages above.")

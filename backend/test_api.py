#!/usr/bin/env python3
"""
Simple test script to verify the ProductShot Studio API is working.
Run this after starting the backend server.
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_health():
    """Test the health endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Health check passed: {data}")
            return True
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server. Is it running?")
        return False

def test_templates():
    """Test the templates endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/api/templates")
        if response.status_code == 200:
            templates = response.json()
            print(f"✅ Templates loaded: {len(templates)} templates")
            for template in templates:
                print(f"   - {template['name']}: {template['url']}")
            return True
        else:
            print(f"❌ Templates failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Templates error: {e}")
        return False

def test_backgrounds():
    """Test the backgrounds endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/api/backgrounds")
        if response.status_code == 200:
            backgrounds = response.json()
            print(f"✅ Backgrounds loaded: {len(backgrounds)} backgrounds")
            return True
        else:
            print(f"❌ Backgrounds failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backgrounds error: {e}")
        return False

def test_api_docs():
    """Test if API docs are accessible"""
    try:
        response = requests.get(f"{BASE_URL}/docs")
        if response.status_code == 200:
            print("✅ API documentation accessible")
            return True
        else:
            print(f"❌ API docs failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ API docs error: {e}")
        return False

def main():
    """Run all tests"""
    print("🧪 Testing ProductShot Studio API...")
    print("=" * 50)
    
    # Wait a moment for server to be ready
    print("⏳ Waiting for server to be ready...")
    time.sleep(2)
    
    tests = [
        ("Health Check", test_health),
        ("Templates", test_templates),
        ("Backgrounds", test_backgrounds),
        ("API Documentation", test_api_docs),
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        print(f"\n🔍 Testing {test_name}...")
        if test_func():
            passed += 1
        else:
            print(f"   ❌ {test_name} failed")
    
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! The API is working correctly.")
        print("\n🌐 You can now:")
        print("   - Open the frontend at: http://localhost:5173")
        print("   - View API docs at: http://localhost:8000/docs")
        print("   - Start using the application!")
    else:
        print("⚠️  Some tests failed. Check the server logs for details.")
        print("\n🔧 Troubleshooting:")
        print("   - Ensure the backend server is running")
        print("   - Check if port 8000 is available")
        print("   - Verify all dependencies are installed")

if __name__ == "__main__":
    main()

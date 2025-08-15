# ProductShot Studio - Deployment Guide

## Overview

ProductShot Studio is a cloud-based product image editor with the following features:
- **Cloudinary Integration**: All images stored in Cloudinary cloud storage
- **Background Removal**: AI-powered background removal using rembg
- **Background Templates**: Pre-loaded professional backgrounds
- **AI Background Generation**: Generate custom backgrounds from text prompts
- **Export Options**: Export with or without background
- **Modern UI**: Built with React, TailwindCSS, and Framer Motion

## Architecture

- **Frontend**: React + TypeScript + TailwindCSS (deployed on Netlify)
- **Backend**: FastAPI + Python (deployed on Render)
- **Storage**: Cloudinary cloud storage
- **Database**: SQLite (can be upgraded to PostgreSQL on Render)

## Prerequisites

1. **Cloudinary Account**: 
   - Cloud Name: `dy9pzi0u2`
   - API Key: `796758762746619`
   - API Secret: `BE7Qo8S4FFEex0bIRpyA3AMSsnU`

2. **GitHub Repository**: Your project should be in a GitHub repository

## Backend Deployment (Render)

### 1. Connect to Render

1. Go to [render.com](https://render.com) and sign up/login
2. Click "New +" and select "Web Service"
3. Connect your GitHub repository

### 2. Configure the Service

- **Name**: `productshot-studio-api`
- **Environment**: `Python 3`
- **Build Command**: `cd backend && pip install -r requirements.txt`
- **Start Command**: `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT`

### 3. Environment Variables

Add these environment variables in Render:

```
CLOUDINARY_CLOUD_NAME=dy9pzi0u2
CLOUDINARY_API_KEY=796758762746619
CLOUDINARY_API_SECRET=BE7Qo8S4FFEex0bIRpyA3AMSsnU
FRONTEND_ORIGIN=https://your-netlify-app.netlify.app
DATABASE_URL=sqlite:///./productshot.db
```

### 4. Deploy

Click "Create Web Service" and wait for deployment to complete.

**Note**: The free tier will spin down after 15 minutes of inactivity. For production, consider upgrading to a paid plan.

## Frontend Deployment (Netlify)

### 1. Connect to Netlify

1. Go to [netlify.com](https://netlify.com) and sign up/login
2. Click "New site from Git"
3. Connect your GitHub repository

### 2. Configure Build Settings

- **Build command**: `cd frontend && npm run build`
- **Publish directory**: `frontend/dist`
- **Base directory**: Leave empty (root)

### 3. Environment Variables

Add these environment variables in Netlify:

```
VITE_API_URL=https://your-render-backend.onrender.com
```

**Important**: Replace `your-render-backend.onrender.com` with your actual Render backend URL.

### 4. Deploy

Click "Deploy site" and wait for deployment to complete.

## Local Development

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Copy the environment file:
   ```bash
   cp env.cloudinary .env
   ```

5. Run the development server:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Cloudinary Setup

### 1. Folder Structure

The application automatically creates these folders in Cloudinary:
- `product-images/originals/` - Original uploaded images
- `product-images/removed-bg/` - Background-removed images
- `product-images/backgrounds/` - User-uploaded backgrounds
- `product-images/ai-backgrounds/` - AI-generated backgrounds
- `product-images/templates/` - Pre-loaded template backgrounds
- `product-images/outputs/` - Composed and exported images

### 2. Template Backgrounds

The application comes with 8 pre-loaded template backgrounds:
- White Studio
- Blue Gradient
- Wooden Table
- Marble Texture
- Minimalist Gray
- Corporate Blue
- Vintage Paper
- Glass Surface

## Features

### 1. Image Upload & Background Removal
- Drag & drop product images
- Automatic background removal using AI
- Both original and processed versions stored in Cloudinary
- Switch between original and background-removed versions

### 2. Background Management
- **Templates**: Pre-loaded professional backgrounds
- **AI Generation**: Generate backgrounds from text prompts
- **Custom Uploads**: Upload your own background images
- **Categories**: Organize backgrounds by type

### 3. Canvas Controls
- Scale, rotate, and position products
- Adjustable shadow effects
- Fit-to-canvas functionality
- Multiple export presets

### 4. Export Options
- Export with background
- Export without background (transparent PNG)
- Multiple formats (PNG, JPG)
- Quality control for JPG exports
- Automatic download with descriptive filenames

## API Endpoints

### Core Endpoints
- `POST /api/process/remove-bg` - Remove background from image
- `GET /api/product-images` - Get uploaded product images
- `POST /api/process/enhance` - Enhance image quality
- `GET /api/backgrounds` - Get all backgrounds
- `POST /api/backgrounds` - Upload new background
- `POST /api/compose` - Compose image with background
- `POST /api/export` - Export final image
- `POST /api/ai/suggest-backgrounds` - Generate AI backgrounds

### Health & Info
- `GET /health` - Health check
- `GET /` - API information
- `GET /docs` - Interactive API documentation

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure `FRONTEND_ORIGIN` is set correctly in Render
2. **Image Upload Failures**: Check Cloudinary credentials and folder permissions
3. **Background Removal Failures**: Verify rembg installation and dependencies
4. **Export Issues**: Check canvas parameters and image URLs

### Debug Mode

Enable debug logging by setting:
```python
# In backend/main.py
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Database Issues

If you encounter database issues:
1. Delete the `productshot.db` file
2. Restart the backend
3. The application will recreate the database with proper schema

## Performance Optimization

### Backend
- Images are processed in memory using temporary files
- Cloudinary handles image optimization and delivery
- Database queries are optimized with proper indexing

### Frontend
- Lazy loading of background thumbnails
- Optimized image rendering with React
- Efficient state management with Zustand

## Security Considerations

1. **API Keys**: Never commit Cloudinary credentials to version control
2. **File Validation**: All uploaded files are validated for type and size
3. **CORS**: Properly configured for production domains
4. **Rate Limiting**: Built-in protection against abuse

## Monitoring

### Health Checks
- Monitor `/health` endpoint for service status
- Check Cloudinary API quota usage
- Monitor Render service uptime

### Logs
- Backend logs available in Render dashboard
- Frontend errors logged to browser console
- API errors include detailed error messages

## Support

For issues or questions:
1. Check the logs in Render dashboard
2. Verify environment variables are set correctly
3. Test API endpoints using the `/docs` interface
4. Check Cloudinary dashboard for storage and API usage

## Future Enhancements

- PostgreSQL database support
- User authentication and image sharing
- Advanced image editing tools
- Batch processing capabilities
- Integration with e-commerce platforms

# ProductShot Studio

A modern web application for product photography enhancement, background removal, and marketing template composition.

## ✨ Features

- **Background Removal**: AI-powered background removal using U²-Net with transparent PNG output
- **Image Enhancement**: Auto-levels, contrast, and clarity adjustments
- **Template Composer**: Drag & drop product placement on backgrounds
- **Background Library**: Save and reuse custom backgrounds
- **Export Options**: Multiple formats and sizes (PNG/JPG) with quality control
- **AI Background Generation**: Free AI background generation using Hugging Face models
- **Settings Management**: Comprehensive configuration for AI prompts, export settings, and features
- **Template System**: Built-in professional templates + custom uploads

## 🚀 Tech Stack

- **Frontend**: React + Vite + TypeScript + TailwindCSS + shadcn/ui + Zustand + Konva
- **Backend**: FastAPI + rembg + Pillow + SQLModel + SQLite
- **AI**: Hugging Face free inference API + fallback gradient generation
- **Build**: Docker + docker-compose

## 🎯 Quick Start

### Local Development

1. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   venv\Scripts\activate  # Windows
   # or source venv/bin/activate  # Linux/Mac
   pip install -r requirements.txt
   python start.py
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Open Browser**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Docker

```bash
docker compose up --build
```

## 🔧 Environment Variables

**No API keys required!** The application works out of the box with free services.

Create `.env` file in the backend directory (optional):

```env
FRONTEND_ORIGIN=http://localhost:5173
DATABASE_URL=sqlite:///productshot.db
```

## 🎨 Key Features

### Background Removal
- Automatic background removal on upload
- Transparent PNG output
- Edge cleaning and feathering
- High-quality results using U²-Net

### AI Background Generation
- **Free** Hugging Face integration
- Smart prompt-based generation
- Fallback gradient generation
- Multiple style options
- No API keys required

### Template System
- Professional starter templates
- Custom background uploads
- AI-generated backgrounds
- Organized categorization

### Settings & Configuration
- AI prompt management
- Export format preferences
- Feature toggles
- Template source control

## 📡 API Reference

### Background Removal
```bash
curl -X POST "http://localhost:8000/api/process/remove-bg" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@product.jpg"
```

### AI Background Generation
```bash
curl -X POST "http://localhost:8000/api/ai/suggest-backgrounds" \
  -H "accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "modern studio backdrop", "style": "minimalist"}'
```

### Get Templates
```bash
curl -X GET "http://localhost:8000/api/templates"
```

### Upload Background
```bash
curl -X POST "http://localhost:8000/api/backgrounds" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@background.jpg" \
  -F "name=Custom Background" \
  -F "tags=studio,modern"
```

## 📁 Project Structure

```
productshot-studio/
├── backend/
│   ├── static/
│   │   ├── uploads/              # User uploaded images
│   │   ├── outputs/              # Processed transparent PNGs
│   │   ├── backgrounds/          # Template and user backgrounds
│   │   └── generated_backgrounds/ # AI-generated backgrounds
│   ├── templates_seed/           # Built-in template images
│   ├── services/
│   │   ├── ai_bg.py             # Free AI background generation
│   │   ├── bg_remove.py         # Enhanced background removal
│   │   └── copy_templates.py    # Template management
│   └── main.py                  # FastAPI application
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── CreatePage.tsx   # Main creation interface
│   │   │   ├── SettingsPage.tsx # Configuration page
│   │   │   └── ...
│   │   └── components/
│   │       ├── CanvasStage.tsx  # Image composition canvas
│   │       ├── BackgroundPicker.tsx # Background selection
│   │       └── ...
│   └── package.json
├── docker-compose.yml            # Docker setup
└── README.md                     # This file
```

## 🧪 Testing

Test the backend functionality:

```bash
cd backend
python test_bg_removal.py
```

This will test:
- Background removal functionality
- AI background generation
- Template loading
- Error handling

## 🎉 What's New

### Recent Improvements
- ✅ **Free AI Service**: No more paid API dependencies
- ✅ **Working Background Removal**: Transparent PNGs with proper preview
- ✅ **Settings Page**: Comprehensive configuration interface
- ✅ **Template System**: Dynamic loading with fallbacks
- ✅ **Enhanced UI**: Better error handling and user experience
- ✅ **Local Development**: Works out of the box

### Free AI Features
- Hugging Face integration (no API key required)
- Fallback gradient generation for reliability
- Smart color schemes based on prompts
- Multiple style options

## 🚨 Known Limitations

- Hugging Face free tier has rate limits
- Fallback generation is basic but reliable
- Requires modern browsers with Canvas support

## 🔮 Future Enhancements

- Batch processing for multiple images
- More AI generation models
- Advanced image editing tools
- Cloud storage integration
- User accounts and sharing

## 📞 Support

For issues or questions:
1. Check the test script: `python test_bg_removal.py`
2. Review error logs in the console
3. Verify all directories exist and are writable
4. Ensure all dependencies are installed

## 📄 License

MIT License

---

**🎯 Ready to create stunning product shots?** Upload an image, let AI remove the background, and compose with beautiful templates - all for free!

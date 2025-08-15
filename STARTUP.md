# ProductShot Studio - Startup Guide

This guide will help you get ProductShot Studio running on your system.

## 🚀 Quick Start (Windows)

### Option 1: Using Batch Files (Recommended)

1. **Start Backend**
   ```cmd
   cd backend
   start.bat
   ```

2. **Start Frontend** (in a new terminal)
   ```cmd
   cd frontend
   start.bat
   ```

3. **Open Browser**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Option 2: Manual Commands

1. **Backend Setup**
   ```cmd
   cd backend
   python -m venv venv
   venv\Scripts\activate.bat
   pip install -r requirements.txt
   python start.py
   ```

2. **Frontend Setup**
   ```cmd
   cd frontend
   npm install
   npm run dev
   ```

## 🐧 Quick Start (Linux/macOS)

### Option 1: Using Python Scripts

1. **Start Backend**
   ```bash
   cd backend
   chmod +x start.py
   python3 start.py
   ```

2. **Start Frontend** (in a new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Option 2: Manual Commands

1. **Backend Setup**
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   python3 start.py
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 🐳 Using Docker

```bash
# Build and start all services
docker compose up --build

# Or start in background
docker compose up -d --build
```

## 📋 Prerequisites

### Backend Requirements
- Python 3.11 or higher
- pip (Python package manager)

### Frontend Requirements
- Node.js 18 or higher
- npm (Node package manager)

### System Requirements
- **Windows**: Windows 10/11
- **Linux**: Ubuntu 20.04+, CentOS 8+, or similar
- **macOS**: macOS 10.15+ (Catalina)
- **Memory**: 4GB RAM minimum, 8GB recommended
- **Storage**: 2GB free space

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `backend` directory:

```env
FRONTEND_ORIGIN=http://localhost:5173
AI_BG_ENABLED=false
REPLICATE_API_TOKEN=
CLIPDROP_API_KEY=
DATABASE_URL=sqlite:///./productshot.db
```

### AI Background Generation (Optional)

To enable AI background generation:

1. **Replicate (SDXL)**
   - Get API key from [replicate.com](https://replicate.com)
   - Set `REPLICATE_API_TOKEN=your_key_here`
   - Set `AI_BG_ENABLED=true`

2. **Clipdrop**
   - Get API key from [clipdrop.co](https://clipdrop.co)
   - Set `CLIPDROP_API_KEY=your_key_here`
   - Set `AI_BG_ENABLED=true`

## 🎯 First Run

1. **Start the application** using one of the methods above
2. **Open your browser** to http://localhost:5173
3. **Upload a product image** using the drag & drop area
4. **Wait for background removal** (AI processing)
5. **Select a background** from the Templates tab
6. **Adjust settings** using the controls panel
7. **Export your image** in PNG or JPG format

## 📁 Project Structure

```
productshot-studio/
├── backend/                 # FastAPI backend
│   ├── services/           # Business logic
│   ├── static/             # File storage
│   ├── templates_seed/     # Starter backgrounds
│   ├── start.py            # Startup script
│   └── requirements.txt    # Python dependencies
├── frontend/               # React frontend
│   ├── src/                # Source code
│   ├── components/         # UI components
│   ├── pages/              # Page components
│   └── package.json        # Node dependencies
├── docker-compose.yml      # Docker configuration
└── README.md               # Project overview
```

## 🚨 Troubleshooting

### Common Issues

1. **Port Already in Use**
   - Backend: Change port in `backend/start.py` (line 67)
   - Frontend: Change port in `frontend/vite.config.ts` (line 12)

2. **Python Dependencies**
   ```bash
   cd backend
   pip install --upgrade pip
   pip install -r requirements.txt --force-reinstall
   ```

3. **Node Dependencies**
   ```bash
   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **Database Issues**
   ```bash
   cd backend
   rm productshot.db
   # Restart the application
   ```

5. **Background Removal Fails**
   - Check if rembg is properly installed
   - Ensure you have sufficient RAM (4GB+)
   - Try with a smaller image first

### Getting Help

- **Check logs** in the terminal where you started the services
- **Verify ports** are not in use by other applications
- **Check file permissions** on the project directory
- **Ensure all dependencies** are properly installed

## 🔄 Development Workflow

1. **Make changes** to your code
2. **Save files** - both frontend and backend support hot reload
3. **Test changes** in the browser
4. **Check console** for any errors
5. **Restart services** if needed (Ctrl+C, then restart)

## 📚 Next Steps

- **Customize backgrounds**: Add your own background images
- **Explore API**: Check out the interactive docs at http://localhost:8000/docs
- **Modify UI**: Customize the frontend components
- **Add features**: Extend the backend services

## 🆘 Support

If you encounter issues:

1. **Check this guide** for common solutions
2. **Review the logs** in your terminal
3. **Verify your setup** matches the prerequisites
4. **Check the README.md** for additional information

---

**Happy creating! 🎨✨**

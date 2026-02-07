# Gen-AI Photo Management System

Complete AI-powered photo management application with React frontend and Flask backend.

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Running Both Servers

**Option 1: Using the startup script (Windows)**
```bash
start-servers.bat
```

**Option 2: Manual startup**

Terminal 1 - Backend:
```bash
cd Backend
python app.py
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

## 📝 Configuration

### Backend Configuration (.env)

Located at: `Backend/.env`

```env
# Flask Configuration
FLASK_ENV=development
SECRET_KEY=dev-secret-key-genai-2026
JWT_SECRET_KEY=jwt-secret-key-genai-2026

# Database (SQLite for development)
DATABASE_URL=sqlite:///genai_photos.db

# AI Service API Keys
GROQ_API_KEY=your-groq-api-key-here
```

**To add your Groq API key:**
1. Get your API key from https://console.groq.com/
2. Open `Backend/.env`
3. Replace `your-groq-api-key-here` with your actual key

### Frontend Configuration

The frontend is already configured to connect to the backend at `http://localhost:5000/api`

## 🌐 Access URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **API Health Check**: http://localhost:5000/api/health

## 📚 Features

- ✅ User Authentication (Register/Login)
- ✅ Photo Upload & Management
- ✅ AI-Powered Search (Groq Integration)
- ✅ Face Recognition
- ✅ Smart Albums
- ✅ Dashboard with Statistics

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Photos
- `GET /api/photos` - Get all photos
- `POST /api/photos/upload` - Upload photos
- `DELETE /api/photos/:id` - Delete photo

### AI Search
- `POST /api/chat/search` - Natural language photo search

### More endpoints available in Backend/README.md

## 📖 Documentation

- **Backend Documentation**: See `Backend/README.md`
- **Frontend Documentation**: See `frontend/README.md`

## 🛠️ Tech Stack

**Frontend:**
- React 18
- React Router
- Axios
- TailwindCSS
- Lucide Icons

**Backend:**
- Flask 3.0
- SQLAlchemy (SQLite)
- Flask-JWT-Extended
- Groq AI SDK
- Pillow (Image Processing)

## 📝 Notes

- The backend uses SQLite for easy development setup
- Groq API provides AI-powered photo search
- Mock implementations are used when API keys are not configured
- For production, consider switching to PostgreSQL

## 🐛 Troubleshooting

**Backend not starting:**
- Check if port 5000 is available
- Verify Python dependencies are installed: `pip install -r requirements.txt`

**Frontend not starting:**
- Check if port 5173 is available
- Verify Node dependencies are installed: `npm install`

**CORS errors:**
- Ensure backend is running on port 5000
- Check CORS configuration in `Backend/app.py`

## 📄 License

MIT License

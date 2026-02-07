# Gen AI Photo Management Backend

A Flask-based REST API for an AI-powered photo management system with features like intelligent search, face recognition, and smart albums.

## Features

- 🔐 **User Authentication** - JWT-based authentication with register/login
- 📸 **Photo Management** - Upload, view, update, and delete photos
- 🤖 **AI-Powered Search** - Natural language photo search
- 👤 **Face Recognition** - Automatic face detection and person identification
- 📁 **Smart Albums** - AI-generated and manual photo albums
- 🗄️ **PostgreSQL Database** - Robust data storage

## Tech Stack

- **Framework**: Flask 3.0
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy
- **Authentication**: JWT (Flask-JWT-Extended)
- **Image Processing**: Pillow
- **CORS**: Flask-CORS

## Prerequisites

- Python 3.8+
- PostgreSQL 12+
- pip (Python package manager)

## Installation

### 1. Clone the repository

```bash
cd c:\Users\ABHIRAM\OneDrive\Desktop\Gen-AI\Backend
```

### 2. Create virtual environment

```bash
python -m venv venv
venv\Scripts\activate  # On Windows
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Set up PostgreSQL database

Create a PostgreSQL database:

```sql
CREATE DATABASE genai_photos;
```

### 5. Configure environment variables

Copy `.env.example` to `.env` and update the values:

```bash
copy .env.example .env
```

Edit `.env` with your configuration:

```env
FLASK_ENV=development
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/genai_photos
FRONTEND_URL=http://localhost:5173
```

### 6. Initialize database

The database tables will be created automatically when you run the app for the first time.

## Running the Application

### Development Mode

```bash
python app.py
```

The API will be available at `http://localhost:5000`

### Production Mode

```bash
set FLASK_ENV=production
python app.py
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)
- `POST /api/auth/logout` - Logout user (requires auth)

### Photos

- `GET /api/photos` - Get all photos (paginated)
- `GET /api/photos/recent` - Get recent photos
- `GET /api/photos/:id` - Get specific photo
- `POST /api/photos/upload` - Upload photos (multipart/form-data)
- `PUT /api/photos/:id` - Update photo metadata
- `DELETE /api/photos/:id` - Delete photo

### AI Search

- `POST /api/chat/search` - Natural language photo search

### Face Recognition

- `GET /api/faces` - Get all identified people
- `PUT /api/faces/:id` - Update person name
- `GET /api/faces/person/:name/photos` - Get photos of a person
- `POST /api/faces/detect` - Trigger face detection

### Albums

- `GET /api/albums` - Get all albums
- `POST /api/albums` - Create album
- `GET /api/albums/:id` - Get album with photos
- `PUT /api/albums/:id` - Update album
- `DELETE /api/albums/:id` - Delete album
- `POST /api/albums/:id/photos` - Add photos to album
- `DELETE /api/albums/:id/photos/:photoId` - Remove photo from album

## Project Structure

```
Backend/
├── app.py                  # Main application entry point
├── config.py               # Configuration settings
├── extensions.py           # Flask extensions initialization
├── requirements.txt        # Python dependencies
├── .env.example           # Environment variables template
├── models/                # Database models
│   ├── user.py
│   ├── photo.py
│   ├── face.py
│   └── album.py
├── routes/                # API route blueprints
│   ├── auth.py
│   ├── photos.py
│   ├── chat.py
│   ├── faces.py
│   └── albums.py
├── services/              # Business logic services
│   ├── ai_service.py
│   ├── face_service.py
│   └── storage_service.py
└── utils/                 # Utility functions
    ├── decorators.py
    └── helpers.py
```

## AI Services

Currently, the AI search and face recognition features use **mock implementations**. To integrate real AI services:

### For AI Search (OpenAI, Google Vision, etc.)

1. Add your API key to `.env`:
   ```
   OPENAI_API_KEY=your-key-here
   ```

2. Update `services/ai_service.py` to use the actual API

### For Face Recognition

1. Install face_recognition library:
   ```bash
   pip install face_recognition
   ```

2. Update `services/face_service.py` to use actual face detection

## Database Migrations

For production, consider using Flask-Migrate for database migrations:

```bash
pip install Flask-Migrate
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

## Testing

Test the API using tools like:
- **Postman** - Import the API endpoints
- **curl** - Command-line testing
- **Frontend** - Connect your React frontend

Example curl request:

```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"password123\",\"name\":\"Test User\"}"
```

## Troubleshooting

### Database Connection Issues

- Verify PostgreSQL is running
- Check DATABASE_URL in `.env`
- Ensure database exists

### CORS Errors

- Verify FRONTEND_URL in `.env` matches your frontend URL
- Check CORS configuration in `app.py`

### Upload Issues

- Ensure `uploads/` folder has write permissions
- Check MAX_CONTENT_LENGTH in `config.py`

## License

MIT License

## Support

For issues or questions, please create an issue in the repository.

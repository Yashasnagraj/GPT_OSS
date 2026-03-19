# 🔌 Backend Integration Guide

## ✅ Integration Complete

The React frontend is now fully integrated with your Python backend using FastAPI REST API.

---

## 📁 New Files Created

### Backend API
```
app/
├── api_server.py           # FastAPI REST API server
└── gradio_app.py          # Existing Gradio app (unchanged)
```

### Frontend Service
```
frontend/src/services/
└── api.js                  # API service layer for all backend calls
```

### Configuration
```
api_requirements.txt        # FastAPI dependencies
start_api.bat              # Launch API server
start_full_stack.bat       # Launch both API + Frontend
```

---

## 🚀 Quick Start

### Option 1: Full Stack (Recommended)
```bash
# Starts both API server (8000) + Frontend (3000)
./start_full_stack.bat
```

### Option 2: Manual Start
```bash
# Terminal 1: Start API Server
./start_api.bat

# Terminal 2: Start Frontend
./start_ui.bat
```

---

## 🌐 API Endpoints

### Base URL
```
http://localhost:8000
```

### Available Endpoints

#### 1. **System Status** (GET)
```
GET /api/status
```

**Response:**
```json
{
  "cpu_usage": 45.0,
  "gpu_usage": 72.0,
  "lora_status": "ready",
  "lora_progress": 0,
  "system_status": "operational"
}
```

#### 2. **Classification** (POST)
```
POST /api/classify
Content-Type: multipart/form-data
Body: file (image file)
```

**Response:**
```json
{
  "predicted_class": "Forest",
  "confidence": 96.26,
  "all_probabilities": [
    { "name": "Forest", "value": 96.26, "color": "#..." },
    { "name": "AnnualCrop", "value": 2.13, "color": "#..." },
    ...
  ]
}
```

#### 3. **Change Detection** (POST)
```
POST /api/detect-changes
Content-Type: multipart/form-data
Body:
  - before (image file)
  - after (image file)
```

**Response:**
```json
{
  "change_percentage": 23.7,
  "change_score": 0.237,
  "similarity": 0.763,
  "change_level": "Moderate",
  "before_caption": "a forest with trees",
  "after_caption": "urban area with buildings",
  "changed_pixels": 125400,
  "total_pixels": 529200
}
```

#### 4. **Q&A** (POST)
```
POST /api/qa
Content-Type: application/json
Body: { "question": "What is NDVI?" }
```

**Response:**
```json
{
  "answer": "NDVI (Normalized Difference Vegetation Index) is...",
  "status": "ready"  // or "not_trained", "error"
}
```

#### 5. **Dataset Images** (GET)
```
GET /api/dataset/images?class_filter=Forest&limit=48&offset=0
```

**Response:**
```json
{
  "images": [
    {
      "id": 0,
      "filename": "Forest_1.jpg",
      "class_name": "Forest",
      "resolution": "10m",
      "bands": "RGB",
      "date": "2024-03-15",
      "location": "48.1234°, 11.5678°"
    },
    ...
  ],
  "total_count": 27000,
  "filtered_count": 2700
}
```

#### 6. **Dataset Classes** (GET)
```
GET /api/dataset/classes
```

**Response:**
```json
{
  "classes": [
    "All", "AnnualCrop", "Forest", "HerbaceousVegetation",
    "Highway", "Industrial", "Pasture", "PermanentCrop",
    "Residential", "River", "SeaLake"
  ]
}
```

---

## 🔄 Frontend → Backend Flow

### 1. Classification Module

**Frontend (`Classification.jsx`):**
```javascript
import api from '../services/api'

const result = await api.classifyImage(imageFile)
// Returns: { predicted_class, confidence, all_probabilities }
```

**API Service (`api.js`):**
```javascript
async classifyImage(imageFile) {
  const formData = new FormData()
  formData.append('file', imageFile)

  const response = await fetch('http://localhost:8000/api/classify', {
    method: 'POST',
    body: formData
  })

  return await response.json()
}
```

**Backend (`api_server.py`):**
```python
@app.post("/api/classify")
async def classify_image(file: UploadFile):
    # Load CLIP + classifier
    # Extract embeddings
    # Get predictions
    return ClassificationResponse(...)
```

### 2. Change Detection Module

**Frontend → API → Backend:**
```javascript
// Frontend
const result = await api.detectChanges(beforeFile, afterFile)

// API Service
async detectChanges(beforeImage, afterImage) {
  const formData = new FormData()
  formData.append('before', beforeImage)
  formData.append('after', afterImage)

  const response = await fetch('/api/detect-changes', {
    method: 'POST',
    body: formData
  })

  return await response.json()
}

// Backend
@app.post("/api/detect-changes")
async def detect_changes(before: UploadFile, after: UploadFile):
    # Load CLIP + BLIP
    # Generate captions
    # Compute similarity
    # Determine change level
    return ChangeDetectionResponse(...)
```

### 3. Q&A Module

**Frontend → API → Backend:**
```javascript
// Frontend
const response = await api.answerQuestion(question)

// API Service
async answerQuestion(question) {
  const response = await fetch('/api/qa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question })
  })

  return await response.json()
}

// Backend
@app.post("/api/qa")
async def answer_question(request: QARequest):
    lora_model, tokenizer = load_lora_model()

    if lora_model is None:
        return QAResponse(status="not_trained", ...)

    # Format prompt
    # Generate with LoRA model
    # Return answer
    return QAResponse(status="ready", answer=...)
```

---

## 🔧 Configuration

### Environment Variables

Create `frontend/.env`:
```bash
VITE_API_URL=http://localhost:8000
```

### Vite Proxy (Already Configured)

`frontend/vite.config.js`:
```javascript
export default defineConfig({
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
  }
})
```

This allows frontend to call `/api/classify` which proxies to `http://localhost:8000/api/classify`.

---

## 🛠️ Dependencies

### Backend (API Server)
```bash
pip install -r api_requirements.txt
```

**Includes:**
- `fastapi` - REST API framework
- `uvicorn` - ASGI server
- `python-multipart` - File upload support
- `pydantic` - Data validation

### Frontend (React)
```bash
cd frontend
npm install
```

**Already includes:**
- `react-router-dom` - Routing
- `framer-motion` - Animations
- All other UI dependencies

---

## 📊 Data Flow Architecture

```
┌─────────────────┐
│  React Frontend │
│  (Port 3000)    │
└────────┬────────┘
         │ HTTP Requests
         ↓
┌─────────────────┐
│  API Service    │
│  (api.js)       │
└────────┬────────┘
         │ REST API Calls
         ↓
┌─────────────────┐
│  FastAPI Server │
│  (Port 8000)    │
└────────┬────────┘
         │ Function Calls
         ↓
┌─────────────────┐
│  ML Models      │
│  - CLIP         │
│  - BLIP         │
│  - Classifier   │
│  - LoRA (Falcon)│
└─────────────────┘
```

---

## 🧪 Testing the Integration

### 1. Start Both Servers
```bash
./start_full_stack.bat
```

### 2. Test Classification
1. Go to http://localhost:3000/classification
2. Upload a satellite image
3. Click "Classify Image"
4. See real predictions from your trained model

### 3. Test Change Detection
1. Go to http://localhost:3000/change-detection
2. Upload before/after images
3. Click "Detect Changes"
4. See BLIP captions + CLIP similarity scores

### 4. Test Q&A
1. Go to http://localhost:3000/qa
2. If LoRA trained: Ask "What is NDVI?"
3. If not trained: See status message to train model
4. Get EO-specific answers

### 5. Test Dataset Explorer
1. Go to http://localhost:3000/explorer
2. Filter by class
3. See real dataset images from your EuroSAT data

---

## 🐛 Troubleshooting

### API Server Won't Start
```bash
# Check port 8000 is free
netstat -ano | findstr :8000

# Install dependencies
pip install -r api_requirements.txt

# Run manually
cd app
python api_server.py
```

### Frontend Can't Connect
1. **Check API is running**: Visit http://localhost:8000/docs
2. **Check CORS**: API allows `localhost:3000` by default
3. **Check proxy**: Vite config proxies `/api` to port 8000

### CORS Errors
Edit `app/api_server.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Add your domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Models Not Loading
1. **Classifier**: Run `02_train_classifier.py` first
2. **LoRA**: Run `04_lora_finetune.py` (optional, for Q&A)
3. **Dataset**: Run `00_download_eurosat.py` (for Explorer)

---

## 📈 Performance Tips

### 1. Model Caching
Models are cached in memory after first load:
```python
models_cache = {}  # Persists across requests
```

### 2. GPU Acceleration
API automatically uses GPU if available:
```python
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
```

### 3. Image Processing
Images are processed efficiently:
- Direct PIL → numpy conversion
- CLIP embeddings cached per request
- Batch processing possible (modify API)

---

## 🚀 Deployment

### Development (Current Setup)
```
Frontend: localhost:3000 (Vite dev server)
Backend:  localhost:8000 (Uvicorn)
```

### Production Deployment

#### Option 1: Docker
```dockerfile
# Backend
FROM python:3.10
COPY app/ /app
RUN pip install -r requirements.txt
CMD ["uvicorn", "api_server:app", "--host", "0.0.0.0", "--port", "8000"]

# Frontend
FROM node:18
COPY frontend/ /app
RUN npm install && npm run build
CMD ["npm", "run", "preview"]
```

#### Option 2: Traditional Hosting

**Backend (FastAPI):**
```bash
# Production server
uvicorn app.api_server:app --host 0.0.0.0 --port 8000 --workers 4
```

**Frontend (React):**
```bash
# Build static files
cd frontend
npm run build

# Serve with Nginx or Apache
# Output: frontend/dist/
```

---

## 📚 API Documentation

### Automatic Docs (Swagger UI)
Visit: http://localhost:8000/docs

### Interactive Testing
1. Go to http://localhost:8000/docs
2. Click "Try it out" on any endpoint
3. Upload files, enter parameters
4. See real responses

### Alternative Docs (ReDoc)
Visit: http://localhost:8000/redoc

---

## ✅ Integration Checklist

- [x] FastAPI server created (`api_server.py`)
- [x] All endpoints implemented
  - [x] `/api/status` - System telemetry
  - [x] `/api/classify` - Image classification
  - [x] `/api/detect-changes` - Change detection
  - [x] `/api/qa` - Q&A with LoRA
  - [x] `/api/dataset/images` - Dataset browser
  - [x] `/api/dataset/classes` - Land cover classes
- [x] API service layer (`api.js`)
- [x] React components updated
  - [x] Classification uses real API
  - [x] Change Detection uses real API
  - [x] Q&A uses real API
  - [x] Explorer uses real API
- [x] CORS configured
- [x] Proxy configured
- [x] Startup scripts created
- [x] Documentation complete

---

## 🎯 Next Steps

1. **Start the Full Stack**:
   ```bash
   ./start_full_stack.bat
   ```

2. **Test All Features**:
   - Classification ✓
   - Change Detection ✓
   - Q&A ✓
   - Dataset Explorer ✓

3. **Optional Enhancements**:
   - Add authentication (JWT tokens)
   - Add rate limiting
   - Add request logging
   - Add response caching
   - Add WebSocket for real-time updates

---

**Integration Status**: ✅ **COMPLETE & READY**

🚀 Run `./start_full_stack.bat` to launch the integrated platform!

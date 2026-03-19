# ⚡ Quick Reference Card

## 🚀 Launch Commands

### Full Stack (Recommended)
```bash
./start_full_stack.bat
```

### Individual Services
```bash
./start_api.bat      # Backend only (port 8000)
./start_ui.bat       # Frontend only (port 3000)
```

---

## 🌐 URLs

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend** | http://localhost:3000 | Main UI |
| **API Docs** | http://localhost:8000/docs | Swagger UI |
| **API Base** | http://localhost:8000 | REST API |
| **Gradio** | http://localhost:7860 | Legacy UI |

---

## 📊 API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/status` | GET | System status |
| `/api/classify` | POST | Classify image |
| `/api/detect-changes` | POST | Change detection |
| `/api/qa` | POST | Answer EO questions |
| `/api/dataset/images` | GET | Browse dataset |
| `/api/dataset/classes` | GET | Get land cover classes |

---

## 🎨 Frontend Routes

| Route | Module | Description |
|-------|--------|-------------|
| `/` | Dashboard | Mission control overview |
| `/classification` | Classification | Upload & classify images |
| `/change-detection` | Change Detection | Before/after analysis |
| `/qa` | Q&A | Chat with Falcon-7B LoRA |
| `/explorer` | Explorer | Browse 27K+ images |

---

## 🛠️ Quick Setup

### First Time Setup
```bash
# 1. Backend dependencies
pip install -r requirements.txt
pip install -r api_requirements.txt

# 2. Frontend dependencies
cd frontend && npm install && cd ..

# 3. Download dataset
python notebooks/00_download_eurosat.py

# 4. Train classifier (required)
python notebooks/01_extract_embeddings.py
python notebooks/02_train_classifier.py

# 5. Train LoRA (optional, for Q&A)
python notebooks/04_lora_finetune.py
```

### Daily Use
```bash
# Just run this
./start_full_stack.bat
```

---

## 🔧 Troubleshooting

### API won't start
```bash
pip install -r api_requirements.txt
cd app && python api_server.py
```

### Frontend won't start
```bash
cd frontend && npm install && npm run dev
```

### Models missing
```bash
# Classifier
python notebooks/02_train_classifier.py

# LoRA (optional)
python notebooks/04_lora_finetune.py
```

### Can't connect
- Check API: http://localhost:8000/docs
- Check frontend console for errors
- Verify ports 3000 and 8000 are free

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `app/api_server.py` | FastAPI backend |
| `frontend/src/services/api.js` | API service layer |
| `frontend/src/pages/` | UI pages |
| `start_full_stack.bat` | Launch script |

---

## 🎯 Feature Status

| Feature | Status | Location |
|---------|--------|----------|
| Classification | ✅ Working | `/classification` |
| Change Detection | ✅ Working | `/change-detection` |
| Q&A | ⚠️ Needs LoRA | `/qa` |
| Dataset Explorer | ✅ Working | `/explorer` |
| Futuristic UI | ✅ Complete | All pages |

---

## 💡 Quick Tips

1. **Always start with**: `./start_full_stack.bat`
2. **Train classifier first** before using classification
3. **LoRA is optional** - Q&A works without it (shows message)
4. **Check API docs** at http://localhost:8000/docs
5. **Use dark room** for best glow effects (presentations)

---

## 📞 Help

| Issue | Solution |
|-------|----------|
| Port conflict | Change ports in `vite.config.js` & `api_server.py` |
| CORS error | Add domain to `api_server.py` CORS settings |
| Model not found | Run training scripts in `notebooks/` |
| Slow performance | Use GPU, check CUDA availability |

---

## 🏆 Success Checks

✅ API docs open at port 8000
✅ Frontend loads at port 3000
✅ Classification returns predictions
✅ Change detection shows results
✅ Dataset explorer shows images
✅ UI looks futuristic (ISRO theme)

---

**Quick Start**: `./start_full_stack.bat` → http://localhost:3000

🚀 You're ready to go!

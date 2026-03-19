# EO Vision-Language System

An end-to-end Earth Observation (EO) Vision-Language AI platform that combines satellite imagery analysis with deep learning. Features CLIP/BLIP-powered embeddings, EuroSAT land-cover classification achieving **96.26% accuracy**, multi-temporal change detection, and a LoRA fine-tuned LLM for domain-specific Q&A — all served through a modern React dashboard and FastAPI backend.

> Built as part of an ISRO Open Source Software initiative.

---

## Key Features

| Feature | Description |
|---|---|
| **Land Cover Classification** | CLIP ViT-B/32 embeddings → MLP classifier across 10 Sentinel-2 land-cover classes |
| **Change Detection** | Before/after satellite image comparison using CLIP + BLIP semantic similarity |
| **EO Q&A** | LoRA fine-tuned TinyLlama-1.1B (4-bit quantized) for Earth Observation domain questions |
| **Dataset Explorer** | Browse and filter 27,000 EuroSAT Sentinel-2 RGB images |
| **REST API** | FastAPI backend with 8 endpoints for programmatic access |
| **React Dashboard** | Space-themed UI with real-time telemetry, interactive charts, and animations |

---

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    React Dashboard (Vite)                 │
│  ┌────────────┬──────────┬─────────┬──────────┬────────┐ │
│  │ Dashboard  │ Classify │ Change  │   Q&A    │Explorer│ │
│  └────────────┴──────────┴─────────┴──────────┴────────┘ │
│                         ↕ REST API                        │
├──────────────────────────────────────────────────────────┤
│                  FastAPI / Gradio Backend                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐  │
│  │ CLIP     │ │ BLIP     │ │ MLP      │ │ TinyLlama  │  │
│  │ ViT-B/32 │ │ Captioner│ │ Classif. │ │ + LoRA     │  │
│  └──────────┘ └──────────┘ └──────────┘ └────────────┘  │
├──────────────────────────────────────────────────────────┤
│           EuroSAT (27k images) · Sentinel-2 Pairs        │
└──────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
eo-vision-llm/
├── app/
│   ├── gradio_app.py             # Gradio UI (multi-tab interface)
│   └── api_server.py             # FastAPI REST API server
├── frontend/
│   └── src/
│       ├── pages/                # Dashboard, Classification, ChangeDetection, QA, Explorer
│       ├── components/           # Sidebar, TelemetryBar, Starfield
│       └── services/api.js       # API client
├── notebooks/
│   ├── 00_download_eurosat.py    # Download & split 27k images
│   ├── 01_extract_embeddings.py  # CLIP ViT-B/32 embedding extraction
│   ├── 02_train_classifier.py    # Train MLP on CLIP embeddings
│   ├── 03_change_detection.py    # Temporal change detection
│   └── 04_lora_finetune.py       # LoRA fine-tune TinyLlama on EO Q&A
├── models/
│   ├── eo_classifier/            # Classifier metadata & config
│   └── lora_eo/                  # LoRA training data
├── data/
│   ├── eurosat/                  # EuroSAT dataset (auto-downloaded)
│   └── sentinel2_pairs/         # Before/after change detection pairs
├── demo/                         # Demo cases (urban, deforestation, flood)
├── requirements.txt              # Python dependencies
├── api_requirements.txt          # API-specific dependencies
└── colab_train_tinyllama.ipynb   # Google Colab training notebook
```

---

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- CUDA-capable GPU (recommended)

### 1. Clone & Install

```bash
git clone https://github.com/Yashasnagraj/GPT_OSS.git
cd GPT_OSS

# Python dependencies
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Run the Data Pipeline

```bash
python notebooks/00_download_eurosat.py        # Download EuroSAT (27k images)
python notebooks/01_extract_embeddings.py      # Extract CLIP embeddings
python notebooks/02_train_classifier.py        # Train classifier (→ 96.26% acc)
```

### 3. Launch the Application

**Option A: Gradio UI**
```bash
python app/gradio_app.py
# Open http://localhost:7860
```

**Option B: Full Stack (FastAPI + React)**
```bash
# Terminal 1 — Backend
python app/api_server.py
# Terminal 2 — Frontend
cd frontend && npm run dev
# Open http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/status` | System telemetry & health |
| `POST` | `/api/classify` | Classify satellite image (10 land-cover classes) |
| `POST` | `/api/detect-changes` | Compare before/after images for changes |
| `POST` | `/api/qa` | Ask Earth Observation domain questions |
| `GET` | `/api/dataset/images` | Browse EuroSAT dataset |
| `GET` | `/api/dataset/classes` | List available land-cover classes |

---

## Models & Performance

| Model | Task | Metric |
|-------|------|--------|
| CLIP ViT-B/32 + MLP | Land Cover Classification | **96.26% test accuracy** (97.19% val) |
| CLIP + BLIP | Change Detection | Semantic similarity scoring |
| TinyLlama-1.1B + LoRA | EO Q&A | 4-bit quantized, rank-8 adapter |

### Land Cover Classes
`AnnualCrop` · `Forest` · `HerbaceousVegetation` · `Highway` · `Industrial` · `Pasture` · `PermanentCrop` · `Residential` · `River` · `SeaLake`

---

## Tech Stack

**Backend:** Python · PyTorch · FastAPI · Gradio · Transformers · PEFT
**Frontend:** React 18 · Vite · TailwindCSS · Framer Motion · Recharts
**ML Models:** CLIP (OpenAI) · BLIP (Salesforce) · TinyLlama (4-bit) · LoRA
**Data:** EuroSAT (Sentinel-2) · 27,000 images · 10 classes

---

## Datasets

- **EuroSAT**: 27,000 Sentinel-2 multispectral images, 10 land-cover classes ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/))
- **Sentinel-2 Pairs**: 50 curated before/after image pairs for change detection ([Copernicus Open Access](https://open.copernicus.eu/))

---

## Documentation

- [Complete Setup Guide](COMPLETE_SETUP_GUIDE.md)
- [Deployment Guide](DEPLOYMENT_GUIDE.md)
- [Frontend Integration Guide](INTEGRATION_GUIDE.md)
- [LoRA Training Guide](LORA_TRAINING_GUIDE.md)
- [ISRO Requirements Comparison](ISRO_REQUIREMENTS_COMPARISON.md)

---

## License

Research & Educational Use Only

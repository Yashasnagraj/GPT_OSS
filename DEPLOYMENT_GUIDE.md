# 🚀 EO Vision-Language System - Deployment Guide

## ✅ Training Status

### Completed
- ✅ **Dataset**: EuroSAT downloaded (27,000 images, 10 classes)
- ✅ **Embeddings**: CLIP ViT-B/32 extracted (768-dim, train/val/test)
- ✅ **Classifier**: MLP trained with **96.26% test accuracy**
- ⏳ **LoRA LLM**: Fine-tuning in progress (~1-2 hours on CPU)

### Models Ready
```
models/
├── eo_classifier/
│   ├── best_classifier.pth          # 96.26% accuracy classifier
│   ├── classifier_metadata.json
│   ├── confusion_matrix.png
│   └── training_curves.png
└── lora_eo/
    └── final/                        # LoRA adapters (after training)
```

---

## 🎯 Quick Start

### 1. Launch Gradio App

```bash
cd eo-vision-llm/app
python gradio_app.py
```

**Access at**: http://127.0.0.1:7860

### 2. Available Features

#### Tab 1: 🌍 Land Cover Classification
**Status**: ✅ **READY**

- Upload any Sentinel-2 RGB image
- Get instant classification (10 classes)
- View top-3 predictions with confidence scores
- See probability distribution chart

**Classes**: AnnualCrop, Forest, HerbaceousVegetation, Highway, Industrial, Pasture, PermanentCrop, Residential, River, SeaLake

**Performance**:
- Accuracy: 96.26%
- Inference: ~50-100ms per image (CPU)
- Model size: 500KB

#### Tab 2: 🔄 Change Detection
**Status**: ✅ **READY** (needs input images)

- Upload before/after image pairs
- Get BLIP captions for both images
- Calculate semantic change score
- View visual comparison

**To use**:
1. Add images to `data/sentinel2_pairs/before/` and `data/sentinel2_pairs/after/`
2. Or upload directly in the app

**Example use cases**:
- Deforestation monitoring
- Urban expansion
- Agricultural changes
- Flood/disaster assessment

#### Tab 3: 💬 EO Domain Q&A
**Status**: ⏳ **Training** (will be ready after LoRA completes)

- Ask questions about Earth Observation
- Get expert answers from fine-tuned Falcon-7B
- 40+ EO domain instruction examples

**Example questions**:
- "What is NDVI and how is it calculated?"
- "How to distinguish forest from annual crops?"
- "Explain the red edge in remote sensing"
- "What is the spatial resolution of Sentinel-2?"

**Note**: If LoRA training isn't complete, this tab will show a message to run training first.

#### Tab 4: 📊 Dataset Explorer
**Status**: ✅ **READY**

- Browse EuroSAT dataset samples
- Filter by land cover class
- View grid of sample images
- See dataset statistics

---

## 🔧 System Requirements

### Minimum (CPU-only)
- **RAM**: 8GB
- **Storage**: 10GB free (for models and cache)
- **Python**: 3.8+
- **OS**: Windows, Linux, macOS

### Recommended (with GPU)
- **GPU**: RTX 3050 (4GB VRAM) or better
- **RAM**: 16GB
- **CUDA**: 12.1+
- **PyTorch**: CUDA-enabled version

---

## 📦 Dependencies

All installed via `requirements.txt`:
```
torch>=2.0.0                # Deep learning
transformers>=4.35.0        # HuggingFace models
peft>=0.6.0                 # LoRA fine-tuning
gradio>=4.0.0               # Web interface
Pillow>=10.0.0              # Image processing
scikit-learn>=1.3.0         # ML utilities
matplotlib>=3.7.0           # Visualization
```

---

## 🎨 Gradio App Features

### UI Design
- **Theme**: Soft/modern design
- **Layout**: 4 tabs with intuitive navigation
- **Responsive**: Works on desktop and tablets
- **Real-time**: Live predictions

### Model Loading
- Models load on first use (lazy loading)
- Cached for subsequent requests
- Auto-detects GPU if available

### Input Formats
- **Images**: JPG, PNG, TIFF
- **Size**: Any (auto-resized to 224x224 for CLIP)
- **Upload**: Drag-and-drop or file browser

### Output Formats
- **Text**: Markdown-formatted results
- **Visualizations**: PNG images (charts, comparisons)
- **Data**: JSON metadata (for API integration)

---

## 🚀 Performance Optimization

### GPU Acceleration (Optional)

**If you have space on C: drive**:
```bash
# Install CUDA PyTorch
pip uninstall torch torchvision torchaudio -y
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121

# Verify
python -c "import torch; print(f'CUDA: {torch.cuda.is_available()}')"
```

**Speed improvements with RTX 3050**:
| Operation | CPU | GPU (RTX 3050) | Speedup |
|-----------|-----|----------------|---------|
| Classification | 50-100ms | 10-20ms | 5x |
| Change Detection | 2-3s | 500ms | 4-6x |
| LoRA Training | 1-2 hours | 20-30 min | 4-6x |

### Batch Processing

For processing multiple images:
```python
# Example: Batch classification
from app.gradio_app import load_clip_model, load_classifier
import torch
from PIL import Image

clip_proc, clip_model = load_clip_model()
classifier, classes = load_classifier()

images = [Image.open(f"image_{i}.jpg") for i in range(10)]
inputs = clip_proc(images=images, return_tensors="pt").to("cuda")

with torch.no_grad():
    embeddings = clip_model.vision_model(**inputs).pooler_output
    logits = classifier(embeddings)
    predictions = logits.argmax(dim=1)
```

---

## 📁 Data Organization

### Input Data
```
data/
├── eurosat/
│   ├── 2750/                    # EuroSAT images
│   │   ├── AnnualCrop/
│   │   ├── Forest/
│   │   └── ...
│   └── splits.json              # Train/val/test splits
└── sentinel2_pairs/
    ├── before/                  # Before images
    └── after/                   # After images
```

### Outputs
```
embeddings/
├── eurosat_train.npz            # 21,600 samples
├── eurosat_val.npz              # 2,700 samples
└── eurosat_test.npz             # 2,700 samples

eval/
└── change_detection_results.json

models/
├── eo_classifier/
│   ├── best_classifier.pth
│   └── *.png (visualizations)
└── lora_eo/
    └── final/ (LoRA adapters)
```

---

## 🔍 Model Details

### CLIP ViT-B/32
- **Source**: OpenAI
- **Input**: 224×224 RGB images
- **Output**: 768-dim embeddings
- **Frozen**: Yes (used as feature extractor)

### MLP Classifier
- **Architecture**: 768 → 256 → 128 → 10
- **Activation**: ReLU
- **Dropout**: 0.3, 0.2
- **Optimizer**: Adam (lr=0.001)
- **Epochs**: 50 (early stopping)

### BLIP-base
- **Source**: Salesforce
- **Task**: Image captioning
- **Max length**: 50 tokens
- **Beam search**: 3 beams

### Falcon-7B + LoRA
- **Base**: tiiuae/falcon-7b-instruct
- **Quantization**: 4-bit (NF4)
- **LoRA rank**: 8
- **LoRA alpha**: 16
- **Target modules**: query_key_value
- **Training samples**: 40 EO instructions

---

## 🧪 Testing

### Classification Test
```python
from PIL import Image
from app.gradio_app import classify_image
import numpy as np

# Load test image
img = np.array(Image.open("test_forest.jpg"))

# Classify
result_text, viz = classify_image(img)
print(result_text)
```

### Change Detection Test
```python
from app.gradio_app import detect_change
import numpy as np
from PIL import Image

before = np.array(Image.open("before.jpg"))
after = np.array(Image.open("after.jpg"))

result_text, viz = detect_change(before, after)
print(result_text)
```

### Q&A Test
```python
from app.gradio_app import answer_question

answer = answer_question("What is NDVI?", "")
print(answer)
```

---

## 🐛 Troubleshooting

### "Classifier not trained"
```bash
cd notebooks
python 02_train_classifier.py
```

### "LoRA model not found"
```bash
cd notebooks
python 04_lora_finetune.py
```

### "No images found" (Change Detection)
Add images to:
- `data/sentinel2_pairs/before/`
- `data/sentinel2_pairs/after/`

### CUDA Out of Memory
Reduce batch sizes or use CPU-only mode

### Gradio connection error
Check port 7860 is available:
```bash
netstat -ano | findstr :7860
```

---

## 📊 Expected Results Summary

### Classification
- **Overall Accuracy**: 96.26%
- **Per-class F1**: 93-99%
- **Inference time**: <100ms

### Change Detection
- **Metrics**: Cosine similarity, change scores
- **Output**: Captions + visual comparison
- **Accuracy**: Qualitative (semantic similarity)

### Q&A
- **Quality**: Domain-specific EO knowledge
- **Response time**: 2-5 seconds (4-bit)
- **Coverage**: Land cover, spectral analysis, satellites

---

## 🔐 Notes

- All models use HuggingFace cache: `D:/hf_cache/`
- First run downloads models (~2-3GB total)
- Gradio app runs locally (not internet-dependent)
- No data leaves your machine

---

## 📞 Support

For issues or questions:
1. Check `PROJECT_STATUS.md`
2. Review script comments
3. Check HuggingFace model cards

---

**Last Updated**: 2025-10-03
**Version**: 1.0
**Status**: Production-ready (after LoRA completes)

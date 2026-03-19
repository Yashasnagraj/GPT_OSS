# GPU Setup Guide for RTX 3050

## Current Status
- ❌ PyTorch installed: CPU-only version
- ✅ GPU: RTX 3050 (4GB VRAM)
- ❌ CUDA: Not detected by PyTorch

## Install CUDA-enabled PyTorch

### Option 1: Reinstall PyTorch with CUDA 12.1 (Recommended)
```bash
# Uninstall current PyTorch
pip uninstall torch torchvision torchaudio -y

# Install CUDA-enabled PyTorch
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
```

### Option 2: CUDA 11.8 (if CUDA 12.1 doesn't work)
```bash
pip uninstall torch torchvision torchaudio -y
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

## Verify Installation
```bash
python -c "import torch; print(f'CUDA: {torch.cuda.is_available()}'); print(f'GPU: {torch.cuda.get_device_name(0) if torch.cuda.is_available() else \"Not detected\"}')"
```

**Expected Output:**
```
CUDA: True
GPU: NVIDIA GeForce RTX 3050
```

## Performance Boost with RTX 3050

### Embedding Extraction (01_extract_embeddings.py)
- **CPU**: ~20-30 minutes
- **GPU**: ~2-3 minutes ⚡ (~10x faster)

### Classifier Training (02_train_classifier.py)
- **CPU**: ~5-10 minutes
- **GPU**: ~30-60 seconds ⚡

### LoRA Fine-tuning (04_lora_finetune.py)
- **CPU**: 1-2 hours
- **GPU (4GB)**: ~20-30 minutes ⚡
- Note: 4-bit quantization makes it fit in 4GB VRAM

## Scripts Already GPU-Ready

All scripts automatically detect and use GPU:
```python
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
model.to(DEVICE)
```

✅ No code changes needed - just install CUDA PyTorch!

## Batch Size Optimization for 4GB VRAM

Current settings work well for RTX 3050:

| Script | Batch Size | VRAM Usage |
|--------|-----------|------------|
| 01_extract_embeddings.py | 64 | ~2.5GB |
| 02_train_classifier.py | 256 | ~1GB |
| 04_lora_finetune.py | 4 (4-bit) | ~3.5GB |

If you get OOM errors:
```python
# In 01_extract_embeddings.py line 30
BATCH_SIZE = 32  # Reduce from 64

# In 04_lora_finetune.py line 33
BATCH_SIZE = 2   # Reduce from 4
```

## Quick Start After GPU Setup

```bash
# 1. Verify GPU works
python -c "import torch; print(torch.cuda.is_available())"

# 2. Run embeddings extraction (2-3 min on GPU!)
cd eo-vision-llm/notebooks
python 01_extract_embeddings.py

# 3. Train classifier (< 1 min on GPU)
python 02_train_classifier.py

# 4. (Optional) Fine-tune LLM (~30 min on GPU)
python 04_lora_finetune.py

# 5. Launch Gradio app
cd ../app
python gradio_app.py
```

## Troubleshooting

### "CUDA out of memory"
- Reduce batch sizes (see table above)
- Close other GPU applications
- Restart Python kernel

### "CUDA driver version insufficient"
- Update NVIDIA drivers: https://www.nvidia.com/download/index.aspx
- Minimum: 525.60.13 for CUDA 12.1

### Still showing CPU
- Check NVIDIA driver: `nvidia-smi`
- Reinstall PyTorch with correct CUDA version
- Ensure no `CUDA_VISIBLE_DEVICES=-1` in environment

---

**Next Step**: Run the reinstall command above, then verify with the test command!

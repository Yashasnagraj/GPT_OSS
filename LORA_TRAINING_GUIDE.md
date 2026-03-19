# LoRA Training Guide - Disk Space Workaround

## Current Issue
- **Problem**: C: drive is full - can't install PEFT library
- **Impact**: Can't run LoRA fine-tuning for Q&A feature
- **Status**: Classification (96.26%) works perfectly, Q&A blocked

---

## Solution 1: Free Up C: Drive Space (Recommended)

### Step 1: Check Disk Usage
```bash
# Windows: Open Settings → Storage → See what's using space
# Or use this command:
dir C:\ /s
```

### Step 2: Clean Up
Free at least **5GB** on C: drive:

**Quick wins:**
1. **Windows Disk Cleanup**
   - Search "Disk Cleanup" → Select C: → Check all boxes
   - Clean system files

2. **Temp Files**
   ```bash
   del /s /q C:\Windows\Temp\*
   del /s /q %TEMP%\*
   ```

3. **Downloads Folder**
   - Move large files to D: drive
   - Delete unnecessary downloads

4. **Uninstall Unused Apps**
   - Settings → Apps → Uninstall large unused programs

5. **Move User Folders to D:**
   - Right-click Documents/Downloads → Properties → Location → Move to D:\

### Step 3: Install PEFT
```bash
pip install peft bitsandbytes
```

### Step 4: Run LoRA Training
```bash
cd D:\ISRO_OSS\eo-vision-llm\notebooks
python 04_lora_finetune.py
```

**Training time**: 1-2 hours on CPU, 20-30 min on GPU

---

## Solution 2: Manual PEFT Installation from D: Drive

If you can't free up C: drive, download and extract manually:

### Step 1: Download PEFT Wheel
From another machine or using browser:
1. Go to: https://pypi.org/project/peft/#files
2. Download: `peft-0.17.1-py3-none-any.whl` to D:\downloads\

### Step 2: Extract to D: Drive
```bash
# Create directory
mkdir D:\python_packages

# Extract wheel (it's just a zip file)
cd D:\downloads
powershell Expand-Archive peft-0.17.1-py3-none-any.whl D:\python_packages\peft
```

### Step 3: Modify Training Script
Edit `04_lora_finetune.py` line 1:
```python
import sys
sys.path.insert(0, 'D:/python_packages')

# Rest of the script...
```

### Step 4: Install Dependencies Manually
Download these wheels to D: and extract:
- `accelerate`
- `bitsandbytes` (Windows version)

---

## Solution 3: Use Pre-trained LoRA (Skip Training)

### Option A: Download Pre-trained Adapter
If someone shares a trained LoRA adapter:
1. Copy to `D:\ISRO_OSS\eo-vision-llm\models\lora_eo\final\`
2. Gradio app will auto-detect it

### Option B: Use Without Q&A
The app works great with 3/4 features:
- ✅ Classification (96.26% accuracy)
- ✅ Change detection
- ✅ Dataset explorer
- ❌ Q&A (optional enhancement)

---

## Solution 4: Use Google Colab (Cloud Training)

Train on Google Colab with free GPU:

### Step 1: Upload Script to Colab
```python
# In Colab notebook
!pip install transformers peft bitsandbytes datasets

# Upload 04_lora_finetune.py
# Run training
!python 04_lora_finetune.py
```

### Step 2: Download LoRA Adapters
After training (~20 min on Colab GPU):
1. Download `models/lora_eo/final/` folder
2. Copy to local D: drive

### Step 3: Use in Local Gradio App
Models will work immediately!

---

## Alternative: Simplified Q&A Without LoRA

Create a simple Q&A using RAG (no training needed):

### Step 1: Create Knowledge Base
```python
# Simple EO knowledge base
eo_knowledge = {
    "What is NDVI?": "NDVI (Normalized Difference Vegetation Index) is calculated as (NIR - Red)/(NIR + Red). Ranges from -1 to +1, where higher values indicate healthier vegetation.",

    "What is Sentinel-2 resolution?": "Sentinel-2 has 10m resolution for RGB and NIR bands, 20m for red edge and SWIR, and 60m for atmospheric bands.",

    # Add more Q&A pairs
}
```

### Step 2: Simple Retrieval
```python
def answer_question_simple(question):
    # Find best match
    from difflib import get_close_matches
    matches = get_close_matches(question, eo_knowledge.keys(), n=1, cutoff=0.6)
    if matches:
        return eo_knowledge[matches[0]]
    return "I don't have information about that. Please ask about Sentinel-2, NDVI, land cover, or spectral indices."
```

This works without any training or extra packages!

---

## Disk Space Requirements

### Current Installation
| Item | Size | Location |
|------|------|----------|
| PyTorch (CPU) | ~800MB | C:\Python310 |
| Transformers | ~200MB | C:\Python310 |
| Cached models | ~2GB | D:\hf_cache ✅ |
| EuroSAT data | ~1.5GB | D:\ISRO_OSS ✅ |
| Embeddings | ~500MB | D:\ISRO_OSS ✅ |

### For LoRA Training
| Item | Size | Location |
|------|------|----------|
| PEFT | ~50MB | C:\Python310 ⚠️ |
| Bitsandbytes | ~10MB | C:\Python310 ⚠️ |
| Temp during install | ~500MB | C:\Users\...\AppData\Local\Temp ⚠️ |
| Falcon-7B (4-bit) | ~4GB | D:\hf_cache ✅ |
| LoRA adapters | ~50MB | D:\ISRO_OSS ✅ |

**Total needed on C:**: ~560MB (just for installation)
**Total needed on D:**: ~8GB (for models and training)

---

## Quick Diagnosis

Run this to check available space:
```bash
# Check free space
wmic logicaldisk get name,freespace,size

# Check C: drive usage
dir C:\ /s | findstr "bytes"
```

If C: has less than 1GB free → Use Solution 1 (clean up)
If C: won't free up → Use Solution 2 (manual install) or 3 (pre-trained)

---

## Current Workaround: Use Without LoRA

The system is **96.26% accurate** and fully functional for:
1. Land cover classification
2. Change detection
3. Dataset exploration

The Q&A feature is optional. You can:
- Add it later when C: drive has space
- Use Google Colab to train
- Use simple RAG-based Q&A (no training)
- Ship without Q&A (3/4 features is still excellent!)

---

## Recommended Action

**For now**: Ship the app as-is with 3/4 features working

**Later**: Free up 5GB on C: → Install PEFT → Train LoRA → Enable Q&A

The classifier (main feature) works perfectly at 96.26% accuracy! 🎉

---

**Last Updated**: 2025-10-03
**Status**: Blocked by C: drive space, workarounds documented

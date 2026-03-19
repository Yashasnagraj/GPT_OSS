"""
Download and prepare EuroSAT RGB dataset
Dataset: 27,000 Sentinel-2 images, 10 land-cover classes
Source: https://github.com/phelber/EuroSAT
"""

import os
import zipfile
import urllib.request
from pathlib import Path
from tqdm import tqdm
import shutil

# Dataset URL
EUROSAT_URL = "https://huggingface.co/datasets/torchgeo/eurosat/resolve/main/EuroSAT.zip"
DATA_DIR = Path("../data/eurosat")
RAW_DIR = Path("../data/raw")

# Create directories
DATA_DIR.mkdir(parents=True, exist_ok=True)
RAW_DIR.mkdir(parents=True, exist_ok=True)

class DownloadProgressBar(tqdm):
    def update_to(self, b=1, bsize=1, tsize=None):
        if tsize is not None:
            self.total = tsize
        self.update(b * bsize - self.n)

def download_url(url, output_path):
    with DownloadProgressBar(unit='B', unit_scale=True,
                             miniters=1, desc=url.split('/')[-1]) as t:
        urllib.request.urlretrieve(url, filename=output_path, reporthook=t.update_to)

def main():
    zip_path = RAW_DIR / "EuroSAT.zip"

    # Download if not exists
    if not zip_path.exists():
        print(f"Downloading EuroSAT dataset from {EUROSAT_URL}")
        print("This may take 5-10 minutes (~100 MB)")
        download_url(EUROSAT_URL, zip_path)
        print(f"[OK] Downloaded to {zip_path}")
    else:
        print(f"EuroSAT zip already exists at {zip_path}")

    # Extract
    if not (DATA_DIR / "2750").exists():
        print(f"Extracting to {DATA_DIR}")
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(DATA_DIR)
        print("[OK] Extracted successfully")
    else:
        print(f"EuroSAT already extracted at {DATA_DIR}")

    # Find the actual extracted directory (may be "2750" or "EuroSAT_RGB")
    extract_dir = None
    for candidate in [DATA_DIR / "2750", DATA_DIR / "EuroSAT_RGB", DATA_DIR / "EuroSAT"]:
        if candidate.exists() and candidate.is_dir():
            extract_dir = candidate
            break

    if extract_dir is None:
        raise FileNotFoundError("Could not find extracted EuroSAT directory")

    print(f"Using directory: {extract_dir}")

    # Count images per class
    classes = sorted([d.name for d in extract_dir.iterdir() if d.is_dir()])
    print(f"\n[STATS] EuroSAT Dataset Statistics:")
    print(f"Number of classes: {len(classes)}")
    total_images = 0
    for cls in classes:
        cls_dir = extract_dir / cls
        num_images = len(list(cls_dir.glob("*.jpg")))
        total_images += num_images
        print(f"  {cls:20s}: {num_images:5d} images")
    print(f"  {'TOTAL':20s}: {total_images:5d} images")

    # Create train/val/test splits (80/10/10)
    from sklearn.model_selection import train_test_split
    import json

    splits = {"train": [], "val": [], "test": []}

    for cls_idx, cls in enumerate(classes):
        cls_dir = extract_dir / cls
        images = [str(p.relative_to(extract_dir)) for p in cls_dir.glob("*.jpg")]

        # First split: 80% train, 20% temp
        train_imgs, temp_imgs = train_test_split(
            images, test_size=0.2, random_state=42, shuffle=True
        )

        # Second split: 50% val, 50% test (from temp = 10% each)
        val_imgs, test_imgs = train_test_split(
            temp_imgs, test_size=0.5, random_state=42, shuffle=True
        )

        splits["train"].extend([(img, cls, cls_idx) for img in train_imgs])
        splits["val"].extend([(img, cls, cls_idx) for img in val_imgs])
        splits["test"].extend([(img, cls, cls_idx) for img in test_imgs])

    # Save splits
    split_file = DATA_DIR / "splits.json"
    split_data = {
        "classes": classes,
        "train": splits["train"],
        "val": splits["val"],
        "test": splits["test"]
    }
    with open(split_file, 'w') as f:
        json.dump(split_data, f, indent=2)

    print(f"\n[OK] Created splits:")
    print(f"  Train: {len(splits['train'])} images")
    print(f"  Val:   {len(splits['val'])} images")
    print(f"  Test:  {len(splits['test'])} images")
    print(f"  Saved to {split_file}")

if __name__ == "__main__":
    main()

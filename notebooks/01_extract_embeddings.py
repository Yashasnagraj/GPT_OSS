"""
Extract CLIP embeddings for EuroSAT dataset
Uses CLIP ViT-B/32 pretrained vision encoder
"""

import os
os.environ['HF_HUB_DISABLE_SYMLINKS_WARNING'] = '1'
# Move HuggingFace cache to D: drive (C: drive is full)
os.environ['HF_HOME'] = 'D:/hf_cache'
os.environ['TRANSFORMERS_CACHE'] = 'D:/hf_cache/transformers'
os.environ['HF_DATASETS_CACHE'] = 'D:/hf_cache/datasets'

import torch
from torch.utils.data import Dataset, DataLoader
from transformers import CLIPProcessor, CLIPModel
from PIL import Image
from pathlib import Path
import json
from tqdm import tqdm
import numpy as np

# Paths
DATA_DIR = Path("../data/eurosat")
SPLITS_FILE = DATA_DIR / "splits.json"
EMBEDDINGS_DIR = Path("../embeddings")
EMBEDDINGS_DIR.mkdir(parents=True, exist_ok=True)

# Model config
MODEL_NAME = "openai/clip-vit-base-patch32"
BATCH_SIZE = 64
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

print(f"Device: {DEVICE}")

class EuroSATDataset(Dataset):
    def __init__(self, image_paths, labels, class_names, root_dir, processor):
        self.image_paths = image_paths
        self.labels = labels
        self.class_names = class_names
        self.root_dir = root_dir
        self.processor = processor

    def __len__(self):
        return len(self.image_paths)

    def __getitem__(self, idx):
        img_path = self.root_dir / self.image_paths[idx]
        try:
            image = Image.open(img_path).convert("RGB")
            # Process image for CLIP
            inputs = self.processor(images=image, return_tensors="pt")
            pixel_values = inputs["pixel_values"].squeeze(0)
            return pixel_values, self.labels[idx], str(img_path)
        except Exception as e:
            print(f"Error loading {img_path}: {e}")
            # Return a dummy black image
            image = Image.new("RGB", (224, 224), color="black")
            inputs = self.processor(images=image, return_tensors="pt")
            pixel_values = inputs["pixel_values"].squeeze(0)
            return pixel_values, self.labels[idx], str(img_path)

def extract_embeddings(model, dataloader, split_name):
    """Extract embeddings for a dataset split"""
    model.eval()
    all_embeddings = []
    all_labels = []
    all_paths = []

    print(f"\nExtracting {split_name} embeddings...")
    with torch.no_grad():
        for batch_pixels, batch_labels, batch_paths in tqdm(dataloader, desc=split_name):
            batch_pixels = batch_pixels.to(DEVICE)

            # Get CLIP vision embeddings
            vision_outputs = model.vision_model(pixel_values=batch_pixels)
            embeddings = vision_outputs.pooler_output  # [batch, 768]

            all_embeddings.append(embeddings.cpu().numpy())
            all_labels.append(batch_labels.numpy())
            all_paths.extend(batch_paths)

    # Concatenate all batches
    embeddings = np.concatenate(all_embeddings, axis=0)
    labels = np.concatenate(all_labels, axis=0)

    print(f"  {split_name}: {embeddings.shape[0]} embeddings, dim={embeddings.shape[1]}")
    return embeddings, labels, all_paths

def main():
    # Load splits
    print(f"Loading splits from {SPLITS_FILE}")
    with open(SPLITS_FILE, 'r') as f:
        split_data = json.load(f)

    classes = split_data["classes"]
    print(f"Classes: {classes}")

    # Find root directory
    root_dir = None
    for candidate in [DATA_DIR / "2750", DATA_DIR / "EuroSAT_RGB", DATA_DIR / "EuroSAT"]:
        if candidate.exists():
            root_dir = candidate
            break
    print(f"Root dir: {root_dir}")

    # Load CLIP model
    print(f"\nLoading CLIP model: {MODEL_NAME}")
    processor = CLIPProcessor.from_pretrained(MODEL_NAME)
    model = CLIPModel.from_pretrained(MODEL_NAME)
    model.to(DEVICE)
    print(f"Model loaded on {DEVICE}")

    # Process each split
    for split_name in ["train", "val", "test"]:
        split_items = split_data[split_name]
        image_paths = [item[0] for item in split_items]
        labels = [item[2] for item in split_items]

        print(f"\n{split_name}: {len(image_paths)} images")

        # Create dataset and dataloader
        dataset = EuroSATDataset(image_paths, labels, classes, root_dir, processor)
        dataloader = DataLoader(
            dataset,
            batch_size=BATCH_SIZE,
            shuffle=False,
            num_workers=0,  # Windows compatibility
            pin_memory=True if DEVICE == "cuda" else False
        )

        # Extract embeddings
        embeddings, labels_arr, paths = extract_embeddings(model, dataloader, split_name)

        # Save embeddings
        output_file = EMBEDDINGS_DIR / f"eurosat_{split_name}.npz"
        np.savez_compressed(
            output_file,
            embeddings=embeddings,
            labels=labels_arr,
            paths=paths,
            classes=classes
        )
        print(f"  Saved to {output_file}")

    print("\n[OK] All embeddings extracted successfully!")
    print(f"Embedding dimension: 768 (CLIP ViT-B/32)")

if __name__ == "__main__":
    main()

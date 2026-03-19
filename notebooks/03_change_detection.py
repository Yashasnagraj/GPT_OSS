"""
Change Detection for Sentinel-2 Image Pairs
Uses BLIP for captioning and CLIP for semantic change detection
"""

import os
os.environ['HF_HUB_DISABLE_SYMLINKS_WARNING'] = '1'
os.environ['HF_HOME'] = 'D:/hf_cache'
os.environ['TRANSFORMERS_CACHE'] = 'D:/hf_cache/transformers'

import torch
from transformers import CLIPProcessor, CLIPModel, BlipProcessor, BlipForConditionalGeneration
from PIL import Image
from pathlib import Path
import json
import numpy as np
import matplotlib.pyplot as plt
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

# Paths
DATA_DIR = Path("../data/sentinel2_pairs")
EVAL_DIR = Path("../eval")
EVAL_DIR.mkdir(parents=True, exist_ok=True)

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Device: {DEVICE}")

# Models
CLIP_MODEL = "openai/clip-vit-base-patch32"
BLIP_MODEL = "Salesforce/blip-image-captioning-base"

def load_models():
    """Load CLIP and BLIP models"""
    print("\n[1/4] Loading models...")

    # CLIP for embeddings
    print(f"  Loading CLIP: {CLIP_MODEL}")
    clip_processor = CLIPProcessor.from_pretrained(CLIP_MODEL)
    clip_model = CLIPModel.from_pretrained(CLIP_MODEL)
    clip_model.to(DEVICE)
    clip_model.eval()

    # BLIP for captioning
    print(f"  Loading BLIP: {BLIP_MODEL}")
    blip_processor = BlipProcessor.from_pretrained(BLIP_MODEL)
    blip_model = BlipForConditionalGeneration.from_pretrained(BLIP_MODEL)
    blip_model.to(DEVICE)
    blip_model.eval()

    print("  [OK] Models loaded")
    return clip_processor, clip_model, blip_processor, blip_model

def generate_caption(image, blip_processor, blip_model):
    """Generate caption for an image using BLIP"""
    inputs = blip_processor(image, return_tensors="pt").to(DEVICE)
    with torch.no_grad():
        output = blip_model.generate(**inputs, max_length=50, num_beams=3)
    caption = blip_processor.decode(output[0], skip_special_tokens=True)
    return caption

def get_clip_embedding(image, clip_processor, clip_model):
    """Extract CLIP embedding for an image"""
    inputs = clip_processor(images=image, return_tensors="pt")
    pixel_values = inputs["pixel_values"].to(DEVICE)

    with torch.no_grad():
        vision_outputs = clip_model.vision_model(pixel_values=pixel_values)
        embedding = vision_outputs.pooler_output

    return embedding.cpu().numpy().flatten()

def compute_change_score(emb1, emb2):
    """Compute cosine distance between embeddings"""
    # Normalize embeddings
    emb1_norm = emb1 / (np.linalg.norm(emb1) + 1e-8)
    emb2_norm = emb2 / (np.linalg.norm(emb2) + 1e-8)

    # Cosine similarity
    similarity = np.dot(emb1_norm, emb2_norm)

    # Convert to change score (0 = no change, 1 = complete change)
    change_score = 1 - similarity

    return change_score, similarity

def create_sample_pairs():
    """Create sample before/after pairs if none exist"""
    print("\n[2/4] Checking for image pairs...")

    before_dir = DATA_DIR / "before"
    after_dir = DATA_DIR / "after"

    before_dir.mkdir(parents=True, exist_ok=True)
    after_dir.mkdir(parents=True, exist_ok=True)

    # Check if we have any pairs
    before_images = list(before_dir.glob("*.jpg")) + list(before_dir.glob("*.png"))
    after_images = list(after_dir.glob("*.jpg")) + list(after_dir.glob("*.png"))

    if len(before_images) == 0 or len(after_images) == 0:
        print("  ⚠️ No image pairs found!")
        print(f"  Please add images to:")
        print(f"    Before: {before_dir}")
        print(f"    After:  {after_dir}")
        print(f"\n  Creating placeholder instructions...")

        instructions = {
            "note": "Add before/after Sentinel-2 image pairs",
            "structure": {
                "before/": "Images showing initial state (e.g., forest_2020.jpg)",
                "after/": "Images showing changed state (e.g., forest_2023.jpg)"
            },
            "example_sources": [
                "Copernicus Open Access Hub: https://scihub.copernicus.eu/",
                "EO Browser: https://apps.sentinel-hub.com/eo-browser/",
                "Google Earth Engine"
            ]
        }

        with open(DATA_DIR / "README.json", 'w') as f:
            json.dump(instructions, f, indent=2)

        print(f"  Instructions saved to {DATA_DIR / 'README.json'}")
        return []

    # Match pairs by filename
    pairs = []
    before_names = {img.stem: img for img in before_images}
    after_names = {img.stem: img for img in after_images}

    for name in before_names:
        if name in after_names:
            pairs.append({
                'name': name,
                'before': before_names[name],
                'after': after_names[name]
            })

    print(f"  Found {len(pairs)} matching pairs")
    return pairs

def visualize_change(before_img, after_img, before_caption, after_caption,
                     change_score, pair_name, save_path):
    """Visualize before/after comparison"""
    fig, axes = plt.subplots(1, 2, figsize=(14, 6))

    # Before image
    axes[0].imshow(before_img)
    axes[0].set_title(f'Before\n"{before_caption}"', fontsize=10, wrap=True)
    axes[0].axis('off')

    # After image
    axes[1].imshow(after_img)
    axes[1].set_title(f'After\n"{after_caption}"', fontsize=10, wrap=True)
    axes[1].axis('off')

    # Add change score
    fig.suptitle(f'{pair_name}\nChange Score: {change_score:.3f}',
                 fontsize=12, fontweight='bold')

    plt.tight_layout()
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.close()

    print(f"    Visualization saved: {save_path.name}")

def process_pairs(pairs, clip_processor, clip_model, blip_processor, blip_model):
    """Process all image pairs"""
    print("\n[3/4] Processing image pairs...")

    results = []

    for i, pair in enumerate(pairs, 1):
        print(f"\n  [{i}/{len(pairs)}] Processing: {pair['name']}")

        # Load images
        before_img = Image.open(pair['before']).convert('RGB')
        after_img = Image.open(pair['after']).convert('RGB')

        # Generate captions
        print("    Generating captions...")
        before_caption = generate_caption(before_img, blip_processor, blip_model)
        after_caption = generate_caption(after_img, blip_processor, blip_model)

        print(f"    Before: {before_caption}")
        print(f"    After:  {after_caption}")

        # Extract embeddings
        print("    Extracting CLIP embeddings...")
        before_emb = get_clip_embedding(before_img, clip_processor, clip_model)
        after_emb = get_clip_embedding(after_img, clip_processor, clip_model)

        # Compute change
        change_score, similarity = compute_change_score(before_emb, after_emb)

        print(f"    Similarity: {similarity:.3f}")
        print(f"    Change Score: {change_score:.3f}")

        # Determine change level
        if change_score < 0.1:
            change_level = "Minimal"
        elif change_score < 0.3:
            change_level = "Moderate"
        elif change_score < 0.5:
            change_level = "Significant"
        else:
            change_level = "Major"

        # Visualize
        vis_path = EVAL_DIR / f"change_{pair['name']}.png"
        visualize_change(before_img, after_img, before_caption, after_caption,
                        change_score, pair['name'], vis_path)

        # Store results
        result = {
            'pair_name': pair['name'],
            'before_caption': before_caption,
            'after_caption': after_caption,
            'similarity': float(similarity),
            'change_score': float(change_score),
            'change_level': change_level,
            'before_path': str(pair['before']),
            'after_path': str(pair['after']),
            'visualization': str(vis_path)
        }
        results.append(result)

    return results

def generate_report(results, save_path):
    """Generate change detection report"""
    print("\n[4/4] Generating report...")

    report = {
        'timestamp': datetime.now().isoformat(),
        'total_pairs': len(results),
        'summary': {
            'minimal': sum(1 for r in results if r['change_level'] == 'Minimal'),
            'moderate': sum(1 for r in results if r['change_level'] == 'Moderate'),
            'significant': sum(1 for r in results if r['change_level'] == 'Significant'),
            'major': sum(1 for r in results if r['change_level'] == 'Major')
        },
        'average_change_score': np.mean([r['change_score'] for r in results]) if results else 0,
        'results': results
    }

    with open(save_path, 'w') as f:
        json.dump(report, f, indent=2)

    print(f"\n  Report saved to: {save_path}")
    print(f"\n  Summary:")
    print(f"    Total pairs: {report['total_pairs']}")
    print(f"    Minimal change: {report['summary']['minimal']}")
    print(f"    Moderate change: {report['summary']['moderate']}")
    print(f"    Significant change: {report['summary']['significant']}")
    print(f"    Major change: {report['summary']['major']}")
    print(f"    Average change score: {report['average_change_score']:.3f}")

    return report

def main():
    print("="*60)
    print("Sentinel-2 Change Detection")
    print("="*60)

    # Load models
    clip_processor, clip_model, blip_processor, blip_model = load_models()

    # Find image pairs
    pairs = create_sample_pairs()

    if not pairs:
        print("\n[!] No image pairs to process")
        print("    Add before/after images and run again")
        return

    # Process pairs
    results = process_pairs(pairs, clip_processor, clip_model, blip_processor, blip_model)

    # Generate report
    report_path = EVAL_DIR / "change_detection_results.json"
    generate_report(results, report_path)

    print("\n" + "="*60)
    print("[OK] Change detection complete!")
    print("="*60)

if __name__ == "__main__":
    main()

"""
Gradio Web Application for EO Vision-Language System
Interactive interface for land cover classification, change detection, and EO Q&A
"""

import os
os.environ['HF_HUB_DISABLE_SYMLINKS_WARNING'] = '1'
os.environ['HF_HOME'] = 'D:/hf_cache'
os.environ['TRANSFORMERS_CACHE'] = 'D:/hf_cache/transformers'

import gradio as gr
import torch
import numpy as np
from PIL import Image
from pathlib import Path
import json
from transformers import CLIPProcessor, CLIPModel, BlipProcessor, BlipForConditionalGeneration
from peft import AutoPeftModelForCausalLM
import matplotlib.pyplot as plt
from sklearn.manifold import TSNE
import io

# Paths
MODELS_DIR = Path("../models")
DATA_DIR = Path("../data")
EMBEDDINGS_DIR = Path("../embeddings")

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

# Global model cache
models_cache = {}

def load_clip_model():
    """Load CLIP model for classification"""
    if 'clip' not in models_cache:
        print("Loading CLIP model...")
        processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
        model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
        model.to(DEVICE)
        model.eval()
        models_cache['clip'] = (processor, model)
    return models_cache['clip']

def load_blip_model():
    """Load BLIP model for captioning"""
    if 'blip' not in models_cache:
        print("Loading BLIP model...")
        processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
        model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")
        model.to(DEVICE)
        model.eval()
        models_cache['blip'] = (processor, model)
    return models_cache['blip']

def load_classifier():
    """Load trained MLP classifier"""
    if 'classifier' not in models_cache:
        print("Loading classifier...")
        import torch.nn as nn

        class MLPClassifier(nn.Module):
            def __init__(self, input_dim=768, hidden_dim=256, num_classes=10):
                super().__init__()
                self.classifier = nn.Sequential(
                    nn.Linear(input_dim, hidden_dim),
                    nn.ReLU(),
                    nn.Dropout(0.3),
                    nn.Linear(hidden_dim, hidden_dim // 2),
                    nn.ReLU(),
                    nn.Dropout(0.2),
                    nn.Linear(hidden_dim // 2, num_classes)
                )

            def forward(self, x):
                return self.classifier(x)

        # Load metadata
        metadata_path = MODELS_DIR / "eo_classifier" / "classifier_metadata.json"
        if metadata_path.exists():
            with open(metadata_path) as f:
                metadata = json.load(f)

            model = MLPClassifier(
                input_dim=metadata['input_dim'],
                hidden_dim=metadata['hidden_dim'],
                num_classes=metadata['num_classes']
            )

            # Load weights
            checkpoint = torch.load(
                MODELS_DIR / "eo_classifier" / "best_classifier.pth",
                map_location=DEVICE
            )
            model.load_state_dict(checkpoint['model_state_dict'])
            model.to(DEVICE)
            model.eval()

            models_cache['classifier'] = (model, metadata['classes'])
        else:
            models_cache['classifier'] = (None, None)

    return models_cache['classifier']

def load_lora_model():
    """Load LoRA fine-tuned TinyLlama-1.1B LLM"""
    if 'lora' not in models_cache:
        lora_path = MODELS_DIR / "lora_eo_1b" / "final"
        if lora_path.exists():
            print("Loading TinyLlama LoRA model...")
            from transformers import AutoTokenizer
            try:
                model = AutoPeftModelForCausalLM.from_pretrained(
                    str(lora_path),
                    device_map="auto",
                    torch_dtype=torch.float16 if DEVICE == "cuda" else torch.float32
                )
                tokenizer = AutoTokenizer.from_pretrained(str(lora_path))
                models_cache['lora'] = (model, tokenizer)
                print("  [OK] TinyLlama LoRA model loaded")
            except Exception as e:
                print(f"  Error loading LoRA model: {e}")
                models_cache['lora'] = (None, None)
        else:
            print(f"  LoRA model not found at {lora_path}")
            models_cache['lora'] = (None, None)
    return models_cache['lora']

# ============================================================================
# TAB 1: Land Cover Classification
# ============================================================================

def classify_image(image):
    """Classify land cover from uploaded image"""
    if image is None:
        return "Please upload an image", None

    try:
        # Load models
        clip_processor, clip_model = load_clip_model()
        classifier, classes = load_classifier()

        if classifier is None:
            return "Classifier not trained yet. Please run 02_train_classifier.py first.", None

        # Process image
        image_rgb = Image.fromarray(image).convert('RGB')

        # Extract CLIP embedding
        inputs = clip_processor(images=image_rgb, return_tensors="pt")
        pixel_values = inputs["pixel_values"].to(DEVICE)

        with torch.no_grad():
            vision_outputs = clip_model.vision_model(pixel_values=pixel_values)
            embedding = vision_outputs.pooler_output

            # Classify
            logits = classifier(embedding)
            probs = torch.softmax(logits, dim=1)[0]

        # Get top 3 predictions
        top3_probs, top3_indices = torch.topk(probs, 3)

        results = []
        for prob, idx in zip(top3_probs, top3_indices):
            results.append(f"{classes[idx]}: {prob.item()*100:.2f}%")

        result_text = "**Top 3 Predictions:**\n" + "\n".join([f"{i+1}. {r}" for i, r in enumerate(results)])

        # Create visualization
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))

        # Show image
        ax1.imshow(image_rgb)
        ax1.set_title(f'Input Image\nPrediction: {classes[top3_indices[0]]}')
        ax1.axis('off')

        # Show probabilities
        ax2.barh(range(len(classes)), probs.cpu().numpy())
        ax2.set_yticks(range(len(classes)))
        ax2.set_yticklabels(classes)
        ax2.set_xlabel('Probability')
        ax2.set_title('Class Probabilities')
        ax2.grid(True, alpha=0.3)

        plt.tight_layout()

        # Convert to image
        buf = io.BytesIO()
        plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
        buf.seek(0)
        viz_image = Image.open(buf)
        plt.close()

        return result_text, viz_image

    except Exception as e:
        return f"Error: {str(e)}", None

# ============================================================================
# TAB 2: Change Detection
# ============================================================================

def detect_change(before_img, after_img):
    """Detect changes between before/after images"""
    if before_img is None or after_img is None:
        return "Please upload both before and after images", None

    try:
        # Load models
        clip_processor, clip_model = load_clip_model()
        blip_processor, blip_model = load_blip_model()

        # Convert to PIL
        before_pil = Image.fromarray(before_img).convert('RGB')
        after_pil = Image.fromarray(after_img).convert('RGB')

        # Generate captions
        before_inputs = blip_processor(before_pil, return_tensors="pt").to(DEVICE)
        after_inputs = blip_processor(after_pil, return_tensors="pt").to(DEVICE)

        with torch.no_grad():
            before_caption_ids = blip_model.generate(**before_inputs, max_length=50)
            after_caption_ids = blip_model.generate(**after_inputs, max_length=50)

        before_caption = blip_processor.decode(before_caption_ids[0], skip_special_tokens=True)
        after_caption = blip_processor.decode(after_caption_ids[0], skip_special_tokens=True)

        # Extract CLIP embeddings
        before_clip = clip_processor(images=before_pil, return_tensors="pt")
        after_clip = clip_processor(images=after_pil, return_tensors="pt")

        with torch.no_grad():
            before_emb = clip_model.vision_model(pixel_values=before_clip["pixel_values"].to(DEVICE)).pooler_output
            after_emb = clip_model.vision_model(pixel_values=after_clip["pixel_values"].to(DEVICE)).pooler_output

        # Compute similarity
        before_norm = before_emb / before_emb.norm(dim=1, keepdim=True)
        after_norm = after_emb / after_emb.norm(dim=1, keepdim=True)
        similarity = (before_norm * after_norm).sum().item()
        change_score = 1 - similarity

        # Determine change level
        if change_score < 0.1:
            change_level = "Minimal"
        elif change_score < 0.3:
            change_level = "Moderate"
        elif change_score < 0.5:
            change_level = "Significant"
        else:
            change_level = "Major"

        # Create result text
        result_text = f"""**Change Detection Results:**

**Before Caption:** {before_caption}

**After Caption:** {after_caption}

**Change Score:** {change_score:.3f}
**Change Level:** {change_level}
**Similarity:** {similarity:.3f}
"""

        # Create visualization
        fig, axes = plt.subplots(1, 2, figsize=(12, 5))

        axes[0].imshow(before_pil)
        axes[0].set_title(f'Before\n"{before_caption}"', fontsize=9)
        axes[0].axis('off')

        axes[1].imshow(after_pil)
        axes[1].set_title(f'After\n"{after_caption}"', fontsize=9)
        axes[1].axis('off')

        fig.suptitle(f'Change Score: {change_score:.3f} ({change_level})', fontsize=12, fontweight='bold')
        plt.tight_layout()

        buf = io.BytesIO()
        plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
        buf.seek(0)
        viz_image = Image.open(buf)
        plt.close()

        return result_text, viz_image

    except Exception as e:
        return f"Error: {str(e)}", None

# ============================================================================
# TAB 3: EO Q&A with TinyLlama LoRA
# ============================================================================

def answer_eo_question(question):
    """Answer Earth Observation questions using LoRA-tuned TinyLlama"""
    if not question.strip():
        return "Please enter a question about Earth Observation"

    try:
        model, tokenizer = load_lora_model()

        if model is None:
            return "LoRA model not available. Please train the model first by running:\npython notebooks/04_lora_finetune.py"

        # Format prompt (matching training format)
        prompt = f"""Below is an instruction that describes a task. Write a response that appropriately completes the request.

### Instruction:
{question}

### Response:
"""

        # Tokenize
        inputs = tokenizer(prompt, return_tensors="pt", truncation=True, max_length=512)
        inputs = {k: v.to(model.device) for k, v in inputs.items()}

        # Generate
        with torch.no_grad():
            outputs = model.generate(
                **inputs,
                max_new_tokens=200,
                temperature=0.7,
                top_p=0.9,
                do_sample=True,
                num_beams=1,
                pad_token_id=tokenizer.eos_token_id
            )

        # Decode
        full_response = tokenizer.decode(outputs[0], skip_special_tokens=True)

        # Extract only the response part (after "### Response:")
        if "### Response:" in full_response:
            answer = full_response.split("### Response:")[-1].strip()
        else:
            answer = full_response.strip()

        return answer

    except Exception as e:
        return f"Error: {str(e)}"

# ============================================================================
# TAB 4: Dataset Explorer
# ============================================================================

def explore_dataset(class_filter="All"):
    """Explore EuroSAT dataset"""
    try:
        # Load splits
        splits_file = DATA_DIR / "eurosat" / "splits.json"
        if not splits_file.exists():
            return "Dataset not downloaded. Please run 00_download_eurosat.py first.", None

        with open(splits_file) as f:
            split_data = json.load(f)

        classes = split_data['classes']

        # Sample images
        data_root = None
        for candidate in [DATA_DIR / "eurosat" / "2750", DATA_DIR / "eurosat" / "EuroSAT_RGB"]:
            if candidate.exists():
                data_root = candidate
                break

        if data_root is None:
            return "Dataset directory not found", None

        # Filter by class
        if class_filter == "All":
            sample_items = split_data['train'][:20]  # Show 20 samples
        else:
            sample_items = [item for item in split_data['train'] if item[1] == class_filter][:20]

        if not sample_items:
            return f"No samples found for class: {class_filter}", None

        # Create grid visualization
        n_samples = min(len(sample_items), 20)
        n_cols = 5
        n_rows = (n_samples + n_cols - 1) // n_cols

        fig, axes = plt.subplots(n_rows, n_cols, figsize=(15, 3*n_rows))
        axes = axes.flatten() if n_samples > 1 else [axes]

        for idx, item in enumerate(sample_items):
            img_path = data_root / item[0]
            if img_path.exists():
                img = Image.open(img_path)
                axes[idx].imshow(img)
                axes[idx].set_title(item[1], fontsize=8)
                axes[idx].axis('off')

        # Hide extra subplots
        for idx in range(n_samples, len(axes)):
            axes[idx].axis('off')

        plt.tight_layout()

        buf = io.BytesIO()
        plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
        buf.seek(0)
        viz_image = Image.open(buf)
        plt.close()

        info_text = f"""**Dataset Statistics:**
- Total Classes: {len(classes)}
- Classes: {', '.join(classes)}
- Samples shown: {n_samples}
- Filter: {class_filter}
"""

        return info_text, viz_image

    except Exception as e:
        return f"Error: {str(e)}", None

# ============================================================================
# Gradio Interface
# ============================================================================

def create_app():
    """Create Gradio application"""

    with gr.Blocks(theme=gr.themes.Soft(), title="EO Vision-Language System") as app:

        gr.Markdown("""
        # 🛰️ Earth Observation Vision-Language System

        Powered by CLIP, BLIP, and TinyLlama-1.1B with LoRA fine-tuning
        """)

        with gr.Tabs():

            # TAB 1: Classification
            with gr.Tab("🌍 Land Cover Classification"):
                gr.Markdown("""
                Upload a Sentinel-2 RGB image to classify its land cover type.
                Supports 10 classes: Forest, AnnualCrop, Residential, Industrial, Highway, etc.
                """)

                with gr.Row():
                    with gr.Column():
                        classify_input = gr.Image(label="Upload Sentinel-2 Image")
                        classify_btn = gr.Button("Classify", variant="primary")

                    with gr.Column():
                        classify_output_text = gr.Markdown(label="Results")
                        classify_output_viz = gr.Image(label="Visualization")

                classify_btn.click(
                    fn=classify_image,
                    inputs=[classify_input],
                    outputs=[classify_output_text, classify_output_viz]
                )

            # TAB 2: Change Detection
            with gr.Tab("🔄 Change Detection"):
                gr.Markdown("""
                Upload before/after image pairs to detect and analyze changes.
                Uses BLIP for captioning and CLIP for semantic change scoring.
                """)

                with gr.Row():
                    with gr.Column():
                        change_before = gr.Image(label="Before Image")
                        change_after = gr.Image(label="After Image")
                        change_btn = gr.Button("Detect Changes", variant="primary")

                    with gr.Column():
                        change_output_text = gr.Markdown(label="Results")
                        change_output_viz = gr.Image(label="Comparison")

                change_btn.click(
                    fn=detect_change,
                    inputs=[change_before, change_after],
                    outputs=[change_output_text, change_output_viz]
                )

            # TAB 3: EO Q&A with TinyLlama LoRA
            with gr.Tab("💬 EO Q&A"):
                gr.Markdown("""
                Ask questions about Earth Observation, satellite imagery, and remote sensing!
                Powered by TinyLlama-1.1B fine-tuned with LoRA on EO domain knowledge.
                """)

                with gr.Row():
                    with gr.Column():
                        eo_qa_question = gr.Textbox(
                            label="Ask an Earth Observation question",
                            placeholder="e.g., What is NDVI and how is it calculated?",
                            lines=3
                        )
                        eo_qa_btn = gr.Button("Ask", variant="primary")

                        # Example questions
                        gr.Examples(
                            examples=[
                                ["What is NDVI and how is it calculated?"],
                                ["Explain the key Sentinel-2 bands for land cover classification"],
                                ["How does water appear in Sentinel-2 imagery?"],
                                ["What causes deforestation to be visible in satellite data?"],
                                ["Distinguish between permanent and annual crops in satellite imagery"],
                                ["How to detect water bodies reliably using satellite data?"],
                                ["What is the spatial resolution of Sentinel-2?"],
                                ["Explain the red edge in remote sensing"],
                                ["What characterizes pasture land in satellite imagery?"],
                                ["How can Sentinel-2 data monitor crop health?"]
                            ],
                            inputs=[eo_qa_question]
                        )

                    with gr.Column():
                        eo_qa_output = gr.Textbox(label="Answer", lines=15)

                eo_qa_btn.click(
                    fn=answer_eo_question,
                    inputs=[eo_qa_question],
                    outputs=[eo_qa_output]
                )

            # TAB 4: Dataset Explorer
            with gr.Tab("📊 Dataset Explorer"):
                gr.Markdown("""
                Browse the EuroSAT dataset with 27,000 Sentinel-2 images across 10 land cover classes.
                """)

                with gr.Row():
                    with gr.Column():
                        classes = ["All", "AnnualCrop", "Forest", "HerbaceousVegetation",
                                  "Highway", "Industrial", "Pasture", "PermanentCrop",
                                  "Residential", "River", "SeaLake"]
                        explorer_filter = gr.Dropdown(
                            choices=classes,
                            value="All",
                            label="Filter by Class"
                        )
                        explorer_btn = gr.Button("Load Samples", variant="primary")

                    with gr.Column():
                        explorer_output_text = gr.Markdown(label="Info")
                        explorer_output_viz = gr.Image(label="Sample Grid")

                explorer_btn.click(
                    fn=explore_dataset,
                    inputs=[explorer_filter],
                    outputs=[explorer_output_text, explorer_output_viz]
                )

        # Footer
        gr.Markdown("""
        ---
        **Models:** CLIP ViT-B/32 | BLIP-base | TinyLlama-1.1B (LoRA fine-tuned)

        **Data:** EuroSAT (CC BY 4.0) | Sentinel-2 (Copernicus)

        **Features:** Classification (96.26%) | Change Detection | EO Q&A | Dataset Explorer
        """)

    return app

# ============================================================================
# Main
# ============================================================================

if __name__ == "__main__":
    print("="*60)
    print("EO Vision-Language System - Gradio App")
    print("="*60)
    print(f"Device: {DEVICE}")

    app = create_app()

    print("\nLaunching Gradio interface...")
    app.launch(
        server_name="127.0.0.1",
        server_port=7860,
        share=False,
        show_error=True
    )

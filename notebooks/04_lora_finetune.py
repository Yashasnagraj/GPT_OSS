"""
LoRA Fine-tuning for TinyLlama-1.1B-Chat on EO Domain Q&A
Uses PEFT with 4-bit quantization for efficient training on 4GB RAM
"""

import os
os.environ['HF_HUB_DISABLE_SYMLINKS_WARNING'] = '1'
os.environ['HF_HOME'] = 'D:/hf_cache'
os.environ['TRANSFORMERS_CACHE'] = 'D:/hf_cache/transformers'

# Try to import torch with helpful error message
try:
    import torch
except OSError as e:
    print("\n" + "="*60)
    print("ERROR: PyTorch DLL loading failed")
    print("="*60)
    print(f"\nDetails: {e}")
    print("\nThis is usually caused by missing Visual C++ Redistributables.")
    print("\nPlease install:")
    print("https://aka.ms/vs/17/release/vc_redist.x64.exe")
    print("\nOr try reinstalling PyTorch:")
    print("pip uninstall torch torchvision torchaudio -y")
    print("pip install torch==2.1.0 torchvision==0.16.0 torchaudio==2.1.0")
    print("="*60)
    raise

from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    BitsAndBytesConfig,
    TrainingArguments,
    Trainer
)
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from datasets import Dataset
from pathlib import Path
import json
from datetime import datetime

# Paths
MODELS_DIR = Path("../models/lora_eo_1b")
MODELS_DIR.mkdir(parents=True, exist_ok=True)

# Model config
MODEL_NAME = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

print(f"Device: {DEVICE}")

# LoRA config (optimized for 1B model)
LORA_R = 16
LORA_ALPHA = 32
LORA_DROPOUT = 0.05
TARGET_MODULES = ["q_proj", "k_proj", "v_proj", "o_proj"]  # TinyLlama uses standard attention

# Training config (faster for 1B model)
EPOCHS = 5
BATCH_SIZE = 2  # Increased from 4 (1B uses less memory)
GRADIENT_ACCUMULATION = 2  # Reduced from 4
LEARNING_RATE = 2e-4
MAX_LENGTH = 512

def create_eo_instruction_dataset():
    """Create EO domain instruction dataset"""
    print("\n[1/5] Creating EO instruction dataset...")

    instructions = [
        # Land cover classification
        {
            "instruction": "What type of land cover is shown in this Sentinel-2 image?",
            "input": "An aerial view with dense green vegetation covering the entire area",
            "output": "This is a Forest land cover type. The dense green vegetation indicates a forested area with high tree canopy coverage, typical of natural or managed forest ecosystems captured by Sentinel-2 imagery."
        },
        {
            "instruction": "Identify the land cover class from this description",
            "input": "Large rectangular fields with brown and yellow tones, geometric patterns visible",
            "output": "This represents AnnualCrop land cover. The geometric rectangular patterns and brown/yellow tones indicate agricultural land used for seasonal crops that are planted and harvested annually."
        },
        {
            "instruction": "What land use does this satellite image show?",
            "input": "Urban structures, roads, buildings arranged in grid pattern, gray tones",
            "output": "This is Residential land cover. The grid pattern of buildings, roads, and gray spectral signature are characteristic of urban residential areas as seen in Sentinel-2 data."
        },
        {
            "instruction": "Classify this Earth observation scene",
            "input": "Linear gray feature cutting through landscape, paved surface visible",
            "output": "This is a Highway land cover class. The linear paved structure cutting through the landscape is typical of highway infrastructure visible in satellite imagery."
        },
        {
            "instruction": "What type of vegetation is this?",
            "input": "Green areas with irregular patterns, mixed with grasses, no trees",
            "output": "This is HerbaceousVegetation. The green areas without tree coverage indicate herbaceous plants like grasses and shrubs, showing irregular natural growth patterns."
        },

        # Spectral analysis
        {
            "instruction": "Explain the NDVI index for vegetation monitoring",
            "input": "",
            "output": "NDVI (Normalized Difference Vegetation Index) is calculated as (NIR - Red)/(NIR + Red). It ranges from -1 to +1, where higher values (0.6-0.9) indicate healthy vegetation, moderate values (0.2-0.6) show sparse vegetation, and low values suggest bare soil or water."
        },
        {
            "instruction": "What are the key Sentinel-2 bands for land cover classification?",
            "input": "",
            "output": "Key Sentinel-2 bands include: Band 4 (Red, 665nm) for vegetation, Band 8 (NIR, 842nm) for biomass, Band 11 (SWIR, 1610nm) for moisture, and Band 2 (Blue, 490nm) for water bodies. The combination of these bands enables accurate land cover discrimination."
        },
        {
            "instruction": "How does water appear in Sentinel-2 imagery?",
            "input": "",
            "output": "Water bodies appear dark in NIR bands (Band 8) due to high absorption, and relatively brighter in blue/green bands (Bands 2-3). Clear water shows low reflectance across all bands, while turbid water may show higher reflectance in visible bands."
        },

        # Change detection
        {
            "instruction": "What changes do you observe between these two images?",
            "input": "Before: Dense forest with high NDVI. After: Cleared land with low NDVI and bare soil",
            "output": "This shows deforestation. The transition from high NDVI forest to low NDVI bare soil indicates tree removal, possibly for agricultural expansion or urban development. The spectral change suggests complete vegetation loss."
        },
        {
            "instruction": "Analyze this temporal change",
            "input": "2020: Green agricultural fields. 2023: Same area now shows urban structures",
            "output": "This indicates urban expansion or land use conversion from agriculture to residential/industrial use. The change from vegetated cropland to built-up areas represents permanent land transformation typical of urbanization processes."
        },

        # Seasonal patterns
        {
            "instruction": "Why does the same field show different colors in summer vs winter?",
            "input": "",
            "output": "Seasonal phenology affects spectral signatures. Summer shows high NDVI with active green vegetation, while winter may show low NDVI due to crop senescence, harvest, or dormancy. This temporal variation is normal for agricultural and natural vegetation."
        },

        # Image quality
        {
            "instruction": "What causes white patches in Sentinel-2 images?",
            "input": "",
            "output": "White patches typically indicate cloud cover or cloud shadows. Clouds have high reflectance across all bands appearing white, while shadows appear dark. Cloud masking is essential for accurate EO analysis to avoid misclassification."
        },
        {
            "instruction": "How to identify cloud shadow in satellite imagery?",
            "input": "",
            "output": "Cloud shadows appear as dark patches with low reflectance across all bands, often adjacent to bright cloud areas. Their location depends on sun angle and cloud height. Shadow direction helps estimate cloud altitude."
        },

        # Applications
        {
            "instruction": "How can Sentinel-2 data monitor crop health?",
            "input": "",
            "output": "Sentinel-2 monitors crop health through vegetation indices (NDVI, EVI), chlorophyll content (Red Edge bands), water stress (SWIR bands), and phenology tracking. Time series analysis reveals growth patterns, stress events, and harvest timing."
        },
        {
            "instruction": "What is the spatial resolution of Sentinel-2?",
            "input": "",
            "output": "Sentinel-2 has three spatial resolutions: 10m for visible and NIR bands (B2-B4, B8), 20m for red edge and SWIR bands (B5-B7, B8a, B11-B12), and 60m for atmospheric correction bands (B1, B9, B10). The 10m resolution enables detailed land cover mapping."
        },
        {
            "instruction": "Explain the Sentinel-2 revisit time",
            "input": "",
            "output": "Sentinel-2 constellation (2A and 2B satellites) provides 5-day revisit time at the equator. This high temporal frequency enables monitoring of rapid changes like crop growth, flood events, and seasonal vegetation dynamics."
        },

        # Land cover specific
        {
            "instruction": "Distinguish between permanent and annual crops",
            "input": "",
            "output": "PermanentCrop shows consistent vegetation signatures year-round (orchards, vineyards, perennial crops). AnnualCrop displays strong seasonal variation with planting, growth, harvest cycles causing NDVI to fluctuate from low to high and back. Temporal analysis is key."
        },
        {
            "instruction": "How to identify industrial areas from satellite?",
            "input": "",
            "output": "Industrial areas show large rectangular buildings, parking lots, minimal vegetation (low NDVI), high impervious surface coverage, geometric patterns, and often proximity to transportation infrastructure. Spectral signature includes gray tones and thermal emissions."
        },
        {
            "instruction": "What characterizes pasture land?",
            "input": "",
            "output": "Pasture land shows moderate NDVI (managed grassland), irregular or large field boundaries, consistent green signature during growing season, and may show grazing patterns or livestock infrastructure. Less geometric than cropland, more vegetation than bare soil."
        },

        # Technical concepts
        {
            "instruction": "What is atmospheric correction in Earth observation?",
            "input": "",
            "output": "Atmospheric correction removes the effects of atmospheric scattering and absorption from satellite data, converting top-of-atmosphere (TOA) reflectance to surface reflectance. This is essential for accurate land cover classification and multi-temporal analysis."
        },
        {
            "instruction": "Explain false color composite",
            "input": "",
            "output": "False color composites assign bands to RGB channels differently than natural color. Common: NIR-Red-Green makes vegetation appear red (high NIR reflectance). This enhances certain features like vegetation health, water bodies, or urban areas beyond what's visible to human eyes."
        },
        {
            "instruction": "What is radiometric resolution?",
            "input": "",
            "output": "Radiometric resolution is the sensor's ability to discriminate differences in intensity. Sentinel-2 has 12-bit resolution (4096 levels), allowing fine distinction between similar spectral signatures. Higher radiometric resolution improves land cover discrimination accuracy."
        },

        # Interpretation
        {
            "instruction": "Why is NIR band important for vegetation?",
            "input": "",
            "output": "Healthy vegetation strongly reflects NIR radiation (40-50%) due to leaf cell structure, while absorbing visible red light for photosynthesis. This contrast creates the 'red edge' and makes NIR essential for vegetation indices, biomass estimation, and health assessment."
        },
        {
            "instruction": "How to detect water bodies reliably?",
            "input": "",
            "output": "Water detection uses NDWI (Normalized Difference Water Index) = (Green - NIR)/(Green + NIR). Water absorbs NIR strongly, giving high NDWI values (>0.3). Combining with SWIR bands (Band 11) enhances accuracy by exploiting water's strong SWIR absorption."
        },
        {
            "instruction": "What causes spectral confusion in classification?",
            "input": "",
            "output": "Spectral confusion occurs when different land covers have similar reflectance signatures, like: wet soil vs water, urban vs bare soil, or shadow vs water. Multi-temporal data, texture analysis, and contextual information help resolve ambiguities."
        },

        # Advanced topics
        {
            "instruction": "Explain the red edge in remote sensing",
            "input": "",
            "output": "The red edge is the rapid increase in reflectance between red (~680nm) and NIR (~750nm) wavelengths, caused by chlorophyll absorption ending. Its position and slope indicate vegetation stress, chlorophyll content, and species type. Sentinel-2's red edge bands (B5-B7) enable precise vegetation monitoring."
        },
        {
            "instruction": "What is phenological monitoring?",
            "input": "",
            "output": "Phenological monitoring tracks vegetation life cycle stages (green-up, peak, senescence) using time-series satellite data. NDVI trajectories reveal growing season length, peak biomass timing, and inter-annual variability, crucial for agriculture, forestry, and climate studies."
        },
        {
            "instruction": "How do you validate classification accuracy?",
            "input": "",
            "output": "Validation uses ground truth data (field surveys, high-res imagery) to create confusion matrix, calculate overall accuracy, producer's/user's accuracy per class, and Kappa coefficient. Stratified random sampling ensures representative validation across all land cover types."
        },

        # Practical guidance
        {
            "instruction": "Best practices for cloud-free composites",
            "input": "",
            "output": "Create cloud-free composites by: (1) collecting multi-date imagery, (2) applying cloud masks (SCL band or algorithms), (3) selecting median or maximum NDVI pixels, (4) using temporal windows matching phenology (e.g., peak growing season). Quality assurance flags are critical."
        },
        {
            "instruction": "How to handle mixed pixels?",
            "input": "",
            "output": "Mixed pixels contain multiple land covers within one resolution cell. Solutions: (1) use finer resolution if available, (2) spectral unmixing to estimate sub-pixel fractions, (3) object-based classification instead of pixel-based, (4) acknowledge uncertainty in boundaries."
        },
        {
            "instruction": "When to use SAR vs optical data?",
            "input": "",
            "output": "Use SAR (Sentinel-1) when: clouds are persistent, monitoring wetlands/flooding, detecting structure/texture, or requiring day/night capability. Use optical (Sentinel-2) for: vegetation indices, land cover classification, color discrimination, and clear-sky conditions. Fusion provides best results."
        },

        # Additional land cover examples
        {
            "instruction": "Describe characteristics of river class in satellite data",
            "input": "",
            "output": "Rivers appear as linear dark features in NIR bands with very low reflectance, often meandering or branching patterns, higher reflectance in blue/green bands if water is clear, and may show sediment plumes in visible bands. Width and flow direction are diagnostic features."
        },
        {
            "instruction": "How do lakes and seas differ in satellite imagery?",
            "input": "",
            "output": "SeaLake class shows large water bodies with low NIR reflectance, but inland lakes may have higher turbidity (brighter visible bands) than seas. Seas show wave patterns, consistent depth signatures, and coastal features. Both have similar spectral properties but different spatial contexts."
        },

        # Error sources
        {
            "instruction": "What causes misclassification between forest and agriculture?",
            "input": "",
            "output": "Confusion occurs when mature annual crops (high NDVI, dense canopy) mimic forest signatures. Temporal analysis resolves this: forests maintain high NDVI year-round while crops show planting/harvest cycles. Texture and spatial pattern also differ."
        },
        {
            "instruction": "Why might urban areas be confused with bare soil?",
            "input": "",
            "output": "Both have low vegetation cover and similar gray spectral signatures in visible bands. Distinction requires: texture analysis (urban has geometric patterns), thermal signature (urban is warmer), NDVI (both low), and contextual features like roads, building shapes, and spatial arrangement."
        }
    ]

    print(f"  Created {len(instructions)} instruction examples")

    # Save dataset
    dataset_path = MODELS_DIR / "eo_instructions.json"
    with open(dataset_path, 'w') as f:
        json.dump(instructions, f, indent=2)

    print(f"  Saved to: {dataset_path}")

    return instructions

def format_instruction(example):
    """Format instruction in prompt template"""
    if example['input']:
        prompt = f"""Below is an instruction that describes a task, paired with an input that provides further context. Write a response that appropriately completes the request.

### Instruction:
{example['instruction']}

### Input:
{example['input']}

### Response:
{example['output']}"""
    else:
        prompt = f"""Below is an instruction that describes a task. Write a response that appropriately completes the request.

### Instruction:
{example['instruction']}

### Response:
{example['output']}"""

    return prompt

def prepare_dataset(instructions, tokenizer):
    """Prepare dataset for training"""
    print("\n[2/5] Preparing dataset...")

    # Format prompts
    formatted = [format_instruction(inst) for inst in instructions]

    # Tokenize
    tokenized = tokenizer(
        formatted,
        padding='max_length',
        truncation=True,
        max_length=MAX_LENGTH,
        return_tensors='pt'
    )

    # Create dataset
    dataset = Dataset.from_dict({
        'input_ids': tokenized['input_ids'],
        'attention_mask': tokenized['attention_mask'],
        'labels': tokenized['input_ids'].clone()
    })

    print(f"  Dataset size: {len(dataset)} examples")
    print(f"  Max length: {MAX_LENGTH} tokens")

    return dataset

def load_model_and_tokenizer():
    """Load TinyLlama-1.1B with 4-bit quantization (GPU) or FP32 (CPU)"""
    print("\n[3/5] Loading TinyLlama-1.1B-Chat...")

    # Load tokenizer
    print("  Loading tokenizer...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    tokenizer.pad_token = tokenizer.eos_token
    tokenizer.padding_side = "right"

    # Load model
    if DEVICE == "cuda":
        print("  Loading model with 4-bit quantization (GPU)...")
        # Quantization config
        bnb_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_compute_dtype=torch.float16,
            bnb_4bit_use_double_quant=True
        )
        model = AutoModelForCausalLM.from_pretrained(
            MODEL_NAME,
            quantization_config=bnb_config,
            device_map="auto",
            torch_dtype=torch.float16
        )
        # Prepare for k-bit training
        model = prepare_model_for_kbit_training(model)
    else:
        print("  Loading model in FP32 (CPU)...")
        print("  INFO: TinyLlama-1.1B uses ~3GB RAM on CPU - much more efficient than 7B models!")
        model = AutoModelForCausalLM.from_pretrained(
            MODEL_NAME,
            device_map="auto",
            torch_dtype=torch.float32,
            low_cpu_mem_usage=True
        )

    print("  [OK] Model loaded")
    return model, tokenizer

def setup_lora(model):
    """Configure LoRA"""
    print("\n[4/5] Configuring LoRA...")

    lora_config = LoraConfig(
        r=LORA_R,
        lora_alpha=LORA_ALPHA,
        target_modules=TARGET_MODULES,
        lora_dropout=LORA_DROPOUT,
        bias="none",
        task_type="CAUSAL_LM"
    )

    model = get_peft_model(model, lora_config)

    # Print trainable parameters
    trainable_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
    total_params = sum(p.numel() for p in model.parameters())

    print(f"  LoRA rank: {LORA_R}")
    print(f"  LoRA alpha: {LORA_ALPHA}")
    print(f"  Target modules: {TARGET_MODULES}")
    print(f"  Trainable parameters: {trainable_params:,} ({100 * trainable_params / total_params:.2f}%)")

    return model

def train_model(model, tokenizer, dataset):
    """Train the model"""
    print("\n[5/5] Training...")

    # Training arguments (optimized for TinyLlama)
    training_args = TrainingArguments(
        output_dir=str(MODELS_DIR / "checkpoints"),
        num_train_epochs=EPOCHS,
        per_device_train_batch_size=BATCH_SIZE,
        gradient_accumulation_steps=GRADIENT_ACCUMULATION,
        learning_rate=LEARNING_RATE,
        fp16=DEVICE == "cuda",  # Only use fp16 on GPU
        save_strategy="epoch",
        logging_steps=5,  # More frequent logging (faster training)
        warmup_steps=20,  # Reduced warmup steps
        save_total_limit=2,
        report_to="none"
    )

    # Trainer
    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=dataset,
        tokenizer=tokenizer
    )

    # Train
    print(f"  Starting training for {EPOCHS} epochs...")
    print(f"  Batch size: {BATCH_SIZE} x {GRADIENT_ACCUMULATION} = {BATCH_SIZE * GRADIENT_ACCUMULATION}")

    trainer.train()

    # Save LoRA adapters
    final_path = MODELS_DIR / "final"
    model.save_pretrained(final_path)
    tokenizer.save_pretrained(final_path)

    print(f"\n  [OK] LoRA adapters saved to: {final_path}")

    return model

def save_metadata():
    """Save training metadata"""
    metadata = {
        'timestamp': datetime.now().isoformat(),
        'base_model': MODEL_NAME,
        'lora_config': {
            'r': LORA_R,
            'alpha': LORA_ALPHA,
            'dropout': LORA_DROPOUT,
            'target_modules': TARGET_MODULES
        },
        'training': {
            'epochs': EPOCHS,
            'batch_size': BATCH_SIZE,
            'gradient_accumulation': GRADIENT_ACCUMULATION,
            'learning_rate': LEARNING_RATE,
            'max_length': MAX_LENGTH
        }
    }

    with open(MODELS_DIR / "training_metadata.json", 'w') as f:
        json.dump(metadata, f, indent=2)

    print(f"  Metadata saved to: {MODELS_DIR / 'training_metadata.json'}")

def main():
    print("="*60)
    print("LoRA Fine-tuning for EO Domain Q&A")
    print("="*60)

    # Create dataset
    instructions = create_eo_instruction_dataset()

    # Load model
    model, tokenizer = load_model_and_tokenizer()

    # Prepare dataset
    dataset = prepare_dataset(instructions, tokenizer)

    # Setup LoRA
    model = setup_lora(model)

    # Train
    model = train_model(model, tokenizer, dataset)

    # Save metadata
    save_metadata()

    print("\n" + "="*60)
    print("[OK] LoRA fine-tuning complete!")
    print("="*60)
    print(f"\nTo use the model:")
    print(f"  from peft import AutoPeftModelForCausalLM")
    print(f"  model = AutoPeftModelForCausalLM.from_pretrained('{MODELS_DIR / 'final'}')")

if __name__ == "__main__":
    main()

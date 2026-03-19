"""
Train a classifier on CLIP embeddings for EuroSAT land cover classification
Uses a simple MLP classifier on frozen CLIP embeddings
"""

import os
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader, TensorDataset
from pathlib import Path
from tqdm import tqdm
import json
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score

# Paths
EMBEDDINGS_DIR = Path("../embeddings")
MODELS_DIR = Path("../models/eo_classifier")
MODELS_DIR.mkdir(parents=True, exist_ok=True)

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Device: {DEVICE}")

# Hyperparameters
EPOCHS = 50
BATCH_SIZE = 256
LEARNING_RATE = 0.001
HIDDEN_DIM = 256

class MLPClassifier(nn.Module):
    """Simple MLP classifier for CLIP embeddings"""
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

def load_embeddings(split_name):
    """Load embeddings for a split"""
    file_path = EMBEDDINGS_DIR / f"eurosat_{split_name}.npz"
    print(f"Loading {split_name} from {file_path}")

    data = np.load(file_path, allow_pickle=True)
    embeddings = data['embeddings']
    labels = data['labels']
    classes = data['classes'].tolist()

    print(f"  {split_name}: {embeddings.shape[0]} samples, dim={embeddings.shape[1]}")
    return embeddings, labels, classes

def train_epoch(model, dataloader, criterion, optimizer):
    """Train for one epoch"""
    model.train()
    total_loss = 0
    correct = 0
    total = 0

    for embeddings, labels in dataloader:
        embeddings = embeddings.to(DEVICE)
        labels = labels.to(DEVICE)

        optimizer.zero_grad()
        outputs = model(embeddings)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()

        total_loss += loss.item()
        _, predicted = outputs.max(1)
        total += labels.size(0)
        correct += predicted.eq(labels).sum().item()

    avg_loss = total_loss / len(dataloader)
    accuracy = 100. * correct / total
    return avg_loss, accuracy

def evaluate(model, dataloader):
    """Evaluate model"""
    model.eval()
    correct = 0
    total = 0
    all_preds = []
    all_labels = []

    with torch.no_grad():
        for embeddings, labels in dataloader:
            embeddings = embeddings.to(DEVICE)
            labels = labels.to(DEVICE)

            outputs = model(embeddings)
            _, predicted = outputs.max(1)

            total += labels.size(0)
            correct += predicted.eq(labels).sum().item()

            all_preds.extend(predicted.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())

    accuracy = 100. * correct / total
    return accuracy, all_preds, all_labels

def plot_confusion_matrix(y_true, y_pred, classes, save_path):
    """Plot and save confusion matrix"""
    cm = confusion_matrix(y_true, y_pred)

    plt.figure(figsize=(12, 10))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
                xticklabels=classes, yticklabels=classes)
    plt.title('Confusion Matrix - EuroSAT Classifier')
    plt.ylabel('True Label')
    plt.xlabel('Predicted Label')
    plt.tight_layout()
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    print(f"Confusion matrix saved to {save_path}")
    plt.close()

def plot_training_curves(train_losses, train_accs, val_accs, save_path):
    """Plot training curves"""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))

    epochs = range(1, len(train_losses) + 1)

    # Loss
    ax1.plot(epochs, train_losses, 'b-', label='Train Loss')
    ax1.set_xlabel('Epoch')
    ax1.set_ylabel('Loss')
    ax1.set_title('Training Loss')
    ax1.legend()
    ax1.grid(True, alpha=0.3)

    # Accuracy
    ax2.plot(epochs, train_accs, 'b-', label='Train Acc')
    ax2.plot(epochs, val_accs, 'r-', label='Val Acc')
    ax2.set_xlabel('Epoch')
    ax2.set_ylabel('Accuracy (%)')
    ax2.set_title('Training & Validation Accuracy')
    ax2.legend()
    ax2.grid(True, alpha=0.3)

    plt.tight_layout()
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    print(f"Training curves saved to {save_path}")
    plt.close()

def main():
    print("="*60)
    print("EuroSAT Classifier Training")
    print("="*60)

    # Load embeddings
    print("\n[1/5] Loading embeddings...")
    train_emb, train_labels, classes = load_embeddings("train")
    val_emb, val_labels, _ = load_embeddings("val")
    test_emb, test_labels, _ = load_embeddings("test")

    num_classes = len(classes)
    print(f"\nClasses ({num_classes}): {classes}")

    # Create dataloaders
    print("\n[2/5] Creating dataloaders...")
    train_dataset = TensorDataset(
        torch.FloatTensor(train_emb),
        torch.LongTensor(train_labels)
    )
    val_dataset = TensorDataset(
        torch.FloatTensor(val_emb),
        torch.LongTensor(val_labels)
    )
    test_dataset = TensorDataset(
        torch.FloatTensor(test_emb),
        torch.LongTensor(test_labels)
    )

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False)
    test_loader = DataLoader(test_dataset, batch_size=BATCH_SIZE, shuffle=False)

    # Create model
    print("\n[3/5] Creating model...")
    model = MLPClassifier(
        input_dim=train_emb.shape[1],
        hidden_dim=HIDDEN_DIM,
        num_classes=num_classes
    )
    model.to(DEVICE)

    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE)

    print(f"Model: {sum(p.numel() for p in model.parameters())} parameters")

    # Training
    print(f"\n[4/5] Training for {EPOCHS} epochs...")
    train_losses = []
    train_accs = []
    val_accs = []
    best_val_acc = 0

    for epoch in range(1, EPOCHS + 1):
        train_loss, train_acc = train_epoch(model, train_loader, criterion, optimizer)
        val_acc, _, _ = evaluate(model, val_loader)

        train_losses.append(train_loss)
        train_accs.append(train_acc)
        val_accs.append(val_acc)

        print(f"Epoch {epoch:3d}/{EPOCHS} | "
              f"Loss: {train_loss:.4f} | "
              f"Train Acc: {train_acc:.2f}% | "
              f"Val Acc: {val_acc:.2f}%")

        # Save best model
        if val_acc > best_val_acc:
            best_val_acc = val_acc
            torch.save({
                'epoch': epoch,
                'model_state_dict': model.state_dict(),
                'optimizer_state_dict': optimizer.state_dict(),
                'val_acc': val_acc,
                'classes': classes
            }, MODELS_DIR / "best_classifier.pth")

    # Load best model for evaluation
    print(f"\n[5/5] Evaluating best model (Val Acc: {best_val_acc:.2f}%)...")
    checkpoint = torch.load(MODELS_DIR / "best_classifier.pth")
    model.load_state_dict(checkpoint['model_state_dict'])

    # Test evaluation
    test_acc, test_preds, test_labels_list = evaluate(model, test_loader)

    print("\n" + "="*60)
    print("FINAL RESULTS")
    print("="*60)
    print(f"Best Val Accuracy:  {best_val_acc:.2f}%")
    print(f"Test Accuracy:      {test_acc:.2f}%")

    # Classification report
    print("\nClassification Report:")
    print(classification_report(test_labels_list, test_preds,
                                target_names=classes, digits=3))

    # Save plots
    print("\nGenerating visualizations...")
    plot_confusion_matrix(test_labels_list, test_preds, classes,
                         MODELS_DIR / "confusion_matrix.png")
    plot_training_curves(train_losses, train_accs, val_accs,
                        MODELS_DIR / "training_curves.png")

    # Save metadata
    metadata = {
        'classes': classes,
        'num_classes': num_classes,
        'input_dim': train_emb.shape[1],
        'hidden_dim': HIDDEN_DIM,
        'best_val_acc': best_val_acc,
        'test_acc': test_acc,
        'epochs': EPOCHS,
        'batch_size': BATCH_SIZE,
        'learning_rate': LEARNING_RATE
    }

    with open(MODELS_DIR / "classifier_metadata.json", 'w') as f:
        json.dump(metadata, f, indent=2)

    print(f"\n[OK] Training complete!")
    print(f"Model saved to: {MODELS_DIR / 'best_classifier.pth'}")
    print(f"Metadata saved to: {MODELS_DIR / 'classifier_metadata.json'}")

if __name__ == "__main__":
    main()

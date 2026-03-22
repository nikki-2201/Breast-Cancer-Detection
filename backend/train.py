import torch
import torch.optim as optim
from data_loader import create_dataloaders
from model import get_model
from loss import get_combined_loss
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import numpy as np
from tqdm import tqdm

def train_one_epoch(model, loader, optimizer, device):
    model.train()
    total_loss = 0
    pbar = tqdm(loader, desc="Training")
    for images, labels in pbar:
        images, labels = images.to(device), labels.to(device)
        optimizer.zero_grad()
        logits, features = model(images)
        loss, ce, sc = get_combined_loss(logits, labels, features)
        loss.backward()
        optimizer.step()
        total_loss += loss.item()
        pbar.set_postfix({"loss": f"{loss.item():.4f}"})
    return total_loss / len(loader)

def evaluate(model, loader, device):
    model.eval()
    all_preds = []
    all_labels = []
    with torch.no_grad():
        for images, labels in loader:
            images, labels = images.to(device), labels.to(device)
            logits, features = model(images)
            preds = torch.argmax(logits, dim=1)
            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
    acc = accuracy_score(all_labels, all_preds)
    return acc

def run_training(data_root="breast", batch_size=32, epochs=30, lr=0.0001):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Training on {device}")
    
    print("Initializing dataloaders...")
    train_loader, val_loader, test_loader = create_dataloaders(data_root, batch_size)
    if train_loader is None:
        print("Dataset not found. Skipping training.")
        return
    print("Initializing Hybrid CNN-ViT Model...")
    model = get_model(num_classes=2).to(device)
    optimizer = optim.Adam(model.parameters(), lr=lr)
    print("Model and Optimizer ready. Starting training loop...")
    for epoch in range(epochs):
        train_loss = train_one_epoch(model, train_loader, optimizer, device)
        val_acc = evaluate(model, val_loader, device)
        print(f"Epoch {epoch+1}: Loss {train_loss:.4f}, Val Acc {val_acc:.4f}")
    torch.save(model.state_dict(), "best_hybrid_model.pth")
if __name__ == "__main__":
    run_training()

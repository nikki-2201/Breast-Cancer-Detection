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
        # Add gradient clipping to prevent exploding gradients (NaN)
        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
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

def run_training(data_root="breast", batch_size=32, epochs=1, lr=0.00005):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Training on {device}")
    
    # SWA setup
    from torch.optim.swa_utils import AveragedModel, SWALR
    from torch.optim.lr_scheduler import CosineAnnealingLR

    train_loader, val_loader, test_loader = create_dataloaders(data_root, batch_size)
    if train_loader is None:
        print("Dataset not found. Skipping training.")
        return
        
    model = get_model(num_classes=2).to(device)
    
    # RESUME TRAINING: Load existing weights if they exist
    import os
    if os.path.exists("best_hybrid_model.pth"):
        try:
            model.load_state_dict(torch.load("best_hybrid_model.pth", map_location=device))
            print("--- Resuming from existing best_hybrid_model.pth ---")
            best_acc = evaluate(model, val_loader, device)
            print(f"Starting Validation Accuracy: {best_acc:.4f}")
        except Exception as e:
            print(f"Could not load existing weights (likely architecture mismatch): {e}")
            best_acc = 0.0
    else:
        best_acc = 0.0

    optimizer = optim.Adam(model.parameters(), lr=lr)
    
    # SWA tools
    swa_model = AveragedModel(model)
    scheduler = CosineAnnealingLR(optimizer, T_max=epochs)
    swa_start = int(epochs * 0.75) # Start SWA in last 25% of training
    swa_scheduler = SWALR(optimizer, swa_lr=lr/2)

    print("Model ready. Starting training with SWA support...")
    best_acc = 0.0
    try:
        for epoch in range(epochs):
            train_loss = train_one_epoch(model, train_loader, optimizer, device)
            
            if epoch > swa_start:
                swa_model.update_parameters(model)
                swa_scheduler.step()
            else:
                scheduler.step()
                
            val_acc = evaluate(model, val_loader, device)
            print(f"Epoch {epoch+1}: Loss {train_loss:.4f}, Val Acc {val_acc:.4f}")
            
            # Save BEST model immediately (Standard Model)
            if val_acc > best_acc:
                best_acc = val_acc
                torch.save(model.state_dict(), "best_hybrid_model.pth")
                print(f"--- Saved new best model checkpoint ({best_acc:.4f}) ---")
                
    except KeyboardInterrupt:
        print("\nTraining interrupted by user. Saving current state...")
        if best_acc == 0:
            torch.save(model.state_dict(), "best_hybrid_model.pth")
    
    # Final SWA update (only if we reached the SWA phase)
    if best_acc > 0:
        try:
            print("Finalizing SWA weights...")
            torch.optim.swa_utils.update_bn(train_loader, swa_model, device=device)
            final_acc = evaluate(swa_model, val_loader, device)
            print(f"Final SWA Accuracy: {final_acc:.4f}")
            if final_acc > best_acc:
                torch.save(swa_model.state_dict(), "best_hybrid_model.pth")
                print("--- SWA model outperformed best standard model. Saved. ---")
        except Exception as e:
            print(f"SWA finalization failed (likely not enough epochs): {e}")

if __name__ == "__main__":
    run_training()

import os
import glob
import pandas as pd
from sklearn.model_selection import train_test_split
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image

class BreakHisDataset(Dataset):
    """
    BreakHis Dataset Loader.
    Expected structure: root/class/SOB/type/biopsie/magnification/image.png
    """
    def __init__(self, image_paths, labels, transform=None):
        self.image_paths = image_paths
        self.labels = labels
        self.transform = transform

    def __len__(self):
        return len(self.image_paths)

    def __getitem__(self, idx):
        img_path = self.image_paths[idx]
        image = Image.open(img_path).convert('RGB')
        label = self.labels[idx]

        if self.transform:
            image = self.transform(image)

        return image, label

def get_breakhis_paths(root_dir):
    """
    Recursively find all images and their labels in BreakHis directory.
    """
    image_paths = []
    labels = []
    
    print(f"Scanning directory: {root_dir}")
    search_path = os.path.join(root_dir, "**", "*.png")
    all_files = glob.glob(search_path, recursive=True)
    print(f"Found {len(all_files)} total files.")
    
    for f in all_files:
        if 'benign' in f.lower():
            labels.append(0)
            image_paths.append(f)
        elif 'malignant' in f.lower():
            labels.append(1)
            image_paths.append(f)
            
    return image_paths, labels

def create_dataloaders(root_dir, batch_size=32, img_size=224):
    """
    Creates Train, Val, and Test DataLoaders.
    Split: 80% Train, 10% Val, 10% Test
    """
    image_paths, labels = get_breakhis_paths(root_dir)
    
    if not image_paths:
        print(f"ERROR: No images found in {root_dir}!")
        return None, None, None

    train_paths, temp_paths, train_labels, temp_labels = train_test_split(
        image_paths, labels, test_size=0.2, stratify=labels, random_state=42
    )
    
    val_paths, test_paths, val_labels, test_labels = train_test_split(
        temp_paths, temp_labels, test_size=0.5, stratify=temp_labels, random_state=42
    )

    train_transform = transforms.Compose([
        transforms.Resize((img_size, img_size)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomVerticalFlip(),
        transforms.RandomRotation(20),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    val_test_transform = transforms.Compose([
        transforms.Resize((img_size, img_size)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    train_ds = BreakHisDataset(train_paths, train_labels, transform=train_transform)
    val_ds = BreakHisDataset(val_paths, val_labels, transform=val_test_transform)
    test_ds = BreakHisDataset(test_paths, test_labels, transform=val_test_transform)

    train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_ds, batch_size=batch_size, shuffle=False, num_workers=0)
    test_loader = DataLoader(test_ds, batch_size=batch_size, shuffle=False, num_workers=0)

    return train_loader, val_loader, test_loader

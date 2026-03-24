import torch
from torchvision import transforms
from PIL import Image
from model import get_model
import torch.nn.functional as F

class BreastCancerPredictor:
    def __init__(self, model_path="best_hybrid_model.pth", device=None):
        self.device = device if device else torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = get_model(num_classes=2).to(self.device)
        
        # Load weights if available
        try:
            self.model.load_state_dict(torch.load(model_path, map_location=self.device))
            print(f"Loaded model weights from {model_path}")
        except FileNotFoundError:
            print(f"Warning: {model_path} not found. Using randomly initialized weights.")
            
        self.model.eval()
        
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
        
        self.classes = ["Benign", "Malignant"]

    def predict(self, image_input, threshold=0.65, use_tta=True):
        """
        image_input: PIL Image or path to image
        threshold: confidence threshold for classification
        use_tta: whether to use Test-Time Augmentation
        """
        if isinstance(image_input, str):
            image = Image.open(image_input).convert('RGB')
        else:
            image = image_input.convert('RGB')
            
        # Standard transform
        img_tensor = self.transform(image).unsqueeze(0).to(self.device)
        
        if not use_tta:
            with torch.no_grad():
                logits, _ = self.model(img_tensor)
                probs = F.softmax(logits, dim=1)
        else:
            # TTA: Average across Multiple Views (Flip, Rotate)
            augmented_views = [
                img_tensor,
                torch.flip(img_tensor, [3]), # Horizontal Flip
                torch.flip(img_tensor, [2]), # Vertical Flip
                torch.rot90(img_tensor, 1, [2, 3]), # 90 deg Rotate
                torch.rot90(img_tensor, -1, [2, 3]) # -90 deg Rotate
            ]
            all_probs = []
            with torch.no_grad():
                for view in augmented_views:
                    logits, _ = self.model(view)
                    all_probs.append(F.softmax(logits, dim=1))
            probs = torch.stack(all_probs).mean(0)
            
        conf, pred_idx = torch.max(probs, dim=1)
        prediction = self.classes[pred_idx.item()]
        confidence = conf.item()
        
        # Threshold logic for "No Significant Cancer / Likely Normal"
        if confidence < threshold:
            prediction = "No Significant Findings (Likely Normal)"
            
        return {
            "prediction": prediction,
            "confidence": confidence,
            "probabilities": {
                self.classes[0]: probs[0][0].item(),
                self.classes[1]: probs[0][1].item()
            },
            "status": "normal" if confidence < threshold else ("benign" if pred_idx.item() == 0 else "malignant")
        }

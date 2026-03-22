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

    def predict(self, image_input):
        """
        image_input: PIL Image or path to image
        """
        if isinstance(image_input, str):
            image = Image.open(image_input).convert('RGB')
        else:
            image = image_input.convert('RGB')
            
        img_tensor = self.transform(image).unsqueeze(0).to(self.device)
        
        with torch.no_grad():
            logits, _ = self.model(img_tensor)
            probs = F.softmax(logits, dim=1)
            conf, pred_idx = torch.max(probs, dim=1)
            
        return {
            "prediction": self.classes[pred_idx.item()],
            "confidence": conf.item(),
            "probabilities": {
                self.classes[0]: probs[0][0].item(),
                self.classes[1]: probs[0][1].item()
            }
        }

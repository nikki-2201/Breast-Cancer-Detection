import torch
import torch.nn as nn
import torchvision.models as models
import timm

class HybridCNNViT(nn.Module):
    """
    Hybrid CNN-ViT Architecture.
    Backbone: ResNet-50
    Transformer: ViT (Vision Transformer)
    """
    def __init__(self, num_classes=2, pretrained=True, dropout=0.3):
        super(HybridCNNViT, self).__init__()
        
        # 1. CNN Backbone - ResNet50
        # We take ResNet50 up to the last convolutional layer (before global pooling)
        weights = models.ResNet50_Weights.IMAGENET1K_V1 if pretrained else None
        weights = models.ResNet50_Weights.IMAGENET1K_V1 if pretrained else None
        resnet = models.resnet50(weights=weights)
        self.cnn_backbone = nn.Sequential(*list(resnet.children())[:-2])
        
        # 2. Vision Transformer
        # We use a ViT model. Since we are passing CNN features, we can treat them as patches.
        # However, a simpler hybrid approach is to use a pre-built hybrid ViT or 
        # project CNN features into ViT embedding space.
        
        # Let's project (B, 2048, 7, 7) -> (B, 49, 768)
        self.projection = nn.Conv2d(2048, 768, kernel_size=1)
        
        # ViT Components from timm
        self.vit = timm.create_model('vit_base_patch16_224', pretrained=pretrained, num_classes=0)
        # We will wrap the Transformer blocks
        self.transformer_blocks = self.vit.blocks
        self.norm = self.vit.norm
        
        # 3. Global Features and Fusion
        # CNN Global features (B, 2048)
        self.cnn_pool = nn.AdaptiveAvgPool2d((1, 1))
        
        # 4. Classification Head
        # Concatenate CNN Global (2048) + ViT CLS token (768)
        self.fc = nn.Sequential(
            nn.Linear(2048 + 768, 512),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(512, num_classes)
        )

    def forward(self, x):
        # CNN Path
        cnn_features = self.cnn_backbone(x) # (B, 2048, 7, 7)
        cnn_global = self.cnn_pool(cnn_features).view(cnn_features.size(0), -1) # (B, 2048)
        
        # ViT Path
        # Project CNN features to transformer dimension
        vit_input = self.projection(cnn_features) # (B, 768, 7, 7)
        vit_input = vit_input.flatten(2).transpose(1, 2) # (B, 49, 768)
        
        # Prepend CLS token (using from pretrained vit)
        cls_token = self.vit.cls_token.expand(x.shape[0], -1, -1)
        vit_input = torch.cat((cls_token, vit_input), dim=1) # (B, 50, 768)
        
        # Add position embeddings (using from pretrained vit, limited to our 50 sequence)
        # Since we use 7x7 feature map + 1 CLS = 50 tokens.
        # Original ViT usually has 197 tokens (14x14 + 1). We might need to interpolate or use a subset.
        pos_embed = self.vit.pos_embed # (1, 197, 768)
        # Simple slicing for now, or interpolate:
        # For simplicity, let's just use the first 50. In a real scenario, interpolation is better.
        vit_input = vit_input + pos_embed[:, :50, :]
        
        # Transformer blocks
        for block in self.transformer_blocks:
            vit_input = block(vit_input)
        
        vit_input = self.norm(vit_input)
        vit_global = vit_input[:, 0] # CLS token (B, 768)
        
        # Fusion
        combined = torch.cat((cnn_global, vit_global), dim=1) # (B, 2048 + 768)
        
        logits = self.fc(combined)
        return logits, combined # Return combined for SCL Loss

def get_model(num_classes=2, dropout=0.3):
    return HybridCNNViT(num_classes=num_classes, dropout=dropout)

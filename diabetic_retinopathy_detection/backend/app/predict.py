import torch
import torch.nn as nn
import numpy as np
from PIL import Image
import timm

from .utils import preprocess_image
from .model_loader import get_model, get_device

LABELS = {
    0: "No DR",
    1: "Mild",
    2: "Moderate",
    3: "Severe",
    4: "Proliferative",
}


class EfficientNetClassifier(nn.Module):
    """EfficientNet-based classifier for DR detection (same as training model)."""

    def __init__(self, num_classes: int = 5):
        super().__init__()
        self.backbone = timm.create_model("efficientnet_b0", pretrained=True)
        in_features = self.backbone.classifier.in_features
        self.backbone.classifier = nn.Identity()

        self.classifier = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(in_features, 256),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(256, num_classes),
        )

    def forward(self, x):
        features = self.backbone(x)
        outputs = self.classifier(features)
        return outputs


def predict_image(file):
    """Predict DR class from uploaded retinal image."""
    # Load and preprocess image
    image = Image.open(file.file)
    img_tensor = preprocess_image(image)  # Returns torch tensor

    # Get model and device
    model = get_model()
    device = get_device()

    # Inference
    with torch.no_grad():
        img_tensor = img_tensor.to(device)
        logits = model(img_tensor)
        probabilities = torch.softmax(logits, dim=1)

    # Get predictions
    probs = probabilities.cpu().numpy()[0]
    index = int(np.argmax(probs))
    confidence = float(probs[index])

    return {
        "prediction": LABELS[index],
        "confidence": round(confidence, 4),
        "severity": index,
        "all_probabilities": {
            LABELS[i]: round(float(probs[i]), 4) for i in range(5)
        },
    }

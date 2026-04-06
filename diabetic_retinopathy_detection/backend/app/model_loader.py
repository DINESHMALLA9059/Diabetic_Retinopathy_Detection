import os
import torch
import torch.nn as nn

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "dr_model.pt")

_model = None
_device = None


def get_device():
    """Get the device (GPU or CPU)."""
    global _device
    if _device is None:
        _device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    return _device


def get_model():
    """Lazy-load the trained PyTorch model."""
    global _model
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")

        # Import here to avoid circular dependency
        from .predict import EfficientNetClassifier

        device = get_device()
        _model = EfficientNetClassifier(num_classes=5)
        _model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
        _model = _model.to(device)
        _model.eval()  # Set to evaluation mode

    return _model

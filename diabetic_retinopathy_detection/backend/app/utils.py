import torch
import numpy as np
from PIL import Image

IMG_SIZE = 224


def preprocess_image(image: Image.Image) -> torch.Tensor:
    """Preprocess image for PyTorch model inference."""
    image = image.convert("RGB")
    image = image.resize((IMG_SIZE, IMG_SIZE))

    # Convert to numpy and normalize
    img_array = np.array(image, dtype=np.float32) / 255.0

    # Convert to tensor and add batch dimension (1, 3, 224, 224)
    img_tensor = torch.from_numpy(img_array).permute(2, 0, 1).unsqueeze(0)

    return img_tensor

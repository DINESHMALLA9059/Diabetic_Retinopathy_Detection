"""
Create a small sample APTOS dataset locally for testing.
This lets you test the entire pipeline before downloading the full dataset.
"""

import os
import csv
from pathlib import Path
import numpy as np
from PIL import Image

# Create dataset directories
dataset_dir = Path("dataset")
train_images_dir = dataset_dir / "train_images"
test_images_dir = dataset_dir / "test_images"

train_images_dir.mkdir(parents=True, exist_ok=True)
test_images_dir.mkdir(parents=True, exist_ok=True)

print("Creating sample dataset...")

# Generate 50 sample training images (small for testing)
train_labels = []
for i in range(50):
    # Create a random image (224x224, RGB)
    img_array = np.random.randint(0, 256, (224, 224, 3), dtype=np.uint8)
    img = Image.fromarray(img_array)

    # Save with ID
    img_id = f"ID_{i:04d}"
    img_path = train_images_dir / f"{img_id}.png"
    img.save(img_path)

    # Add to labels (random class 0-4)
    diagnosis = np.random.randint(0, 5)
    train_labels.append({
        'id_code': img_id,
        'diagnosis': diagnosis
    })

    if (i + 1) % 10 == 0:
        print(f"  Created {i + 1} training images...")

# Generate 10 sample test images
for i in range(50, 60):
    img_array = np.random.randint(0, 256, (224, 224, 3), dtype=np.uint8)
    img = Image.fromarray(img_array)

    img_id = f"ID_{i:04d}"
    img_path = test_images_dir / f"{img_id}.png"
    img.save(img_path)

print(f"  Created 10 test images")

# Create train.csv
train_csv_path = dataset_dir / "train.csv"
with open(train_csv_path, 'w', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=['id_code', 'diagnosis'])
    writer.writeheader()
    writer.writerows(train_labels)

print(f"\n✓ Sample dataset created!")
print(f"  Training images: {len(list(train_images_dir.glob('*.png')))}")
print(f"  Test images: {len(list(test_images_dir.glob('*.png')))}")
print(f"  Labels: {train_csv_path}")
print("\nYou can now train the model:")
print("  cd training")
print("  pip install -r requirements.txt")
print("  python train_model.py")
print("\nOnce the model works, download the full APTOS 2019 dataset and retrain.")

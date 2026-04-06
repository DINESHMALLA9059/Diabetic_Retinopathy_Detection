"""
Download APTOS 2019 Blindness Detection dataset from Kaggle.
Uses multiple methods to ensure reliability.
"""

import os
import sys
import shutil
import zipfile
from pathlib import Path

def download_with_direct_api():
    """Try downloading using direct Kaggle API call."""
    try:
        from kaggle.api.kaggle_api_extended import KaggleApi

        print("Authenticating with Kaggle API...")
        api = KaggleApi()
        api.authenticate()
        print("✓ Authentication successful\n")

        download_dir = Path("temp_dataset")
        download_dir.mkdir(exist_ok=True)

        print("Downloading APTOS 2019 competition dataset...")
        print("(This may take 10-15 minutes, ~3GB)\n")

        # Try with quiet=False for verbose output
        api.competition_download_files(
            'aptos2019-blindness-detection',
            path=str(download_dir),
            quiet=False
        )

        print("\n✓ Download successful!")
        return download_dir

    except Exception as e:
        print(f"✗ Direct download failed: {e}\n")
        return None


def verify_and_organize_dataset(download_dir):
    """Verify downloaded files and organize them."""
    if not download_dir or not download_dir.exists():
        print("✗ No download directory found")
        return False

    print("\nVerifying downloaded files...")
    zip_files = list(download_dir.glob("*.zip"))

    if not zip_files:
        print("✗ No zip files found in download directory")
        print(f"Directory contents: {list(download_dir.iterdir())}")
        return False

    print(f"Found {len(zip_files)} zip file(s)")

    # Extract
    print("\nExtracting files...")
    for zf in zip_files:
        print(f"  Extracting {zf.name}...")
        try:
            with zipfile.ZipFile(zf, "r") as z:
                z.extractall(download_dir)
                print(f"  ✓ Extracted")
        except Exception as e:
            print(f"  ✗ Error: {e}")
            return False

    # Organize
    print("\nOrganizing dataset...")
    dataset_dir = Path("dataset")
    dataset_dir.mkdir(exist_ok=True)
    (dataset_dir / "train_images").mkdir(exist_ok=True)
    (dataset_dir / "test_images").mkdir(exist_ok=True)

    for folder in ["train_images", "test_images"]:
        src = download_dir / folder
        if src.exists():
            count = 0
            for img in src.glob("*.png"):
                shutil.copy2(img, dataset_dir / folder / img.name)
                count += 1
            print(f"  ✓ Copied {count} images to {folder}")
        else:
            print(f"  ⚠ {folder} not found in download")

    # Copy CSVs
    for csv_file in download_dir.glob("*.csv"):
        shutil.copy2(csv_file, dataset_dir / csv_file.name)
        print(f"  ✓ Copied {csv_file.name}")

    # Verify
    print("\n" + "="*60)
    print("Dataset Summary")
    print("="*60)

    train_count = len(list((dataset_dir / "train_images").glob("*.png")))
    test_count = len(list((dataset_dir / "test_images").glob("*.png")))

    print(f"Training images: {train_count}")
    print(f"Test images: {test_count}")

    train_csv = dataset_dir / "train.csv"
    if train_csv.exists():
        with open(train_csv) as f:
            lines = f.readlines()
            print(f"Training labels: {len(lines) - 1} samples")

    # Cleanup
    print(f"\nCleaning up temporary files...")
    shutil.rmtree(download_dir, ignore_errors=True)

    print("\n" + "="*60)
    print("✓ SUCCESS! Dataset is ready")
    print("="*60)
    return True


def main():
    print("="*60)
    print("APTOS 2019 Blindness Detection - Full Dataset Download")
    print("="*60 + "\n")

    # Check if already downloaded
    train_images = Path("dataset/train_images")
    if train_images.exists() and len(list(train_images.glob("*.png"))) > 0:
        print("✓ Dataset already exists!")
        count = len(list(train_images.glob("*.png")))
        print(f"  Training images: {count}")
        return True

    # Download
    download_dir = download_with_direct_api()

    if not download_dir:
        print("\n" + "="*60)
        print("DOWNLOAD FAILED - Try These Steps:")
        print("="*60)
        print("\n1. Go to: https://www.kaggle.com/c/aptos2019-blindness-detection/data")
        print("2. Click 'Download All'")
        print("3. Extract to: d:\\diabetic_retinopathy_detection\\dataset\\")
        print("\n   (Create these folders if they don't exist:)")
        print("   - dataset/train_images/")
        print("   - dataset/test_images/")
        print("\n4. Put train.csv and test.csv in dataset/ folder")
        return False

    # Organize
    if not verify_and_organize_dataset(download_dir):
        return False

    print("\nNext steps:")
    print("  cd training")
    print("  pip install -r requirements.txt")
    print("  python train_model.py")

    return True


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)

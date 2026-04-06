# Diabetic Retinopathy Detection System

AI-powered system that analyzes retinal fundus images to detect and grade diabetic retinopathy into 5 classes (No DR, Mild, Moderate, Severe, Proliferative).

## Tech Stack

| Layer    | Technology                                  |
|----------|---------------------------------------------|
| Backend  | Python, FastAPI, PyTorch, EfficientNetB0 |
| Frontend | React.js, TypeScript, Tailwind CSS, Vite    |
| Deploy   | Backend: Render, Frontend: Vercel           |
| Dataset  | APTOS 2019 Blindness Detection (Kaggle)     |

---

## Project Structure

```
diabetic_retinopathy_detection/
├── backend/
│   └── app/
│       ├── main.py              # FastAPI app with /predict endpoint
│       ├── model_loader.py      # Lazy-loads the trained .pt model
│       ├── predict.py           # Image prediction logic
│       ├── utils.py             # Image preprocessing
│       ├── models/
│       │   └── dr_model.pt      # Trained PyTorch model weights
│       └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # Root component
│   │   ├── pages/Home.tsx       # Home page
│   │   ├── components/ImageUpload.tsx  # Drag-drop upload + analysis
│   │   ├── PredictionResult.tsx # Result display with probability bars
│   │   └── services/api.ts     # API client
│   ├── package.json
│   └── vite.config.ts
├── training/
│   ├── train_model.py           # Two-phase training script
│   ├── preprocess.py            # Image preprocessing (crop + resize)
│   └── dataset_loader.py        # Dataset loading + augmentation
├── dataset/                     # Downloaded via download_dataset.py
├── download_dataset.py          # APTOS 2019 dataset downloader
└── readme.md
```

---

## GPU Setup (PyTorch with Built-in CUDA)

**PyTorch includes CUDA pre-bundled, so setup is very simple.**

### Option 1: GPU Training (Recommended)

```bash
cd training

# Install GPU-enabled PyTorch (includes CUDA automatically)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118

# Install other dependencies
pip install -r requirements.txt

# Verify GPU is available
python -c "import torch; print(torch.cuda.is_available()); print(torch.cuda.get_device_name(0))"
# Should print: True and your GPU name

# Start training on GPU
python train_model.py
```

### Option 2: CPU Training (If no GPU)

If you don't have an NVIDIA GPU, just install CPU-only PyTorch:

```bash
pip install torch torchvision
pip install -r requirements.txt
python train_model.py  # Will run on CPU (slower, but works)
```

---

## Local Setup

### 1. Download Dataset

```bash
# Requires Kaggle API credentials (~/.kaggle/kaggle.json)
# Get them from: https://www.kaggle.com/settings > API > Create New Token
pip install kaggle
python download_dataset.py
```

This downloads the APTOS 2019 Blindness Detection dataset (~3,600 training images, 5 classes).

### 2. Train the Model (PyTorch)

```bash
cd training

# Install PyTorch training dependencies
pip install -r requirements.txt

# Verify GPU is available (optional, will auto-detect)
python -c "import torch; print('GPU available:', torch.cuda.is_available())"

# Start training (runs on GPU if available, CPU otherwise)
python train_model.py
```

**Training time:**
- GPU (RTX 3060+): ~5-10 minutes
- GPU (RTX 4090): ~2-3 minutes
- CPU: 30-60 minutes

The trained model is saved to `backend/app/models/dr_model.pt` (~180 MB).

### 3. Backend Setup (FastAPI)

```bash
# Navigate to project root
cd ..

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

# Install backend dependencies
pip install -r backend/app/requirements.txt

# Start the server
uvicorn backend.app.main:app --reload --port 8000
```

API available at `http://localhost:8000`. Swagger docs at `http://localhost:8000/docs`.

### 4. Frontend Setup (React/Vite)

```bash
# Open new terminal, navigate to frontend
cd frontend
npm install
npm run dev
```

Frontend available at `http://localhost:5173`.

---

## API Usage

### Health Check
```
GET /
Response: { "message": "DR Detection API", "status": "running" }
```

### Predict
```
POST /predict
Content-Type: multipart/form-data
Body: file=<retinal_image.png>

Response:
{
  "prediction": "Moderate",
  "confidence": 0.7823,
  "severity": 2,
  "all_probabilities": {
    "No DR": 0.0512,
    "Mild": 0.1234,
    "Moderate": 0.7823,
    "Severe": 0.0321,
    "Proliferative": 0.0110
  }
}
```

---

## Deployment

### Backend on Render

1. Push code to GitHub.
2. Go to [Render](https://render.com/) > **New > Web Service**.
3. Connect your repository.
4. Configure:
   - **Environment**: Python
   - **Build Command**: `pip install -r backend/app/requirements.txt`
   - **Start Command**: `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT`
5. The model `.h5` file must be committed to Git or fetched dynamically.

> Note: Render free tier sleeps after inactivity. First request after wake-up may take ~50s due to TensorFlow loading.

### Frontend on Vercel

1. Push code to GitHub.
2. Go to [Vercel](https://vercel.com/) > **Add New > Project**.
3. Import your repository.
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Environment Variable**: `VITE_API_URL` = your Render backend URL (e.g. `https://dr-api.onrender.com`)
5. Deploy.

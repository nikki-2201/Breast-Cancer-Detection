# Breast Cancer Detection (BCD) using Hybrid CNN-ViT

This project is a state-of-the-art diagnostic assistant for breast cancer detection using histopathology images. It leverages a **Hybrid CNN-Transformer (Vision Transformer)** architecture for high-precision classification.

## ✨ System Features
- **Hybrid Architecture**: Combines ResNet-50 local feature extraction with Vision Transformer global context.
- **Modern Analysis Hub**: A premium, "next-level" React frontend with dynamic animations and glassmorphic design.
- **FastAPI Engine**: High-performance asynchronous backend for real-time inference.
- **Scan History**: Persistent locally-stored history for tracking previous analysis reports.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Python (3.9 or higher)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd "BCD using CNN"
   ```

2. **Setup Backend**:
   ```bash
   cd backend
   python -m venv .venv
   # On Windows:
   .venv\Scripts\activate
   # On Unix/macOS:
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Setup Frontend**:
   ```bash
   cd ../frontend
   npm install
   ```

4. **Install Root Management**:
   ```bash
   cd ..
   npm install
   ```

### Running the Application

You can start both the backend and frontend simultaneously from the root directory:

```bash
npm run dev
```

The application will be available at `http://localhost:5173/`.

## 🧠 Model Attribution
The model is trained using the **BreakHis Dataset** from Kaggle, employing Supervised Contrastive Loss for robust cellular morphology differentiation.

- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Recharts.
- **Backend**: FastAPI, PyTorch, Torchvision, Uvicorn.

## 📁 Repository Structure
- `/backend`: Python inference engine and model definitions.
- `/frontend`: Modern React application.
- `package.json`: Unified development scripts.

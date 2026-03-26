# GlaucoVision AI 👁️

**A Research-Grade AI Platform for Early Glaucoma Detection & Digital Vision Screening.**

## 📋 Overview
GlaucoVision AI is a full-stack medical application designed to democratize eye care. It leverages **Deep Learning (CNN)** to detect Glaucoma from retinal fundus images and uses **Generative AI (Groq/Llama-3)** to generate understandable medical reports in local languages (Hindi/Punjabi).

The platform also features a **medically calibrated Visual Acuity Test**, allowing users to perform a digital Snellen eye exam at home using their laptop or smartphone, accurately calibrated for 1-meter and 40-cm distances.

---

## 🚀 Key Features

### 1. 🧠 AI Retinal Scanner (Glaucoma Detection)
- **Deep Learning Model:** Custom CNN trained on the ROT fundus dataset to classify eyes as **Glaucoma Positive** or **Normal**.
- **Vessel Extraction:** Uses OpenCV (Green Channel processing) to visualize retinal blood vessels for structural analysis.
- **Instant Confidence Score:** Provides a probabilistic risk assessment (e.g., "89% Glaucoma Risk").

### 2. 📝 Generative AI Medical Reports
- **Multi-Language Support:** Generates detailed diagnosis reports in **English, Hindi, Punjabi, and Spanish**.
- **AI Doctor Chat:** Integrated chatbot allowing patients to ask follow-up questions about their diagnosis in natural language.
- **Powered by:** Groq API running Llama-3-70b for ultra-fast inference.

### 3. 👓 Digital Visual Acuity Test
- **Screen Calibration:** Uses a credit-card calibration method to calculate exact pixel-to-millimeter ratios for any screen.
- **Distance Logic:** - **Laptop Mode (1 Meter):** Accurately detects Myopia (Nearsightedness) numbers like -1.00 D.
  - **Phone Mode (40 cm):** Optimized for reading distance checks.
- **Snellen Compliance:** Letter sizes are mathematically calculated based on Snellen geometry.

### 4. 💻 Neo-Clinical UI
- **Modern Stack:** Built with React.js, Tailwind CSS, and Framer Motion.
- **Animations:** Smooth, futuristic interface with real-time scanning effects.
- **Responsive:** Fully functional on Desktops, Tablets, and Mobiles.

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| **Frontend** | React.js, Tailwind CSS, Framer Motion, Lucide Icons |
| **Backend** | Python, FastAPI, Uvicorn |
| **AI/ML** | TensorFlow (Keras), OpenCV, NumPy |
| **LLM Integration** | Groq SDK (Llama-3 model) |
| **Version Control** | Git LFS (Large File Storage) for Model management |

---

## 📂 Project Structure
Ensure your folders are organized as follows:

GlaucoVision-AI/ ├── backend/ │ ├── main.py │ ├── model.h5 # (Must be approx 180MB) │ ├── requirements.txt │ └── .env # (Create this file manually) ├── frontend/ │ ├── src/ │ ├── public/ │ └── package.json └── README.md

---

## ⚙️ Installation & Setup

### Prerequisites
- **Node.js** (v16 or higher)
- **Python** (v3.9 or higher)
- **Git LFS** (Required for downloading the AI model)

### 1. Clone the Repository
Because the AI model (`model.h5`) is ~180MB, you must use Git LFS.
```bash
git lfs install
git clone [https://github.com/arvinddchoudhary/GlaucoVision-AI.git](https://github.com/arvinddchoudhary/GlaucoVision-AI.git)
cd GlaucoVision-AI

2. Backend Setup (Python)
Navigate to the backend folder and set up the environment.

cd backend

# Create a virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

3. Frontend Setup (React)
Open a new terminal, navigate to the frontend folder, and install node modules.

cd frontend
npm install

🔐 Environment Variables
To use the AI Report generation feature, you need a Groq API Key.

Create a file named .env inside the backend/ folder.

Add your key inside it:
GROQ_API_KEY=gsk_your_secret_key_here
(Note: This file is ignored by Git for security).

▶️ How to Run
Step 1: Start the Backend Server
In your Backend terminal:
uvicorn main:app --reload
Server runs at: http://127.0.0.1:8000

Step 2: Start the Frontend App
In your Frontend terminal:
npm start
App opens at: http://localhost:3000

⚠️ Medical Disclaimer
GlaucoVision AI is a screening tool, NOT a replacement for a doctor. - The AI results are probabilistic estimates based on image data.

The Vision Test provides an approximate prescription based on visual acuity logic.

Always consult a certified ophthalmologist for a clinical diagnosis.

👨‍💻 Contributors
Arvind Choudhary - Lead Developer & AI Architect
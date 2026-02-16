# TruthLens AI - Real-Time Fake News Detection Platform

TruthLens AI is a full-stack web application designed to detect misinformation, satire, and fake news in real-time using advanced Natural Language Processing (NLP) and Machine Learning techniques.

## 🚀 Features

-   **Multi-Modal Analysis**: Analyze text paragraphs, URLs, or **upload images** (OCR) containing news text.
-   **Advanced AI**: Uses a hybrid approach with TF-IDF/Logistic Regression (Baseline) and DistilBERT (Advanced) models.
-   **Explainability**: Provides detailed explanations for why content was flagged, including **suspicious keyword highlighting** and sentiment analysis.
-   **Risk Assessment**: Categorizes content into Low, Medium, High, or Critical risk levels.
-   **Modern UI**: Built with Next.js 14 and Tailwind CSS, supporting Dark Mode and responsive design.

## 🛠️ Tech Stack

-   **Frontend**: Next.js 14, Tailwind CSS, TypeScript
-   **Backend**: FastAPI, Python 3.11
-   **ML Pipeline**: Scikit-learn, PyTorch, Transformers (DistilBERT), NLTK, Pytesseract, SHAP
-   **Infrastructure**: Docker, Docker Compose

## 📋 Prerequisites

-   **Docker Desktop** (Recommended for easiest setup)
-   *Or* Python 3.9+ and Node.js 18+ for manual local installation.

## 🏃‍♂️ Quick Start (Docker)

1.  **Clone/Open the repository**.
2.  **Build and Run**:
    ```bash
    docker-compose up --build
    ```
3.  **Access the App**:
    -   Frontend: [http://localhost:3000](http://localhost:3000)
    -   Backend API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## 🔧 Manual Installation

### Backend

1.  Navigate to the project root.
2.  Create a virtual environment:
    ```bash
    python -m venv venv
    source venv/bin/activate  # Windows: venv\Scripts\activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  **Install Tesseract OCR**:
    -   Windows: Download installer from [UB-Mannheim/tesseract](https://github.com/UB-Mannheim/tesseract/wiki).
    -   Add Tesseract to your system PATH.
5.  **Train the Model** (Required first time):
    ```bash
    python ml_pipeline/train.py
    # Optional: python ml_pipeline/train_advanced.py (Requires GPU recommended)
    ```
6.  Start the server:
    ```bash
    python backend/main.py
    ```

### Frontend

1.  Navigate to `frontend/`:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```

## 🧠 ML Model Details

The system automatically checks for the best available model:
1.  **Baseline**: Fast, lightweight model using TF-IDF and Logistic Regression. (Default)
2.  **Advanced**: Fine-tuned DistilBERT transformer model for deeper semantic understanding.

## 🖼️ OCR Feature

Upload an image of a news article or headline. The backend uses Tesseract OCR to extract the text and then feeds it into the veracity prediction pipeline.

## 🤝 Contributing

1.  Fork the repo
2.  Create your feature branch (`git checkout -b feature/amazing-feature`)
3.  Commit your changes (`git commit -m 'Add some amazing feature'`)
4.  Push to the branch (`git push origin feature/amazing-feature`)
5.  Open a Pull Request

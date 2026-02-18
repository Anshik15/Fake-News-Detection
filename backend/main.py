from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from schemas import NewsRequest, PredictionResponse, ErrorResponse, UserCreate, UserResponse, Token
from dependencies import get_model_loader, ModelLoader
from sqlalchemy.orm import Session
from database import SessionLocal, engine, get_db
import models
import auth
import uvicorn
import sys
import os

# Add project root to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from ml_pipeline.ocr import OCRProcessor

app = FastAPI(
    title="TruthLens AI API",
    description="Real-time Fake News Detection API",
    version="1.0.0"
)

# CORS - Allow all for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Database
models.Base.metadata.create_all(bind=engine)

ocr_processor = OCRProcessor()

# Auth Endpoints
@app.post("/auth/register", response_model=UserResponse)
async def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(username=user.username, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/auth/login", response_model=Token)
async def login(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if not db_user or not auth.verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = auth.create_access_token(data={"sub": db_user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.on_event("startup")
async def startup_event():
    print("Starting up... Loading models.")
    get_model_loader()

@app.get("/health")
async def health_check():
    loader = get_model_loader()
    status = "healthy" if loader.model else "degraded (model not loaded)"
    return {"status": status, "model_type": loader.model_type}

@app.post("/predict", response_model=PredictionResponse)
async def predict_news(request: NewsRequest, loader: ModelLoader = Depends(get_model_loader)):
    if not request.text and not request.url:
        raise HTTPException(status_code=400, detail="Either text or url must be provided.")
    
    input_text = request.text
    if request.url:
        # TODO: Implement URL scraping if needed. For now, just use text.
        if not input_text:
             raise HTTPException(status_code=501, detail="URL scraping not yet implemented. Please paste text.")
    
    try:
        prediction, confidence, probs = loader.predict(input_text)
        
        # Risk Logic
        risk_level = "Low"
        if prediction == "Fake":
            if confidence > 0.8:
                risk_level = "Critical"
            else:
                risk_level = "High"
        elif prediction in ["Satire", "Misleading"]:
             risk_level = "Medium"
        
        # Explanation
        # Pass 1 if Fake, 0 if Real roughly
        label_idx = 1 if prediction == "Fake" else 0
        explanation_data = loader.explain(input_text, label_idx)
        
        return {
            "prediction": prediction,
            "confidence_score": confidence,
            "class_probabilities": probs,
            "risk_level": risk_level,
            "explanation": explanation_data
        }
    except Exception as e:
        print(f"Prediction Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict/image", response_model=PredictionResponse)
async def predict_image(file: UploadFile = File(...), loader: ModelLoader = Depends(get_model_loader)):
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image.")
    
    try:
        contents = await file.read()
        extracted_text = ocr_processor.extract_from_bytes(contents)
        
        if not extracted_text or len(extracted_text.strip()) < 10:
             raise HTTPException(status_code=400, detail="Could not extract sufficient text from image.")
             
        # Reuse prediction logic
        prediction, confidence, probs = loader.predict(extracted_text)
        
        risk_level = "Low"
        if prediction == "Fake":
             risk_level = "High" if confidence < 0.8 else "Critical"
             
        explanation_data = loader.explain(extracted_text, 1 if prediction == "Fake" else 0)
        
        return {
            "prediction": prediction,
            "confidence_score": confidence,
            "class_probabilities": probs,
            "risk_level": risk_level,
            "explanation": explanation_data
        }
        
    except Exception as e:
        print(f"Image Processing Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

import pandas as pd
import numpy as np
import joblib
import os
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import PassiveAggressiveClassifier
from sklearn.metrics import classification_report, accuracy_score
from preprocessing import TextPreprocessor

# Ensure models directory exists
os.makedirs("saved_models", exist_ok=True)

def train_production_model(data_path="ml_pipeline/welfake.csv"):
    print("Initializing Production Training (WELFake)...")
    
    preprocessor = TextPreprocessor()
    
    # 1. Load Data
    if os.path.exists(data_path):
        print(f"Loading dataset from {data_path}...")
        # WELFake has: 'Unnamed: 0', 'title', 'text', 'label'
        df = pd.read_csv(data_path)
        # Drop rows with missing text or title
        df = df.dropna(subset=['text', 'title'])
        # Combine title and text for richer features
        df['combined_text'] = df['title'] + " " + df['text']
        # Map labels if they are not already 0/1 (WELFake: 0=Real, 1=Fake)
        # But our app expects "Real" and "Fake" strings for the baseline pipeline
        df['label_str'] = df['label'].map({0: "Real", 1: "Fake"})
    else:
        print(f"Dataset {data_path} not found. Using fallback logic.")
        return

    # 2. Preprocess
    print(f"Preprocessing {len(df)} texts (this may take a while)...")
    # For very large datasets, we can subsample or use parallel processing
    # The user wants "accurate and good", so let's use more of the dataset.
    if len(df) > 50000:
        df = df.sample(50000, random_state=42)
        
    print(f"Preprocessing {len(df)} texts...")
    df['clean_text'] = df['combined_text'].apply(preprocessor.clean_text)

    # 3. Split
    X_train, X_test, y_train, y_test = train_test_split(
        df['clean_text'], df['label_str'], test_size=0.2, random_state=42
    )

    # 4. Build Pipeline
    # Tfidf + PassiveAggressive is excellent for large text datasets
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(
            ngram_range=(1,2), # (1,3) might be too memory intensive for 50k rows
            max_features=20000, 
            stop_words='english',
            use_idf=True,
            smooth_idf=True
        )),
        ('clf', PassiveAggressiveClassifier(max_iter=100, random_state=42, C=1.0))
    ])

    # 5. Train
    print("Training production-grade model...")
    pipeline.fit(X_train, y_train)

    # 6. Evaluate
    print("Evaluating model...")
    preds = pipeline.predict(X_test)
    print(f"Accuracy: {accuracy_score(y_test, preds)}")
    print(classification_report(y_test, preds))

    # 7. Save
    model_path = os.path.join("saved_models", "baseline_model.pkl")
    joblib.dump(pipeline, model_path)
    print(f"Model saved to {model_path}")
    
    return pipeline

if __name__ == "__main__":
    train_production_model()

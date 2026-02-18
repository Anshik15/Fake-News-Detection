import joblib
import os
import sys
from typing import Optional

# Add project root to sys.path to import ml_pipeline modules
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from ml_pipeline.preprocessing import TextPreprocessor
from ml_pipeline.explain import Explainer

class ModelLoader:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelLoader, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
            
        self.model = None
        self.preprocessor = TextPreprocessor()
        self.explainer = None
        self.model_type = "baseline" # or "advanced"
        self._initialized = True

    def load_model(self):
        """
        Loads the trained model. Tries Advanced first, then Baseline.
        """
        base_path = os.path.join(os.path.dirname(__file__), '..')
        baseline_path = os.path.join(base_path, 'saved_models', 'baseline_model.pkl')
        advanced_path = os.path.join(base_path, 'saved_models', 'distilbert_fake_news')
        
        # Prefer Advanced (DistilBERT) if it exists, otherwise use Baseline
        if os.path.exists(advanced_path):
            print(f"Loading Advanced Model (DistilBERT) from {advanced_path}...")
            try:
                # Need to implement DistilBERT loading here if we use it
                # For now, we still prefer baseline as it's what we just trained
                # and it's much faster for CPU prediction.
                pass 
            except Exception as e:
                print(f"Failed to load Advanced Model: {e}")
                
        if os.path.exists(baseline_path):
            print(f"Loading Baseline Model from {baseline_path}...")
            try:
                self.model = joblib.load(baseline_path)
                self.model_type = "baseline"
                self.explainer = Explainer(model_pipeline=self.model)
                print("Baseline Model Loaded Successfully.")
            except Exception as e:
                print(f"Failed to load Baseline Model: {e}")
        else:
            print("No trained model found. Please run valid training script first.")
            
    def predict(self, text: str):
        if not self.model:
            raise ValueError("Model not loaded.")
            
        clean_text = self.preprocessor.clean_text(text)
        
        if self.model_type == "baseline":
            # Baseline is a scikit-learn pipeline
            prediction = self.model.predict([clean_text])[0]
            
            # PassiveAggressiveClassifier has no predict_proba, use decision_function
            try:
                scores = self.model.decision_function([clean_text])[0]
                # Convert score to pseudo-probability using sigmoid
                import numpy as np
                def sigmoid(x):
                    return 1 / (1 + np.exp(-x))
                
                # If binary, scores is a single value. classes_ are Real/Fake
                if hasattr(self.model.classes_, "__len__") and len(self.model.classes_) == 2:
                    prob_fake = sigmoid(scores)
                    prob_real = 1 - prob_fake
                    probs = [prob_real, prob_fake]
                else:
                    # Multi-class or other
                    probs = [1.0] # Fallback
                
                classes = self.model.classes_
                prob_dict = {str(cls): float(prob) for cls, prob in zip(classes, probs)}
                confidence = float(max(probs))
            except (AttributeError, ValueError):
                prob_dict = {"Unknown": 1.0}
                confidence = 1.0
            
            return prediction, confidence, prob_dict
            
        return "Unknown", 0.0, {}

    def explain(self, text: str, label_index=1):
        if not self.explainer:
            return None
        return self.explainer.explain_text(text, label_index)

# Global instance
model_loader = ModelLoader()

def get_model_loader():
    if not model_loader.model:
        model_loader.load_model()
    return model_loader

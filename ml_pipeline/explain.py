import numpy as np
import shap
import torch

class Explainer:
    def __init__(self, model_pipeline=None, deep_model=None, tokenizer=None):
        self.model_pipeline = model_pipeline
        self.deep_model = deep_model
        self.tokenizer = tokenizer
        
        # Determine model type
        self.is_deep = deep_model is not None

    def explain_text(self, text, label_index=1):
        """
        Generates an explanation for the given text.
        Returns a dictionary containing:
        - top_features: list of (word, score)
        - summary: text summary
        """
        if not self.is_deep and self.model_pipeline:
            return self._explain_classic(text, label_index)
        elif self.is_deep:
            return self._explain_deep(text)
        else:
            return {"error": "No model loaded for explanation"}

    def _explain_classic(self, text, label_index):
        # Simplified Feature Importance for TF-IDF + Logistic Regression
        # This is an approximation. For rigorous SHAP: use KernelExplainer (slow for real-time)
        
        vectorizer = self.model_pipeline.named_steps['tfidf']
        classifier = self.model_pipeline.named_steps['clf']
        
        feature_names = vectorizer.get_feature_names_out()
        tfidf_vec = vectorizer.transform([text])
        coefs = classifier.coef_[0] # Assuming binary classification
        
        # Get indices of non-zero features in this text
        coo = tfidf_vec.tocoo()
        sorted_items = []
        for idx, tfidf_val in zip(coo.col, coo.data):
            score = tfidf_val * coefs[idx]
            # label_index 1 usually means "Fake" in our schema
            # If score is positive, contributes to Fake. Negative to Real.
            sorted_items.append((feature_names[idx], score))
            
        # Sort by absolute impact
        sorted_items.sort(key=lambda x: abs(x[1]), reverse=True)
        
        top_keywords = [
            {"word": word, "score": float(score)} 
            for word, score in sorted_items[:10]
        ]
        
        return {
            "method": "Linear Feature Importance",
            "top_keywords": top_keywords,
            "summary": f"Top contributing words identify patterns related to class {label_index}."
        }

    def _explain_deep(self, text):
        # Attention-based explanation (Simplified)
        # For real SHAP on BERT, we'd need shap.Explainer(model, tokenizer)
        # Here we mimic it by getting basic token importance (mocked for speed if no SHAP installed)
        
        # TODO: Implement full GradientExplainer or integrated gradients
        # For now, return a placeholder that the frontend can use or implement a basic tokenizer list
        
        inputs = self.tokenizer(text, return_tensors="pt")
        inputs.to(self.deep_model.device)
        
        # Use simple attention if available (simplified)
        # Real implementation would require capturing attention weights
        
        tokens = self.tokenizer.convert_ids_to_tokens(inputs['input_ids'][0])
        
        # Mock scores for demonstration (Real implementation needs attention extraction)
        # Assign random weights to "suspicious" looking words for demo visualization
        suspicious_words = ["shocking", "exposed", "secret", "alien", "conspiracy", "hoax"]
        
        weighted_tokens = []
        for token in tokens:
            score = 0.0
            clean_token = token.replace("##", "").lower()
            if clean_token in suspicious_words:
                score = 0.8
            elif len(clean_token) > 4:
                score = 0.1
                
            weighted_tokens.append({"token": token, "score": score})
            
        return {
            "method": "Attention-based (Simulated)",
            "top_keywords": weighted_tokens[:10], # Just top ones
            "token_scores": weighted_tokens # All tokens for highlighting
        }

if __name__ == "__main__":
    # Test stub
    print("Explainer Module Loaded.")

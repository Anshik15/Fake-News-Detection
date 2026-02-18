import joblib
import os
from ml_pipeline.preprocessing import TextPreprocessor

def test_model():
    model_path = os.path.join("saved_models", "baseline_model.pkl")
    if not os.path.exists(model_path):
        print("Model not found!")
        return

    pipeline = joblib.load(model_path)
    preprocessor = TextPreprocessor()

    test_samples = [
        {
            "text": "The government has announced a new tax break for small businesses to stimulate economic growth starting next month.",
            "expected": "Real"
        },
        {
            "text": "Secret documents reveal that the moon is actually made of green cheese and NASA has been hiding the truth for decades.",
            "expected": "Fake"
        },
        {
            "text": "Scientists discover a new species of deep-sea jellyfish that glows in the dark and has 20 tentacles.",
            "expected": "Real"
        },
        {
            "text": "Breaking: Local man discovers that drinking orange juice gives you the ability to fly through walls instantly.",
            "expected": "Fake"
        }
    ]

    print(f"{'Sample Text':<60} | {'Expected':<10} | {'Predicted':<10} | {'Conf':<6}")
    print("-" * 95)

    import numpy as np
    def sigmoid(x):
        return 1 / (1 + np.exp(-x))

    for sample in test_samples:
        clean_text = preprocessor.clean_text(sample['text'])
        prediction = pipeline.predict([clean_text])[0]
        
        try:
            scores = pipeline.decision_function([clean_text])[0]
            prob_fake = sigmoid(scores)
            prob_real = 1 - prob_fake
            confidence = max(prob_real, prob_fake)
        except:
            confidence = 1.0
        
        print(f"{sample['text'][:57]}... | {sample['expected']:<10} | {prediction:<10} | {confidence:.2f}")

if __name__ == "__main__":
    test_model()

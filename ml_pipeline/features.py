import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from textstat import flesch_reading_ease
from nltk.sentiment.vader import SentimentIntensityAnalyzer
import nltk

try:
    nltk.data.find('sentiment/vader_lexicon')
except LookupError:
    nltk.download('vader_lexicon')

class FeatureEngineer:
    def __init__(self):
        self.tfidf_vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 3))
        self.sid = SentimentIntensityAnalyzer()
        self.is_fitted = False

    def fit_tfidf(self, corpus):
        """Fits the TF-IDF vectorizer on a corpus of text."""
        self.tfidf_vectorizer.fit(corpus)
        self.is_fitted = True

    def extract_linguistic_features(self, text: str) -> dict:
        """Extracts linguistic and psychological features."""
        
        # Sentiment
        ss = self.sid.polarity_scores(text)
        
        # Readability
        readability = flesch_reading_ease(text)
        
        # Basic Stats
        words = text.split()
        word_count = len(words)
        avg_word_len = sum(len(w) for w in words) / word_count if word_count > 0 else 0
        
        # Capitalization Ratio (before full cleaning/lowercasing usually, but generic here)
        # Note: Input text here is expected to be relatively raw for these features
        caps_ratio = sum(1 for c in text if c.isupper()) / len(text) if len(text) > 0 else 0
        
        return {
            "sentiment_neg": ss['neg'],
            "sentiment_neu": ss['neu'],
            "sentiment_pos": ss['pos'],
            "sentiment_compound": ss['compound'],
            "readability_score": readability,
            "word_count": word_count,
            "avg_word_curr": avg_word_len,
            "caps_ratio": caps_ratio
        }

    def transform(self, texts, linguistic_only=False):
        """
        Transforms texts into feature vectors.
        Returns a combined feature set (TF-IDF + Linguistic) or just TF-IDF depending on needs.
        Example simplified return for now.
        """
        linguistic_feats = [self.extract_linguistic_features(t) for t in texts]
        df_linguistic = pd.DataFrame(linguistic_feats)
        
        if linguistic_only:
            return df_linguistic
            
        if not self.is_fitted:
            raise ValueError("TF-IDF vectorizer must be fitted before transform.")
            
        tfidf_matrix = self.tfidf_vectorizer.transform(texts)
        # In a real pipeline, we would concat these. For simplicity in this demo, 
        # we might return them separately or work with just TF-IDF for the baseline.
        
        return tfidf_matrix, df_linguistic

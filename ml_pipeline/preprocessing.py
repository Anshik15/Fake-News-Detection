import re
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
import string

# Download necessary NLTK data
try:
    nltk.data.find('tokenizers/punkt')
    nltk.data.find('corpora/stopwords')
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('punkt')
    nltk.download('stopwords')
    nltk.download('wordnet')
    nltk.download('omw-1.4')
    nltk.download('punkt_tab')

class TextPreprocessor:
    def __init__(self):
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words('english'))
        
    def clean_text(self, text: str) -> str:
        """
        Cleans the input text by:
        1. Converting to lowercase
        2. Removing HTML tags
        3. Removing URLs
        4. Removing Mentions and Hashtags
        5. Removing punctuation and special characters
        6. Removing extra whitespace
        """
        if not isinstance(text, str):
            return ""
            
        # 1. Convert to lowercase
        text = text.lower()
        
        # 2. Remove HTML tags
        text = re.sub(r'<.*?>', '', text)
        
        # 3. Remove URLs
        text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
        
        # 4. Remove Mentions (@user) and Hashtags (#tag)
        text = re.sub(r'@\w+|#\w+', '', text)
        
        # 5. Remove punctuation and special characters
        # Keep only alphanumeric and whitespace
        text = re.sub(r'[^a-z0-9\s]', '', text)
        
        # 6. Remove extra whitespace
        text = re.sub(r'\s+', ' ', text).strip()
        
        return text

    def preprocess(self, text: str) -> str:
        """
        Full preprocessing pipeline including lemmatization and stopword removal.
        """
        cleaned_text = self.clean_text(text)
        tokens = cleaned_text.split()
        
        # Only lemmatize and remove stopwords if the word is long enough
        # to avoid losing too much context in short news headlines
        processed_tokens = [
            self.lemmatizer.lemmatize(word) 
            for word in tokens 
            if word not in self.stop_words and len(word) > 2
        ]
        
        return " ".join(processed_tokens)

if __name__ == "__main__":
    # Test
    preprocessor = TextPreprocessor()
    sample = "Breaking News: Aliens have landed in New York!!! Check it out at http://fake.com <div>HTML</div>"
    print(f"Original: {sample}")
    print(f"Processed: {preprocessor.preprocess(sample)}")

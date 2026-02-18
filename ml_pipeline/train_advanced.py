import torch
from torch.utils.data import Dataset, DataLoader
from transformers import DistilBertTokenizer, DistilBertForSequenceClassification, AdamW
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import pandas as pd
import numpy as np
import os
import joblib

# Check for GPU
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print(f"Using device: {device}")

class NewsDataset(Dataset):
    def __init__(self, texts, labels, tokenizer, max_len=512):
        self.texts = texts
        self.labels = labels
        self.tokenizer = tokenizer
        self.max_len = max_len

    def __len__(self):
        return len(self.texts)

    def __getitem__(self, idx):
        text = str(self.texts[idx])
        label = self.labels[idx]

        encoding = self.tokenizer.encode_plus(
            text,
            add_special_tokens=True,
            max_length=self.max_len,
            return_token_type_ids=False,
            padding='max_length',
            truncation=True,
            return_attention_mask=True,
            return_tensors='pt',
        )

        return {
            'text': text,
            'input_ids': encoding['input_ids'].flatten(),
            'attention_mask': encoding['attention_mask'].flatten(),
            'labels': torch.tensor(label, dtype=torch.long)
        }

def train_advanced_model(data_path="ml_pipeline/welfake.csv", epochs=3, batch_size=8):
    print("Initializing Advanced Model Training (DistilBERT)...")
    
    # 1. Load Data
    if os.path.exists(data_path):
        print(f"Loading dataset from {data_path}...")
        df = pd.read_csv(data_path)
        df = df.dropna(subset=['text', 'title'])
        df['combined_text'] = df['title'] + " " + df['text']
        # WELFake: 0=Real, 1=Fake
        df['label'] = df['label'].astype(int)
    else:
        print(f"Dataset {data_path} not found. Using fallback dummy data.")
        data = {
            'text': [
                "This is a real news article about the economy.",
                "Aliens have landed and they are eating pizza.",
                "The president signed a new bill today.",
                "5G towers are controlling your thoughts with radio waves.",
                "Stock market rally continues as tech sector booms."
            ] * 10,
            'label': [0, 1, 0, 1, 0] * 10
        }
        df = pd.DataFrame(data)
        df['combined_text'] = df['text']

    # Subsample for local training if it's too large
    if len(df) > 5000:
        print("Subsampling 5,000 rows for DistilBERT training (performance reasons).")
        df = df.sample(5000, random_state=42)

    # 2. Split
    train_texts, val_texts, train_labels, val_labels = train_test_split(
        df['combined_text'].to_numpy(), df['label'].to_numpy(), test_size=0.2, random_state=42
    )


    # 3. Tokenizer & Dataset
    tokenizer = DistilBertTokenizer.from_pretrained('distilbert-base-uncased')
    train_dataset = NewsDataset(train_texts, train_labels, tokenizer)
    val_dataset = NewsDataset(val_texts, val_labels, tokenizer)

    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=batch_size)

    # 4. Model
    model = DistilBertForSequenceClassification.from_pretrained(
        'distilbert-base-uncased', num_labels=2
    )
    model.to(device)

    # 5. Training Loop
    optimizer = AdamW(model.parameters(), lr=2e-5)

    for epoch in range(epochs):
        print(f"Epoch {epoch + 1}/{epochs}")
        model.train()
        total_loss = 0
        
        for batch in train_loader:
            input_ids = batch['input_ids'].to(device)
            attention_mask = batch['attention_mask'].to(device)
            labels = batch['labels'].to(device)

            model.zero_grad()
            outputs = model(input_ids, attention_mask=attention_mask, labels=labels)
            loss = outputs.loss
            total_loss += loss.item()
            
            loss.backward()
            optimizer.step()
        
        print(f"Average train loss: {total_loss / len(train_loader)}")

    # 6. Evaluation
    model.eval()
    predictions = []
    real_values = []

    with torch.no_grad():
        for batch in val_loader:
            input_ids = batch['input_ids'].to(device)
            attention_mask = batch['attention_mask'].to(device)
            labels = batch['labels'].to(device)

            outputs = model(input_ids, attention_mask=attention_mask)
            _, preds = torch.max(outputs.logits, dim=1)

            predictions.extend(preds.cpu().tolist())
            real_values.extend(labels.cpu().tolist())

    print(f"Validation Accuracy: {accuracy_score(real_values, predictions)}")
    
    # 7. Save
    save_path = os.path.join("saved_models", "distilbert_fake_news")
    if not os.path.exists(save_path):
        os.makedirs(save_path)
    
    model.save_pretrained(save_path)
    tokenizer.save_pretrained(save_path)
    print(f"Model saved to {save_path}")

if __name__ == "__main__":
    train_advanced_model()

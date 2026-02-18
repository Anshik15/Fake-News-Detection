from pydantic import BaseModel, HttpUrl
from typing import List, Optional, Dict, Any

class NewsRequest(BaseModel):
    text: Optional[str] = None
    url: Optional[str] = None
    language: str = "en"

    class Config:
        json_schema_extra = {
            "example": {
                "text": "Aliens have landed in Central Park and are distributing free pizza.",
                "url": ""
            }
        }

class Explanation(BaseModel):
    method: str
    top_keywords: List[Dict[str, Any]]
    summary: str
    token_scores: Optional[List[Dict[str, Any]]] = None

class PredictionResponse(BaseModel):
    prediction: str
    confidence_score: float
    class_probabilities: Dict[str, float]
    risk_level: str
    explanation: Optional[Explanation] = None

class ErrorResponse(BaseModel):
    detail: str

class UserCreate(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    created_at: Any

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

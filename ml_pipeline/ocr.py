import pytesseract
from PIL import Image
import sys
import os

# NOTE: Tesseract-OCR must be installed on the system.
# Windows default path: C:\Program Files\Tesseract-OCR\tesseract.exe
# Users may need to update this path or add it to their PATH environment variable.

# Attempt to set common Windows paths if not in PATH
possible_paths = [
    r"C:\Program Files\Tesseract-OCR\tesseract.exe",
    r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe", 
    r"C:\Users\ANSHIK\AppData\Local\Tesseract-OCR\tesseract.exe"
]

found_path = False
for path in possible_paths:
    if os.path.exists(path):
        pytesseract.pytesseract.tesseract_cmd = path
        found_path = True
        break

class OCRProcessor:
    def __init__(self):
        pass

    def extract_text(self, image_path: str) -> str:
        """
        Extracts text from an image file.
        """
        try:
            if not os.path.exists(image_path):
                return "Error: Image file not found."
            
            img = Image.open(image_path)
            text = pytesseract.image_to_string(img)
            return text
        except Exception as e:
            return f"Error extracting text: {str(e)}"

    def extract_from_bytes(self, image_bytes) -> str:
        """
        Extracts text from image bytes (useful for API uploads).
        """
        try:
            from io import BytesIO
            img = Image.open(BytesIO(image_bytes))
            text = pytesseract.image_to_string(img)
            return text
        except Exception as e:
            return f"Error extracting text: {str(e)}"

if __name__ == "__main__":
    # Test stub
    print("OCR Module Initialized.")
    if found_path:
        print(f"Tesseract found at: {pytesseract.pytesseract.tesseract_cmd}")
    else:
        print("Warning: Tesseract executable not found in common paths. Ensure it is in your PATH.")

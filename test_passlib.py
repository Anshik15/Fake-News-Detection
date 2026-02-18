from passlib.context import CryptContext
import sys

try:
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    password = "testpassword"
    print(f"Attempting to hash '{password}'...")
    hashed = pwd_context.hash(password)
    print(f"Hashed: {hashed}")
    
    print(f"Verifying...")
    match = pwd_context.verify(password, hashed)
    print(f"Match: {match}")
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()

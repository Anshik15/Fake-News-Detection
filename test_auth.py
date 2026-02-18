import requests

API_URL = "http://127.0.0.1:8000"

def test_auth():
    # 1. Register
    reg_data = {"username": "test_bot", "password": "securepassword123"}
    print(f"Registering {reg_data['username']}...")
    try:
        response = requests.post(f"{API_URL}/auth/register", json=reg_data)
        print(f"Register Response: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"Register Error: {e}")

    # 2. Login
    login_data = {"username": "test_bot", "password": "securepassword123"}
    print(f"Logging in {login_data['username']}...")
    try:
        response = requests.post(f"{API_URL}/auth/login", json=login_data)
        print(f"Login Response: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"Login Error: {e}")

if __name__ == "__main__":
    test_auth()

import sqlite3
import os

db_path = "truthlens.db"
if not os.path.exists(db_path):
    print(f"Database {db_path} not found.")
else:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id, username FROM users")
        users = cursor.fetchall()
        print("Users in database:")
        for user in users:
            print(f"ID: {user[0]}, Username: {user[1]}")
    except sqlite3.OperationalError as e:
        print(f"Error: {e}")
    finally:
        conn.close()

import pymysql
from config import DB_CONFIG

def get_connection():
    """Create a new DB connection"""
    return pymysql.connect(
        host=DB_CONFIG["host"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        database=DB_CONFIG["database"],
        cursorclass=pymysql.cursors.DictCursor
    )


def create_tables():
    """Create all necessary tables"""
    connection = get_connection()
    cursor = connection.cursor()

    # --- USERS TABLE ---
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL
    )
    """)

    # --- SUBJECTS TABLE ---
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS subjects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        teacher_name VARCHAR(100) NOT NULL,
        time Date NOT NULL,
        status VARCHAR(100) NOT NULL
    )
    """)


    connection.commit()
    cursor.close()
    connection.close()
    print("All tables created successfully!")


def get_user(email):
    """Fetch a user by email"""
    connection = get_connection()
    try:
        with connection.cursor() as cursor:
            sql = "SELECT * FROM users WHERE email=%s"
            cursor.execute(sql, (email))
            user = cursor.fetchone()
    finally:
        connection.close()
    return user


def get_all_subjects():
    """Fetch all subjects"""
    connection = get_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT * FROM subjects")
            return cursor.fetchall()
    finally:
        connection.close()

if __name__ == "__main__":
    create_tables()
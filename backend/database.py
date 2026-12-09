import os
from pymongo import MongoClient
from pymongo.server_api import ServerApi
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")

if not MONGODB_URL:
    raise ValueError("MONGODB_URL is missing. Check your .env file.")

client = MongoClient(
    MONGODB_URL,
    server_api=ServerApi("1"),
    serverSelectionTimeoutMS=5000
)

db = client["smartlib360"]


def get_database():
    return db


def check_database_connection():
    try:
        client.admin.command("ping")
        return True
    except Exception as error:
        print("MongoDB connection failed:", error)
        return False


# Existing collections
students_collection = db["students"]
books_collection = db["books"]
book_copies_collection = db["book_copies"]
transactions_collection = db["transactions"]
search_history_collection = db["search_history"]
librarians_collection = db["librarians"]

# New collections
branches_collection = db["branches"]
racks_collection = db["racks"]
bookmarks_collection = db["bookmarks"]
reading_history_collection = db["reading_history"]
ai_chat_history_collection = db["ai_chat_history"]
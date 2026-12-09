
from database import db

collections = [
    "students",
    "books",
    "book_copies",
    "transactions",
    "search_history",
    "librarians"
]

existing_collections = db.list_collection_names()

for collection in collections:
    if collection not in existing_collections:
        db.create_collection(collection)
        print(collection, "created successfully")
    else:
        print(collection, "already exists")

print("All SmartLib 360 collections are ready!")

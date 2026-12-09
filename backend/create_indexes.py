from database import (
    students_collection,
    books_collection,
    book_copies_collection,
    transactions_collection,
    search_history_collection,
    librarians_collection,
    branches_collection,
    racks_collection,
    bookmarks_collection,
    reading_history_collection,
    ai_chat_history_collection
)


def create_index_if_missing(collection, keys, unique=False):
    existing_indexes = collection.index_information()

    for index in existing_indexes.values():
        if index["key"] == keys:
            print(f"Already exists: {collection.name} - {keys}")
            return

    collection.create_index(keys, unique=unique)
    print(f"Created: {collection.name} - {keys}")


# Student indexes
create_index_if_missing(students_collection, [("student_id", 1)], unique=True)
create_index_if_missing(students_collection, [("email", 1)], unique=True)

# Book indexes
create_index_if_missing(books_collection, [("isbn", 1)], unique=True)
create_index_if_missing(books_collection, [("title", 1)])
create_index_if_missing(books_collection, [("author", 1)])

# Book copy indexes
create_index_if_missing(book_copies_collection, [("accession_number", 1)], unique=True)
create_index_if_missing(book_copies_collection, [("book_id", 1)])
create_index_if_missing(book_copies_collection, [("branch_id", 1)])
create_index_if_missing(book_copies_collection, [("rack_id", 1)])

# Transaction indexes
create_index_if_missing(transactions_collection, [("student_id", 1)])
create_index_if_missing(transactions_collection, [("book_copy_id", 1)])
create_index_if_missing(transactions_collection, [("status", 1)])
create_index_if_missing(transactions_collection, [("due_date", 1)])

# Search history indexes
create_index_if_missing(search_history_collection, [("student_id", 1)])
create_index_if_missing(search_history_collection, [("searched_at", 1)])

# Librarian indexes
create_index_if_missing(librarians_collection, [("email", 1)], unique=True)

# Branch indexes
create_index_if_missing(branches_collection, [("branch_name", 1)], unique=True)

# Rack indexes
create_index_if_missing(racks_collection, [("branch_id", 1)])
create_index_if_missing(racks_collection, [("rack_name", 1), ("branch_id", 1)], unique=True)

# Bookmark indexes
create_index_if_missing(
    bookmarks_collection,
    [("student_id", 1), ("book_id", 1)],
    unique=True
)

# Reading history indexes
create_index_if_missing(reading_history_collection, [("student_id", 1)])
create_index_if_missing(reading_history_collection, [("viewed_at", -1)])

# AI chat indexes
create_index_if_missing(
    ai_chat_history_collection,
    [("student_id", 1), ("session_id", 1), ("created_at", 1)]
)

print("\nSmartLib 360 database indexes checked successfully!")
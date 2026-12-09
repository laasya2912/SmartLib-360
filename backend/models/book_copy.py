from sqlalchemy import Column, Integer, String, ForeignKey
from database import Base


class BookCopy(Base):
    __tablename__ = "book_copies"

    id = Column(Integer, primary_key=True, index=True)
    book_id = Column(Integer, ForeignKey("books.id"), nullable=False)
    accession_number = Column(String(50), unique=True, nullable=False)
    floor = Column(String(30))
    rack = Column(String(30))
    shelf = Column(String(30))
    status = Column(String(20), default="available", nullable=False)
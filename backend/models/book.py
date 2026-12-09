from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from database import Base


class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    isbn = Column(String(20), unique=True, index=True)
    title = Column(String(200), nullable=False, index=True)
    author = Column(String(150), nullable=False)
    publisher = Column(String(150))
    category = Column(String(100), index=True)
    description = Column(Text)
    keywords = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import check_database_connection

from routers.student_router import router as student_router
from routers.book_router import router as book_router
from routers.book_copy_router import router as book_copy_router
from routers.transaction_router import router as transaction_router
from routers.search_history_router import router as search_history_router
from routers.librarian_router import router as librarian_router
from routers.profile_router import router as profile_router
from routers.recommendation_router import router as recommendation_router
from routers.analytics_router import router as analytics_router
from routers.navigation_router import router as navigation_router
from routers.branch_router import router as branch_router
from routers.rack_router import router as rack_router
from routers.bookmark_router import router as bookmark_router
from routers.reading_history_router import router as reading_history_router
from routers.ai_chat_router import router as ai_chat_router
from routers.voice_router import router as voice_router


app = FastAPI(
    title="SmartLib 360",
    description="AI-Powered Voice-Enabled Smart Library Management and Navigation System",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(student_router)
app.include_router(book_router)
app.include_router(book_copy_router)
app.include_router(transaction_router)
app.include_router(search_history_router)
app.include_router(librarian_router)
app.include_router(profile_router)
app.include_router(recommendation_router)
app.include_router(analytics_router)
app.include_router(navigation_router)
app.include_router(branch_router)
app.include_router(rack_router)
app.include_router(bookmark_router)
app.include_router(reading_history_router)
app.include_router(ai_chat_router)
app.include_router(voice_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to SmartLib 360 API",
        "status": "Running"
    }


@app.get("/database-status")
def database_status():
    connected = check_database_connection()

    return {
        "database": "MongoDB Atlas",
        "status": "Connected" if connected else "Disconnected"
    }
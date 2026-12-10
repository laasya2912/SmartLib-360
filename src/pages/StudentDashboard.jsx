
import { Html5Qrcode } from "html5-qrcode";
import { apiRequest } from "../api";
import Library3D from "../components/Library3D";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  LayoutDashboard,
  Compass,
  BookMarked,
  History,
  Settings,
  Bell,
  Search,
  Bookmark,
  ArrowRight,
  Menu,
  X,
  LogOut,
  Library,
  GraduationCap,
  ChevronDown,
  Filter,
  Newspaper,
  UserRound,
  BookmarkCheck,
  QrCode,
  MessageCircle,
  Mic,
  Plus,
  Send,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./StudentDashboard.css";

// MAGAZINES COLLECTION
const magazines = [
  {
    id: 1,
    title: "IEEE Spectrum",
    category: "Engineering & Technology",
    description: "Technology, engineering and innovation.",
    color: "#8795A5",
  },
  {
    id: 2,
    title: "ACM Communications",
    category: "Computer Science",
    description: "Computing research and professional insights.",
    color: "#9C8299",
  },
  {
    id: 3,
    title: "National Geographic",
    category: "Science & Environment",
    description: "Science, nature and exploration.",
    color: "#B28B65",
  },
  {
    id: 4,
    title: "Scientific American",
    category: "Science",
    description: "Scientific discoveries and research.",
    color: "#A5AD91",
  },
  {
    id: 5,
    title: "Science News",
    category: "Research & Science",
    description: "Recent developments across scientific fields.",
    color: "#8795A5",
  },
  {
    id: 6,
    title: "Electronics For You",
    category: "Electronics",
    description: "Electronics projects and industry updates.",
    color: "#B28B65",
  },
];

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Explore Books", icon: Compass },
  { label: "Browse Books", icon: Library },
  { label: "My Books", icon: BookMarked },
  { label: "Bookmarks", icon: Bookmark },
  { label: "Reading History", icon: History },
  { label: "Scan QR", icon: QrCode },
];

const branches = [
  "All Departments",
  "CSE",
  "AIML",
  "IT",
  "ECE",
  "EEE",
  "Mechanical",
  "Civil",
  "Common",
];

// QR CAMERA SCANNER
function QrCameraScanner({ onDetected, onError }) {
  useEffect(() => {
    const scanner = new Html5Qrcode("smartlib-qr-reader");
    let hasScanned = false;

    scanner
      .start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        async (decodedText) => {
          if (hasScanned) return;

          hasScanned = true;

          try {
            await scanner.stop();
            await scanner.clear();
          } catch (error) {
            console.error("Scanner cleanup error:", error);
          }

          onDetected(decodedText);
        },
        () => {}
      )
      .catch((error) => {
        onError(
          "Unable to access the camera. Please allow camera permission and try again."
        );
        console.error("Camera error:", error);
      });

    return () => {
      if (scanner.isScanning) {
        scanner
          .stop()
          .then(() => scanner.clear())
          .catch(() => {});
      }
    };
  }, [onDetected, onError]);

  return <div id="smartlib-qr-reader" />;
}

function StudentDashboard() {
  const [studentName] = useState(
    () => localStorage.getItem("studentName") || "Student"
  );

  const studentInitials = studentName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // AI ASSISTANT STATES
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiMessages, setAiMessages] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSessionId, setAiSessionId] = useState(null);
  const [aiHistory, setAiHistory] = useState([]);
  const [aiHistoryLoading, setAiHistoryLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // DASHBOARD STATES
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [selectedBranch, setSelectedBranch] =
    useState("All Departments");
  const [selectedSubject, setSelectedSubject] =
    useState("All Subjects");

  const [savedBooks, setSavedBooks] = useState([]);
  const [readingHistory, setReadingHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [booksError, setBooksError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);

  // QR SCANNER STATES
  const [scannedCopy, setScannedCopy] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState("");
  const [scannedQrText, setScannedQrText] = useState("");
  const [qrActionLoading, setQrActionLoading] = useState(false);
  const [qrActionMessage, setQrActionMessage] = useState("");
  const addToReadingHistory = async (bookId) => {
  try {
    await apiRequest("/api/reading-history/", {
      method: "POST",
      body: JSON.stringify({
        book_id: String(bookId),
      }),
    });

    const data = await apiRequest("/api/reading-history/");
    setReadingHistory(data);
  } catch (error) {
    console.error("Failed to save reading history:", error.message);
  }
};

  // SAMPLE BORROWED BOOKS
  const [myBooks, setMyBooks] = useState([
    {
      title: "Clean Code",
      author: "Robert C. Martin",
      progress: 45,
      due: "15 December 2026",
      status: "Reading",
    },
    {
      title: "Machine Learning",
      author: "To be updated",
      progress: 25,
      due: "18 December 2026",
      status: "Reading",
    },
  ]);

  // LOAD BOOKS
  useEffect(() => {
    const loadBooks = async () => {
      try {
        const data = await apiRequest("/api/books/");
        console.log("BOOKS FROM BACKEND:", data);
        console.table(
  data.map((book) => ({
    title: book.title,
    branch: book.branch,
    branch_id: book.branch_id,
    branch_name: book.branch_name,
    category: book.category,
  }))
);
        const formattedBooks = data.map((book, index) => ({
          ...book,
          id: String(book.id || book._id),
         branch: [
  "CSE",
  "AIML",
  "IT",
  "ECE",
  "EEE",
  "Mechanical",
  "Civil",
].includes(book.category)
  ? book.category
  : "Common",
subject: book.category || "General",
          color: [
            "#8795A5",
            "#A5AD91",
            "#B28B65",
            "#9C8299",
          ][index % 4],
        }));

        setBooks(formattedBooks);
      } catch (error) {
        setBooksError(error.message);
      } finally {
        setBooksLoading(false);
      }
    };

    loadBooks();
  }, []);

  // LOAD BOOKMARKS
  useEffect(() => {
    const loadBookmarks = async () => {
      try {
        const data = await apiRequest("/api/bookmarks/");

        setSavedBooks(
          data.map((bookmark) => String(bookmark.book_id))
        );
      } catch (error) {
        console.error(
          "Failed to load bookmarks:",
          error.message
        );
      }
    };

    loadBookmarks();
  }, []);

  // LOAD READING HISTORY
  useEffect(() => {
    const loadReadingHistory = async () => {
      try {
        setHistoryLoading(true);

        const data = await apiRequest("/api/reading-history/");

        setReadingHistory(data);
      } catch (error) {
        console.error(
          "Failed to load reading history:",
          error.message
        );
      } finally {
        setHistoryLoading(false);
      }
    };

    loadReadingHistory();
  }, []);

  // LOAD AI CHAT HISTORY
  const loadAIHistory = async () => {
    try {
      setAiHistoryLoading(true);

      const data = await apiRequest("/api/ai/history");

      setAiHistory(data.history || []);
    } catch (error) {
      console.error(
        "Failed to load AI history:",
        error.message
      );
    } finally {
      setAiHistoryLoading(false);
    }
  };

  // AI CHAT REQUEST
  const handleAskAI = async () => {
    const question = aiQuestion.trim();

    if (!question || aiLoading) return;

    setAiMessages((previous) => [
      ...previous,
      {
        role: "user",
        message: question,
      },
    ]);

    setAiQuestion("");
    setAiLoading(true);

    try {
      const data = await apiRequest("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: question,
          ...(aiSessionId
            ? { session_id: aiSessionId }
            : {}),
        }),
      });

      setAiSessionId(data.session_id);

      setAiMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          message: data.answer,
          recommendedBooks: data.recommended_books || [],
        },
      ]);

      await loadAIHistory();
    } catch (error) {
      setAiMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          message:
            error.message ||
            "Unable to connect to the AI assistant. Please try again.",
          recommendedBooks: [],
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // START NEW CHAT
  const startNewAIChat = () => {
    setAiSessionId(null);
    setAiMessages([]);
    setAiQuestion("");
  };

  // OPEN PREVIOUS CHAT
  const openAIHistoryChat = (sessionId) => {
    const messages = aiHistory
      .filter((item) => item.session_id === sessionId)
      .map((item) => ({
        role: item.role,
        message: item.message,
        recommendedBooks: [],
      }));

    setAiSessionId(sessionId);
    setAiMessages(messages);
    setAiQuestion("");
  };

  // LOAD HISTORY WHEN OPENING AI ASSISTANT
  useEffect(() => {
    if (activeMenu === "Explore Books") {
      loadAIHistory();
    }
  }, [activeMenu]);

  // VOICE INPUT
  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Voice input is not supported in this browser. Please use Google Chrome."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript =
        event.results[0][0].transcript;

      setAiQuestion(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      alert(
        "Could not recognize your voice. Please try again."
      );
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // HANDLE QR SCAN
  const handleQrDetected = useCallback(async (decodedText) => {
    setScannedQrText(decodedText);
    setScanLoading(true);
    setScanError("");
    setScannedCopy(null);
    setQrActionMessage("");

    try {
      const data = await apiRequest(
        `/api/book-copies/scan/${encodeURIComponent(decodedText)}`
      );

      setScannedCopy(data);
    } catch (error) {
      setScanError(
        error.message || "Unable to find this book copy."
      );
    } finally {
      setScanLoading(false);
    }
  }, []);

  // ISSUE BOOK USING SCANNED QR CODE
  const handleIssueBook = async () => {
    const studentId = localStorage.getItem("studentId");

    if (!studentId) {
      setQrActionMessage(
        "Student ID not found. Please log in again."
      );
      return;
    }

    if (!scannedCopy?.book_copy_id) {
      setQrActionMessage(
        "Book copy information is missing."
      );
      return;
    }

    if (scannedCopy.status !== "available") {
      setQrActionMessage(
        "This book is not available for issue."
      );
      return;
    }

    setQrActionLoading(true);
    setQrActionMessage("");

    try {
      await apiRequest("/api/borrow/issue", {
        method: "POST",
        body: JSON.stringify({
          student_id: studentId,
          book_copy_id: scannedCopy.book_copy_id,
        }),
      });

      setScannedCopy((previous) => ({
        ...previous,
        status: "issued",
      }));

      setQrActionMessage(
        "Book issued successfully!"
      );
    } catch (error) {
      setQrActionMessage(
        error.message || "Unable to issue this book."
      );
    } finally {
      setQrActionLoading(false);
    }
  };

  // TOGGLE BOOKMARK
  const toggleBookmark = async (book) => {
    try {
      const bookId = String(book.id || book._id);

      const isSaved = savedBooks.includes(bookId);

      if (isSaved) {
        await apiRequest(`/api/bookmarks/${bookId}`, {
          method: "DELETE",
        });

        setSavedBooks((previous) =>
          previous.filter((id) => id !== bookId)
        );
      } else {
        await apiRequest("/api/bookmarks/", {
          method: "POST",
          body: JSON.stringify({
            book_id: bookId,
          }),
        });

        setSavedBooks((previous) => [
          ...previous,
          bookId,
        ]);
      }
    } catch (error) {
      alert(error.message);
    }
  };

  // OPEN RECOMMENDED BOOK DETAILS
    // OPEN RECOMMENDED BOOK DETAILS
  const openRecommendedBook = (recommendedBook) => {
    const selected = books.find(
      (item) =>
        String(item.id || item._id) ===
        String(recommendedBook.id)
    );

    if (selected) {
      setSelectedBook(selected);
      addToReadingHistory(selected.id);
      return;
    }

    const bookToOpen = {
      ...recommendedBook,
      id: String(recommendedBook.id),
      branch: recommendedBook.branch || "Common",
      subject: recommendedBook.category || "General",
      color: "#8795A5",
    };

    setSelectedBook(bookToOpen);
    addToReadingHistory(bookToOpen.id);
  };

  // FILTER SUBJECTS

  // FILTER SUBJECTS
  const subjects = useMemo(() => {
  const branchBooks =
    selectedBranch === "All Departments"
      ? books
      : books.filter((book) => book.branch === selectedBranch);

  return [
    "All Subjects",
    ...new Set(branchBooks.map((book) => book.subject)),
  ];
}, [selectedBranch, books]);
  // FILTER BOOKS
  const displayedBooks = useMemo(() => {
    let result = [...books];

    if (activeMenu === "Bookmarks") {
      result = result.filter((book) =>
        savedBooks.includes(String(book.id))
      );
    }

    if (activeMenu === "Reading History") {
      const historyIds = readingHistory.map(
        (item) => String(item.book_id)
      );

      result = result.filter((book) =>
        historyIds.includes(String(book.id))
      );
    }

    if (activeMenu === "Browse Books") {
      if (selectedBranch !== "All Departments") {
        result = result.filter(
          (book) => book.branch === selectedBranch
        );
      }

      if (selectedSubject !== "All Subjects") {
        result = result.filter(
          (book) => book.subject === selectedSubject
        );
      }

      const query = search.toLowerCase().trim();

      if (query) {
        result = result.filter((book) =>
          `${book.title} ${book.author} ${book.branch} ${book.subject}`
            .toLowerCase()
            .includes(query)
        );
      }
    }

    return result;
  }, [
    books,
    activeMenu,
    search,
    selectedBranch,
    selectedSubject,
    savedBooks,
    readingHistory,
  ]);

  const displayedMagazines = magazines.filter(
    (magazine) =>
      `${magazine.title} ${magazine.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  // MENU NAVIGATION
  const handleMenu = (label) => {
    setActiveMenu(label);
    setSearch("");
    setSelectedBranch("All Departments");
    setSelectedSubject("All Subjects");
    setSelectedBook(null);
    setSidebarOpen(false);
  };

  const pageDescriptions = {
    "Browse Books":
      "Search and discover academic books across all engineering departments.",
    "My Books":
      "Your personal collection of borrowed and currently reading books.",
    Bookmarks: "Your saved books, all in one place.",
    "Reading History":
      "Return to books you have explored before.",
  };

  // GROUP CHAT HISTORY BY SESSION
  const aiHistorySessions = [
    ...new Set(
      aiHistory
        .map((item) => item.session_id)
        .filter(Boolean)
    ),
  ];

  // GET CHAT TITLE
  const getSessionTitle = (sessionId) => {
    const firstQuestion = aiHistory.find(
      (item) =>
        item.session_id === sessionId &&
        item.role === "user"
    );

    const title =
      firstQuestion?.message || "New Chat";

    return title.length > 30
      ? `${title.substring(0, 30)}...`
      : title;
  };

  // BOOK CARDS
  const renderBookCards = () => (
    <>
      <div className="book-grid">
        {displayedBooks.map((book) => (
          <article
            className="dashboard-book-card"
            key={book.id}
          >
            <div
              className="dashboard-book-cover"
              style={{
                "--book-color": book.color,
              }}
            >
              <span className="book-tag">
                {book.branch}
              </span>

              <div className="book-cover-decoration">
                <BookOpen
                  size={34}
                  strokeWidth={1.2}
                />
              </div>

              <h3>{book.title}</h3>

              <span className="book-cover-author">
                {book.author}
              </span>

              <span className="cover-subject">
                {book.subject}
              </span>
            </div>

            <div className="dashboard-book-info">
              <div>
                <span>
                  {book.branch} / {book.subject}
                </span>

                <h3>{book.title}</h3>
                <p>{book.author}</p>
              </div>

              <button
                className={`bookmark-button ${
                  savedBooks.includes(String(book.id))
                    ? "book-saved"
                    : ""
                }`}
                onClick={() => toggleBookmark(book)}
                aria-label="Toggle bookmark"
              >
                <Bookmark
                  size={19}
                  fill={
                    savedBooks.includes(String(book.id))
                      ? "currentColor"
                      : "none"
                  }
                />
              </button>
            </div>

            <button
              className="book-view-button"
             onClick={() => {
  setSelectedBook(book);
  addToReadingHistory(book.id);
}}
            >
              View Details
              <ArrowRight size={15} />
            </button>
          </article>
        ))}
      </div>

      {displayedBooks.length === 0 && (
        <div className="empty-books">
          <Library size={36} />
          <h3>No books found</h3>
          <p>
            Try changing your search or department filter.
          </p>
        </div>
      )}
    </>
  );

  // MAIN DASHBOARD JSX
  return (
    <div className="dashboard-page">
      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <Link to="/" className="dashboard-logo">
          <span className="dashboard-logo-icon">
            <BookOpen size={23} />
          </span>

          <span>
            SMARTLIB<strong>360</strong>
          </span>
        </Link>

        <div className="sidebar-section-label">
          LIBRARY
        </div>

        <nav className="sidebar-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`sidebar-link ${
                  activeMenu === item.label ? "active" : ""
                }`}
                onClick={() => handleMenu(item.label)}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {activeMenu === item.label && (
                  <span className="active-indicator" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-section-label">
            PREFERENCES
          </div>

          <button
            className={`sidebar-link ${
              activeMenu === "Settings" ? "active" : ""
            }`}
            onClick={() => handleMenu("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-profile">
            <div className="profile-avatar">
              {studentInitials}
            </div>

            <div className="profile-details">
              <strong>{studentName}</strong>
              <span>Student Account</span>
            </div>

              
            </div>
          </div>
        </aside>

        {sidebarOpen && (
          <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            className="mobile-menu-button"
            onClick={() =>
              setSidebarOpen(!sidebarOpen)
            }
          >
            {sidebarOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

          <div className="topbar-breadcrumb">
            SMARTLIB360 <span>/</span>{" "}
            <strong>{activeMenu}</strong>
          </div>

          <div className="topbar-actions">
            <span className="topbar-greeting">
              Welcome, {studentName}
            </span>

            <button
              className="notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="topbar-avatar">
              {studentInitials}
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {/* DASHBOARD */}
          {activeMenu === "Dashboard" && (
            <section className="dashboard-home">
              <div className="dashboard-welcome">
                <div className="welcome-copy">
                  <p className="dashboard-eyebrow">
                    WELCOME BACK, {studentName.toUpperCase()}
                  </p>

                  <h1>
                    Knowledge begins <span>here.</span>
                  </h1>

                  <button
                    className="welcome-explore-button"
                    onClick={() =>
                      handleMenu("Explore Books")
                    }
                  >
                    Explore Library
                    <ArrowRight size={17} />
                  </button>
                </div>

                <div className="welcome-illustration floating-library">
                  <div className="book-orbit-glow" />

                  <div className="floating-book book-main">
                    <div className="book-spine" />
                    <BookOpen
                      size={58}
                      strokeWidth={1.2}
                    />
                    <span>SMARTLIB</span>
                    <small>KNOWLEDGE EDITION</small>
                  </div>

                  <div className="floating-book book-small book-one">
                    <BookOpen size={32} />
                    <span>AI & ML</span>
                  </div>

                  <div className="floating-book book-small book-two">
                    <BookOpen size={30} />
                    <span>CODING</span>
                  </div>

                  <div className="floating-book book-small book-three">
                    <BookOpen size={29} />
                    <span>SCIENCE</span>
                  </div>

                  <div className="floating-book book-small book-four">
                    <BookOpen size={28} />
                    <span>DESIGN</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* EXPLORE BOOKS AND AI ASSISTANT */}
          {activeMenu === "Explore Books" && (
            <section className="explore-3d-page">
              <Library3D />

              <div className="ai-library-section">
                <div className="ai-library-heading">
                  <span>
                    SMART LIBRARY ASSISTANT
                  </span>

                  <h2>
                    Find your next favourite book
                  </h2>

                  <p>
                    Ask a question and get intelligent book
                    recommendations.
                  </p>
                </div>

                <div className="ai-chat-layout">
                  {/* CHAT HISTORY SIDEBAR */}
                  <aside className="ai-history-panel">
                    <div className="ai-history-header">
                      <h3>Conversations</h3>

                      <button
                        type="button"
                        onClick={startNewAIChat}
                        title="Start a new chat"
                      >
                        <Plus size={17} />
                        New Chat
                      </button>
                    </div>

                    {aiHistoryLoading ? (
                      <p className="ai-history-empty">
                        Loading history...
                      </p>
                    ) : aiHistorySessions.length === 0 ? (
                      <p className="ai-history-empty">
                        Your previous conversations will
                        appear here.
                      </p>
                    ) : (
                      <div className="ai-history-list">
                        {aiHistorySessions.map(
                          (sessionId) => (
                            <button
                              type="button"
                              key={sessionId}
                              className={`ai-history-item ${
                                aiSessionId === sessionId
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() =>
                                openAIHistoryChat(sessionId)
                              }
                            >
                              <MessageCircle size={17} />

                              <span>
                                {getSessionTitle(sessionId)}
                              </span>
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </aside>

                  {/* CHAT WINDOW */}
                  <div className="ai-chat-box">
                    <div className="ai-chat-top">
                      <div className="ai-chat-top-avatar">
                        <BookOpen size={21} />
                      </div>

                      <div>
                        <h3>Library Assistant</h3>
                        <span>
                          SmartLib360 AI Assistant
                        </span>
                      </div>
                    </div>

                    {/* CHAT MESSAGES */}
                    <div className="ai-chat-messages">
                      {aiMessages.length === 0 && (
                        <div className="ai-chat-message assistant-message">
                          <div className="ai-avatar">
                            AI
                          </div>

                          <div className="ai-message-content">
                            <h4>
                              Hello! I'm your Library Assistant.
                            </h4>

                            <p>
                              Tell me what subject you're
                              interested in, or ask me to
                              recommend a book.
                            </p>

                            <p className="ai-suggestion">
                              Try: "Recommend books for
                              learning Python."
                            </p>
                          </div>
                        </div>
                      )}

                      {aiMessages.map((message, index) => (
                        <div
                          className={`ai-chat-message ${
                            message.role === "user"
                              ? "user-message"
                              : "assistant-message"
                          }`}
                          key={`${index}-${message.role}`}
                        >
                          <div className="ai-avatar">
                            {message.role === "user"
                              ? studentInitials
                              : "AI"}
                          </div>

                          <div className="ai-message-content">
                            <h4>
                              {message.role === "user"
                                ? "You"
                                : "Library Assistant"}
                            </h4>

                            <p>{message.message}</p>

                            {/* RECOMMENDED BOOKS */}
                            {message.role === "assistant" &&
                              message.recommendedBooks?.length > 0 && (
                                <div className="ai-recommended-books">
                                  <h4>
                                    Recommended Books
                                  </h4>

                                  {message.recommendedBooks.map(
                                    (book) => {
                                      const bookId = String(book.id);

                                      const isSaved =
                                        savedBooks.includes(bookId);

                                      return (
                                        <div
                                          className="ai-recommended-book"
                                          key={bookId}
                                        >
                                          <div className="ai-recommended-book-info">
                                            <h5>{book.title}</h5>

                                            <p>
                                              By{" "}
                                              {book.author ||
                                                "Unknown Author"}
                                            </p>

                                            <span>
                                              {book.category ||
                                                "General"}
                                            </span>

                                            {book.description && (
                                              <p>
                                                {book.description}
                                              </p>
                                            )}
                                          </div>

                                          <div className="ai-recommended-book-actions">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                openRecommendedBook(book)
                                              }
                                            >
                                              View Details
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() => {
                                                const selected =
                                                  books.find(
                                                    (item) =>
                                                      String(item.id) ===
                                                      bookId
                                                  );

                                                if (selected) {
                                                  toggleBookmark(selected);
                                                } else {
                                                  alert(
                                                    "This book is not available in the loaded catalogue."
                                                  );
                                                }
                                              }}
                                            >
                                              <Bookmark
                                                size={15}
                                                fill={
                                                  isSaved
                                                    ? "currentColor"
                                                    : "none"
                                                }
                                              />

                                              {isSaved
                                                ? "Bookmarked"
                                                : "Bookmark"}
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    }
                                  )}
                                </div>
                              )}
                          </div>
                        </div>
                      ))}

                      {aiLoading && (
                        <div className="ai-chat-message assistant-message">
                          <div className="ai-avatar">
                            AI
                          </div>

                          <div className="ai-message-content">
                            <h4>Library Assistant</h4>
                            <p className="ai-thinking">
                              Thinking...
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* CHAT INPUT */}
                    <div className="ai-chat-input">
                      <input
                        type="text"
                        placeholder={
                          isListening
                            ? "Listening to your voice..."
                            : "Ask me to recommend a book..."
                        }
                        value={aiQuestion}
                        disabled={aiLoading}
                        onChange={(e) =>
                          setAiQuestion(e.target.value)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleAskAI();
                          }
                        }}
                      />

                      <button
                        type="button"
                        className={`ai-mic-button ${
                          isListening ? "listening" : ""
                        }`}
                        onClick={handleVoiceInput}
                        disabled={aiLoading || isListening}
                        title="Voice input"
                      >
                        <Mic size={19} />
                      </button>

                      <button
                        type="button"
                        className="ai-send-button"
                        onClick={handleAskAI}
                        disabled={
                          aiLoading || !aiQuestion.trim()
                        }
                        title="Send question"
                      >
                        <Send size={18} />
                        <span>Send</span>
                      </button>
                    </div>

                    <p className="ai-input-note">
                      AI responses are based on your library
                      catalogue and general educational
                      knowledge.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* BROWSE BOOKS */}
          {activeMenu === "Browse Books" && (
            <section className="library-page browse-books-page">
              <div className="page-intro">
                <div>
                  <p className="section-eyebrow">
                    SMARTLIB360 / ACADEMIC RESOURCES
                  </p>

                  <h1>Browse Books</h1>

                  <p>
                    Discover textbooks and learning
                    resources across engineering disciplines.
                  </p>
                </div>

                <div className="page-intro-icon">
                  <GraduationCap size={32} />
                </div>
              </div>

              <div className="library-toolbar">
                <div className="dashboard-search">
                  <Search size={19} />

                  <input
                    type="text"
                    placeholder="Search books, authors or subjects..."
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
                  />
                </div>

                <div className="filter-select">
                  <Filter size={17} />

                  <select
                    value={selectedBranch}
                    onChange={(e) => {
                      setSelectedBranch(e.target.value);
                      setSelectedSubject("All Subjects");
                    }}
                  >
                    {branches.map((branch) => (
                      <option
                        key={branch}
                        value={branch}
                      >
                        {branch}
                      </option>
                    ))}
                  </select>

                  <ChevronDown size={15} />
                </div>

                <div className="filter-select">
                  <select
                    value={selectedSubject}
                    onChange={(e) =>
                      setSelectedSubject(e.target.value)
                    }
                  >
                    {subjects.map((subject) => (
                      <option
                        key={subject}
                        value={subject}
                      >
                        {subject}
                      </option>
                    ))}
                  </select>

                  <ChevronDown size={15} />
                </div>
              </div>

              <div className="collection-heading">
                <div>
                  <span className="section-eyebrow">
                    ACADEMIC RESOURCES
                  </span>

                  <h2>
                    {selectedBranch === "All Departments"
                      ? "Explore the collection"
                      : `${selectedBranch} collection`}
                  </h2>
                </div>

                <span className="book-count">
                  {displayedBooks.length} books
                </span>
              </div>

              {booksLoading ? (
                <p>Loading books...</p>
              ) : booksError ? (
                <p>{booksError}</p>
              ) : (
                renderBookCards()
              )}
            </section>
          )}

          {/* QR SCANNER */}
          {activeMenu === "Scan QR" && (
            <section className="library-page qr-scanner-page">
              <div className="page-intro">
                <div>
                  <p className="section-eyebrow">
                    SMARTLIB360 / SMART SCANNING
                  </p>

                  <h1>Scan Book QR Code</h1>

                  <p>
                    Scan the QR code attached to a physical library
                    book to view its details and location.
                  </p>
                </div>

                <div className="page-intro-icon">
                  <QrCode size={32} />
                </div>
              </div>

              {!scannedCopy && (
                <div className="qr-scanner-card">
                  <div className="qr-scanner-heading">
                    <QrCode size={28} />
                    <h2>Camera Scanner</h2>
                    <p>
                      Position the book's QR code inside the scanning
                      frame.
                    </p>
                  </div>

                  <QrCameraScanner
                    onDetected={handleQrDetected}
                    onError={setScanError}
                  />

                  {scanLoading && (
                    <p className="qr-status-message">
                      Fetching book details...
                    </p>
                  )}

                  {scanError && (
                    <p className="qr-error-message">
                      {scanError}
                    </p>
                  )}
                </div>
              )}

              {scannedCopy && (
                <div className="qr-result-card">
                  <div className="qr-result-heading">
                    <QrCode size={25} />
                    <h2>Book Details</h2>
                  </div>

                  <div className="qr-book-details">
                    <h3>{scannedCopy.title}</h3>

                    <p>
                      <strong>Author:</strong>{" "}
                      {scannedCopy.author}
                    </p>

                    <p>
                      <strong>Category:</strong>{" "}
                      {scannedCopy.category}
                    </p>

                    <p>
                      <strong>Accession Number:</strong>{" "}
                      {scannedCopy.accession_number}
                    </p>

                    <p>
                      <strong>Rack:</strong>{" "}
                      {scannedCopy.rack_name}
                    </p>

                    <p>
                      <strong>Shelf:</strong>{" "}
                      {scannedCopy.shelf}
                    </p>

                    <p>
                      <strong>Status:</strong>{" "}
                      <span
                        className={`qr-copy-status ${
                          scannedCopy.status === "available"
                            ? "available"
                            : "issued"
                        }`}
                      >
                        {scannedCopy.status}
                      </span>
                    </p>
                  </div>

                  {scannedCopy.status === "available" && (
                    <button
                      className="book-view-button"
                      onClick={handleIssueBook}
                      disabled={qrActionLoading}
                    >
                      {qrActionLoading
                        ? "Processing..."
                        : "Issue This Book"}
                    </button>
                  )}

                  {qrActionMessage && (
                    <p className="qr-status-message">
                      {qrActionMessage}
                    </p>
                  )}

                  <button
                    className="book-view-button"
                    onClick={() => {
                      setScannedCopy(null);
                      setScannedQrText("");
                      setScanError("");
                      setQrActionMessage("");
                      setQrActionLoading(false);
                    }}
                  >
                    <QrCode size={17} />
                    Scan Another Book
                  </button>
                </div>
              )}
            </section>
          )}

          {/* MY BOOKS */}
          {activeMenu === "My Books" && (
            <section className="library-page my-books-page">
              <div className="page-intro">
                <div>
                  <p className="section-eyebrow">
                    YOUR PERSONAL LIBRARY
                  </p>

                  <h1>My Books</h1>

                  <p>
                    Keep track of your borrowed books and
                    reading progress.
                  </p>
                </div>

                <div className="page-intro-icon">
                  <BookMarked size={32} />
                </div>
              </div>

              <div className="my-books-stats">
                <div className="my-books-stat">
                  <span>BOOKS BORROWED</span>
                  <h2>{myBooks.length}</h2>
                </div>

                <div className="my-books-stat">
                  <span>READING NOW</span>

                  <h2>
                    {
                      myBooks.filter(
                        (book) => book.status === "Reading"
                      ).length
                    }
                  </h2>
                </div>

                <div className="my-books-stat">
                  <span>COMPLETED</span>

                  <h2>
                    {
                      myBooks.filter(
                        (book) => book.progress === 100
                      ).length
                    }
                  </h2>
                </div>
              </div>

              <h2 className="my-books-heading">
                Currently Reading
              </h2>

              <div className="my-books-grid">
                {myBooks.map((book) => (
                  <article
                    className="my-reading-card"
                    key={book.title}
                  >
                    <div className="my-reading-cover">
                      <BookOpen size={38} />
                    </div>

                    <div className="my-reading-info">
                      <span className="section-eyebrow">
                        {book.status}
                      </span>

                      <h3>{book.title}</h3>
                      <p>{book.author}</p>

                      <div className="reading-progress-label">
                        <span>Reading progress</span>
                        <strong>{book.progress}%</strong>
                      </div>

                      <input
                        className="reading-progress-slider"
                        type="range"
                        min="0"
                        max="100"
                        value={book.progress}
                        onChange={(e) => {
                          const value = Number(
                            e.target.value
                          );

                          setMyBooks((prev) =>
                            prev.map((item) =>
                              item.title === book.title
                                ? {
                                    ...item,
                                    progress: value,
                                    status:
                                      value === 100
                                        ? "Completed"
                                        : "Reading",
                                  }
                                : item
                            )
                          );
                        }}
                      />

                      <div className="reading-progress-track">
                        <div
                          className="reading-progress-fill"
                          style={{
                            width: `${book.progress}%`,
                          }}
                        />
                      </div>

                      <p className="reading-due">
                        Due date: {book.due}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              <p className="my-books-demo-note">
                Sample borrowing records. Actual books and
                due dates will come from the backend.
              </p>
            </section>
          )}

          {/* BOOKMARKS AND READING HISTORY */}
          {["Bookmarks", "Reading History"].includes(
            activeMenu
          ) && (
            <section className="library-page">
              <div className="page-intro">
                <div>
                  <p className="section-eyebrow">
                    SMARTLIB360 / YOUR LIBRARY
                  </p>

                  <h1>{activeMenu}</h1>

                  <p>{pageDescriptions[activeMenu]}</p>
                </div>

                <div className="page-intro-icon">
                  {activeMenu === "Bookmarks" ? (
                    <BookmarkCheck size={30} />
                  ) : (
                    <History size={30} />
                  )}
                </div>
              </div>

              <div className="collection-heading">
                <div>
                  <span className="section-eyebrow">
                    YOUR COLLECTION
                  </span>

                  <h2>{activeMenu}</h2>
                </div>

                <span className="book-count">
                  {displayedBooks.length} books
                </span>
              </div>

              {activeMenu === "Reading History" &&
              historyLoading ? (
                <p>Loading reading history...</p>
              ) : (
                renderBookCards()
              )}
            </section>
          )}

          {/* MAGAZINES */}
          {activeMenu === "Magazines" && (
            <section className="library-page">
              <div className="page-intro">
                <div>
                  <p className="section-eyebrow">
                    BEYOND TEXTBOOKS
                  </p>

                  <h1>Magazines & Journals</h1>

                  <p>
                    Stay informed with science, research and
                    technology publications.
                  </p>
                </div>

                <div className="page-intro-icon">
                  <Newspaper size={32} />
                </div>
              </div>

              <div className="dashboard-search magazine-search">
                <Search size={19} />

                <input
                  placeholder="Search magazines..."
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                />
              </div>

              <div className="magazine-grid">
                {displayedMagazines.map((magazine) => (
                  <article
                    className="magazine-card"
                    key={magazine.id}
                  >
                    <div
                      className="magazine-cover"
                      style={{
                        "--book-color": magazine.color,
                      }}
                    >
                      <span>SMARTLIB360 EDITION</span>

                      <Newspaper
                        size={54}
                        strokeWidth={1.1}
                      />

                      <h2>{magazine.title}</h2>
                      <small>{magazine.category}</small>
                    </div>

                    <div className="magazine-info">
                      <span>{magazine.category}</span>

                      <h3>{magazine.title}</h3>

                      <p>{magazine.description}</p>

                      <button
                        className="book-view-button"
                        onClick={() =>
                          alert(
                            "Magazine access will be connected when licensed content is added."
                          )
                        }
                      >
                        View Magazine
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

{/* SETTINGS */}
{activeMenu === "Settings" && (
  <section className="library-page">
    <div className="page-intro">
      <div>
        <p className="section-eyebrow">
          ACCOUNT PREFERENCES
        </p>

        <h1>Settings</h1>

        <p>
          Manage your student library profile.
        </p>
      </div>

      <div className="page-intro-icon">
        <Settings size={32} />
      </div>
    </div>

    <div className="settings-card">
      <div className="settings-avatar">
        <UserRound size={35} />
      </div>

      <div>
        <span>STUDENT PROFILE</span>
        <h2>{studentName}</h2>
        <p>Student Account</p>
      </div>
    </div>

    <div className="settings-note">
      <strong>Account Information</strong>
      <p>
        Your account details are securely associated
        with your SmartLib360 student profile.
      </p>
    </div>

    <div className="settings-note">
      <strong>Logout Account</strong>
      <p>
        Sign out of your SmartLib360 student account
        securely.
      </p>

      <button
        className="logout-icon"
        title="Logout"
        onClick={() => {
          localStorage.removeItem("access_token");
          localStorage.removeItem("studentName");
          localStorage.removeItem("studentId");
          window.location.href = "/login";
        }}
      >
        <LogOut size={17} />
        Logout
      </button>
    </div>
  </section>
)}

          <footer className="dashboard-footer">
            <span>SMARTLIB360</span>
            <span>Discover. Learn. Grow.</span>
          </footer>
        </div>
      </main>

      {/* BOOK DETAILS POPUP */}
      {selectedBook && (
        <div
          className="book-modal-overlay"
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="book-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedBook(null)}
            >
              <X size={21} />
            </button>

            <div
              className="modal-book-cover"
              style={{
                "--book-color":
                  selectedBook.color || "#8795A5",
              }}
            >
              <BookOpen size={55} />
            </div>

            <span className="section-eyebrow">
              {selectedBook.branch || "Common"} /{" "}
              {selectedBook.subject ||
                selectedBook.category ||
                "General"}
            </span>

            <h2>{selectedBook.title}</h2>

            <p>
              By {selectedBook.author || "Unknown Author"}
            </p>

            {selectedBook.description && (
              <p>{selectedBook.description}</p>
            )}

            <div className="modal-note">
              This is a catalogue entry. Book availability
              and full-text access will be connected to the
              library backend.
            </div>

            <button
              className="book-view-button"
              onClick={() => toggleBookmark(selectedBook)}
            >
              {savedBooks.includes(
                String(selectedBook.id)
              )
                ? "Remove Bookmark"
                : "Add to Bookmarks"}

              <Bookmark size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;

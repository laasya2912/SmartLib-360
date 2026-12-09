import { apiRequest } from "../api";
import Library3D from "../components/Library3D";
import { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";
import { Link } from "react-router-dom";
import "./StudentDashboard.css";

// EDUCATIONAL BOOK COLLECTION
// MAGAZINES COLLECTION
const magazines = [
  { id: 1, title: "IEEE Spectrum", category: "Engineering & Technology", description: "Technology, engineering and innovation.", color: "#8795A5" },
  { id: 2, title: "ACM Communications", category: "Computer Science", description: "Computing research and professional insights.", color: "#9C8299" },
  { id: 3, title: "National Geographic", category: "Science & Environment", description: "Science, nature and exploration.", color: "#B28B65" },
  { id: 4, title: "Scientific American", category: "Science", description: "Scientific discoveries and research.", color: "#A5AD91" },
  { id: 5, title: "Science News", category: "Research & Science", description: "Recent developments across scientific fields.", color: "#8795A5" },
  { id: 6, title: "Electronics For You", category: "Electronics", description: "Electronics projects and industry updates.", color: "#B28B65" },
];

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Explore Books", icon: Compass },
  { label: "Browse Books", icon: Library },
  { label: "My Books", icon: BookMarked },
  { label: "Bookmarks", icon: Bookmark },
  { label: "Reading History", icon: History },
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
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState("");

  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("All Departments");
  const [selectedSubject, setSelectedSubject] = useState("All Subjects");
  const [savedBooks, setSavedBooks] = useState([]);
  const [readingHistory, setReadingHistory] = useState([]);
const [historyLoading, setHistoryLoading] = useState(false);
  const [books, setBooks] = useState([]);
const [booksLoading, setBooksLoading] = useState(true);
const [booksError, setBooksError] = useState("");

useEffect(() => {
  const loadBooks = async () => {
    try {
      const data = await apiRequest("/api/books/");

      const formattedBooks = data.map((book, index) => ({
        ...book,
        branch: book.branch || "Common",
        subject: book.category || "General",
        color: ["#8795A5", "#A5AD91", "#B28B65", "#9C8299"][
          index % 4
        ],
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
useEffect(() => {
  const loadBookmarks = async () => {
    try {
      const data = await apiRequest("/api/bookmarks/");

      setSavedBooks(
        data.map((bookmark) => bookmark.book_id)
      );
    } catch (error) {
      console.error("Failed to load bookmarks:", error.message);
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
      console.error("Failed to load reading history:", error.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  loadReadingHistory();
}, []);

const [sidebarOpen, setSidebarOpen] = useState(false);
const [selectedBook, setSelectedBook] = useState(null);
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

  const subjects = useMemo(() => {
    const branchBooks =
      selectedBranch === "All Departments"
        ? books
        : books.filter((book) => book.branch === selectedBranch);

    return [
      "All Subjects",
      ...new Set(branchBooks.map((book) => book.subject)),
    ];
  }, [selectedBranch]);

  const displayedBooks = useMemo(() => {
    let result = [...books];

    if (activeMenu === "Bookmarks") {
      result = result.filter((book) => savedBooks.includes(book.id));
    }

    if (activeMenu === "Reading History") {
  const historyIds = readingHistory.map((item) => item.book_id);

  result = result.filter((book) => historyIds.includes(book.id));
}

    if (activeMenu === "Browse Books") {
      if (selectedBranch !== "All Departments") {
        result = result.filter((book) => book.branch === selectedBranch);
      }

      if (selectedSubject !== "All Subjects") {
        result = result.filter((book) => book.subject === selectedSubject);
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

  const displayedMagazines = magazines.filter((magazine) =>
    `${magazine.title} ${magazine.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleMenu = (label) => {
    setActiveMenu(label);
    setSearch("");
    setSelectedBranch("All Departments");
    setSelectedSubject("All Subjects");
    setSelectedBook(null);
    setSidebarOpen(false);
  };

  const toggleBookmark = async (book) => {
  try {
    const isSaved = savedBooks.includes(book.id);

    if (isSaved) {
      await apiRequest(`/api/bookmarks/${book.id}`, {
        method: "DELETE",
      });

      setSavedBooks((previous) =>
        previous.filter((id) => id !== book.id)
      );
    } else {
      await apiRequest("/api/bookmarks/", {
        method: "POST",
        body: JSON.stringify({
          book_id: book.id,
        }),
      });

      setSavedBooks((previous) => [...previous, book.id]);
    }
  } catch (error) {
    alert(error.message);
  }
};

  const pageDescriptions = {
    "Browse Books": "Search and discover academic books across all engineering departments.",
    "My Books": "Your personal collection of borrowed and currently reading books.",
    "Bookmarks": "Your saved books, all in one place.",
    "Reading History": "Return to books you have explored before.",
  };

  const renderBookCards = () => (
    <>
      <div className="book-grid">
        {displayedBooks.map((book) => (
          <article className="dashboard-book-card" key={book.id}>
            <div
              className="dashboard-book-cover"
              style={{ "--book-color": book.color }}
            >
              <span className="book-tag">{book.branch}</span>
              <div className="book-cover-decoration">
                <BookOpen size={34} strokeWidth={1.2} />
              </div>
              <h3>{book.title}</h3>
              <span className="book-cover-author">{book.author}</span>
              <span className="cover-subject">{book.subject}</span>
            </div>

            <div className="dashboard-book-info">
              <div>
                <span>{book.branch} / {book.subject}</span>
                <h3>{book.title}</h3>
                <p>{book.author}</p>
              </div>

              <button
                className={`bookmark-button ${savedBooks.includes(book.id) ? "book-saved" : ""}`}
               onClick={() => toggleBookmark(book)}
                aria-label="Toggle bookmark"
              >
                <Bookmark
                  size={19}
                  fill={savedBooks.includes(book.id) ? "currentColor" : "none"}
                />
              </button>
            </div>

            <button
              className="book-view-button"
              onClick={() => setSelectedBook(book)}
            >
              View Details <ArrowRight size={15} />
            </button>
          </article>
        ))}
      </div>

      {displayedBooks.length === 0 && (
        <div className="empty-books">
          <Library size={36} />
          <h3>No books found</h3>
          <p>Try changing your search or department filter.</p>
        </div>
      )}
    </>
  );

  return (
    <div className="dashboard-page">
      <aside className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <Link to="/" className="dashboard-logo">
          <span className="dashboard-logo-icon">
            <BookOpen size={23} />
          </span>
          <span>SMARTLIB<strong>360</strong></span>
        </Link>

        <div className="sidebar-section-label">LIBRARY</div>

        <nav className="sidebar-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`sidebar-link ${activeMenu === item.label ? "active" : ""}`}
                onClick={() => handleMenu(item.label)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {activeMenu === item.label && <span className="active-indicator" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-section-label">PREFERENCES</div>

          <button
            className={`sidebar-link ${activeMenu === "Settings" ? "active" : ""}`}
            onClick={() => handleMenu("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-profile">
            <div className="profile-avatar">{studentInitials}</div>
<div className="profile-details">
  <strong>{studentName}</strong>
  <span>Student Account</span>
</div>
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
            </button>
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
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div className="topbar-breadcrumb">
            SMARTLIB360 <span>/</span> <strong>{activeMenu}</strong>
          </div>

          <div className="topbar-actions">
            <span className="topbar-greeting">Welcome, {studentName}</span>
            <button className="notification-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="topbar-avatar">{studentInitials}</div>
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
                  <h1>Knowledge begins <span>here.</span></h1>
                  
                  <button
                    className="welcome-explore-button"
                    onClick={() => handleMenu("Explore Books")}
                  >
                    Explore Library <ArrowRight size={17} />
                  </button>
                </div>

                
<div className="welcome-illustration floating-library">
  <div className="book-orbit-glow" />

  <div className="floating-book book-main">
    <div className="book-spine" />
    <BookOpen size={58} strokeWidth={1.2} />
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

          {/* EXPLORE BOOKS */}
          {activeMenu === "Explore Books" && (
            <section className="explore-3d-page">
              <Library3D />

              <div className="ai-library-section">
                <div className="ai-library-heading">
                  <span>SMART LIBRARY ASSISTANT</span>
                  <h2>Find your next favourite book</h2>
                  <p>Ask a question and get intelligent book recommendations.</p>
                </div>

                <div className="ai-chat-box">
                  <div className="ai-chat-message">
                    <div className="ai-avatar">AI</div>
                    <div>
                      <h4>Hello! I'm your Library Assistant.</h4>
                      <p>
                        Tell me what subject you're interested in, or ask me to
                        recommend a book.
                      </p>
                    </div>
                  </div>

                  <div className="ai-chat-input">
                    <input
                      type="text"
                      placeholder="Ask me to recommend a book..."
                      value={aiQuestion}
                      onChange={(e) => setAiQuestion(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && aiQuestion.trim()) {
                          setAiResponse(
                            `I received your question: "${aiQuestion}". AI recommendations will be connected to the library database next.`
                          );
                        }
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => {
                        if (!aiQuestion.trim()) return;

                        setAiResponse(
                          `I received your question: "${aiQuestion}". AI recommendations will be connected to the library database next.`
                        );
                      }}
                    >
                      Ask AI
                    </button>

                    <button type="button" title="Voice input">
                      Mic
                    </button>
                  </div>

                  {/* AI RESPONSE DISPLAY */}
                  {aiResponse && (
                    <div className="ai-chat-message" style={{ marginTop: "18px" }}>
                      <div className="ai-avatar">AI</div>
                      <div>
                        <h4>Library Assistant</h4>
                        <p>{aiResponse}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* BROWSE BOOKS */}
          {activeMenu === "Browse Books" && (
            <section className="library-page">
              <div className="page-intro">
                <div>
                  <p className="section-eyebrow">SMARTLIB360 / ACADEMIC RESOURCES</p>
                  <h1>Browse Books</h1>
                  <p>Discover textbooks and learning resources across engineering disciplines.</p>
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
                    onChange={(e) => setSearch(e.target.value)}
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
                      <option key={branch} value={branch}>{branch}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </div>

                <div className="filter-select">
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                  >
                    {subjects.map((subject) => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </div>
              </div>

              <div className="collection-heading">
                <div>
                  <span className="section-eyebrow">ACADEMIC RESOURCES</span>
                  <h2>
                    {selectedBranch === "All Departments"
                      ? "Explore the collection"
                      : `${selectedBranch} collection`}
                  </h2>
                </div>
                <span className="book-count">{displayedBooks.length} books</span>
              </div>

              {renderBookCards()}
            </section>
          )}

          {/* MY BOOKS */}
          {activeMenu === "My Books" && (
            <section className="library-page">
              <div className="page-intro">
                <div>
                  <p className="section-eyebrow">YOUR PERSONAL LIBRARY</p>
                  <h1>My Books</h1>
                  <p>Keep track of your borrowed books and reading progress.</p>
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
                  <h2>{myBooks.filter((book) => book.status === "Reading").length}</h2>
                </div>
                <div className="my-books-stat">
                  <span>COMPLETED</span>
                  <h2>{myBooks.filter((book) => book.progress === 100).length}</h2>
                </div>
              </div>

              <h2 className="my-books-heading">Currently Reading</h2>

              <div className="my-books-grid">
                {myBooks.map((book) => (
                  <article className="my-reading-card" key={book.title}>
                    <div className="my-reading-cover">
                      <BookOpen size={38} />
                    </div>

                    <div className="my-reading-info">
                      <span className="section-eyebrow">{book.status}</span>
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
                          const value = Number(e.target.value);
                          setMyBooks((prev) =>
                            prev.map((item) =>
                              item.title === book.title
                                ? {
                                    ...item,
                                    progress: value,
                                    status: value === 100 ? "Completed" : "Reading",
                                  }
                                : item
                            )
                          );
                        }}
                      />

                      <div className="reading-progress-track">
                        <div
                          className="reading-progress-fill"
                          style={{ width: `${book.progress}%` }}
                        />
                      </div>

                      <p className="reading-due">Due date: {book.due}</p>
                    </div>
                  </article>
                ))}
              </div>

              <p className="my-books-demo-note">
                Sample borrowing records. Actual books and due dates will come from the backend.
              </p>
            </section>
          )}

          {/* BOOKMARKS AND READING HISTORY */}
          {["Bookmarks", "Reading History"].includes(activeMenu) && (
            <section className="library-page">
              <div className="page-intro">
                <div>
                  <p className="section-eyebrow">SMARTLIB360 / YOUR LIBRARY</p>
                  <h1>{activeMenu}</h1>
                  <p>{pageDescriptions[activeMenu]}</p>
                </div>
                <div className="page-intro-icon">
                  {activeMenu === "Bookmarks"
                    ? <BookmarkCheck size={30} />
                    : <History size={30} />}
                </div>
              </div>

              <div className="collection-heading">
                <div>
                  <span className="section-eyebrow">YOUR COLLECTION</span>
                  <h2>{activeMenu}</h2>
                </div>
                <span className="book-count">{displayedBooks.length} books</span>
              </div>

              {renderBookCards()}
            </section>
          )}

          {/* MAGAZINES */}
          {activeMenu === "Magazines" && (
            <section className="library-page">
              <div className="page-intro">
                <div>
                  <p className="section-eyebrow">BEYOND TEXTBOOKS</p>
                  <h1>Magazines & Journals</h1>
                  <p>Stay informed with science, research and technology publications.</p>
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
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="magazine-grid">
                {displayedMagazines.map((magazine) => (
                  <article className="magazine-card" key={magazine.id}>
                    <div
                      className="magazine-cover"
                      style={{ "--book-color": magazine.color }}
                    >
                      <span>SMARTLIB360 EDITION</span>
                      <Newspaper size={54} strokeWidth={1.1} />
                      <h2>{magazine.title}</h2>
                      <small>{magazine.category}</small>
                    </div>
                    <div className="magazine-info">
                      <span>{magazine.category}</span>
                      <h3>{magazine.title}</h3>
                      <p>{magazine.description}</p>
                      <button
                        className="book-view-button"
                        onClick={() => alert("Magazine access will be connected when licensed content is added.")}
                      >
                        View Magazine <ArrowRight size={15} />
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
                  <p className="section-eyebrow">ACCOUNT PREFERENCES</p>
                  <h1>Settings</h1>
                  <p>Manage your student library profile.</p>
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
                Profile editing, department details and account preferences will be connected to the backend later.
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
          <div className="book-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setSelectedBook(null)}
            >
              <X size={21} />
            </button>

            <div
              className="modal-book-cover"
              style={{ "--book-color": selectedBook.color }}
            >
              <BookOpen size={55} />
            </div>

            <span className="section-eyebrow">
              {selectedBook.branch} / {selectedBook.subject}
            </span>

            <h2>{selectedBook.title}</h2>
            <p>By {selectedBook.author}</p>

            <div className="modal-note">
              This is a catalogue entry. Book availability and full-text access will be connected to the library backend.
            </div>

            <button
              className="book-view-button"
              onClick={() => toggleBookmark(selectedBook.id)}
            >
              {savedBooks.includes(selectedBook.id)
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

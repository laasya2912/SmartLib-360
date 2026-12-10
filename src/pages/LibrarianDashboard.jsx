
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  Library,
  GitBranch,
  Layers,
  Search,
  Plus,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Users,
  BookMarked,
  TrendingUp,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  LoaderCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import "./LibrarianDashboard.css";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "books", label: "Book Management", icon: BookOpen },
  { id: "copies", label: "Book Copies", icon: Library },
  { id: "branches", label: "Branches", icon: GitBranch },
  { id: "racks", label: "Racks", icon: Layers },
];

function LibrarianDashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [analytics, setAnalytics] = useState(null);
  const [books, setBooks] = useState([]);
  const [copies, setCopies] = useState([]);
  const [branches, setBranches] = useState([]);
  const [racks, setRacks] = useState([]);

  const [bookSearch, setBookSearch] = useState("");
  const [copySearch, setCopySearch] = useState("");

  const [showBookForm, setShowBookForm] = useState(false);
  const [showCopyForm, setShowCopyForm] = useState(false);
  const [showBranchForm, setShowBranchForm] = useState(false);
  const [showRackForm, setShowRackForm] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const [bookForm, setBookForm] = useState({
    isbn: "",
    title: "",
    author: "",
    publisher: "",
    category: "",
    description: "",
    keywords: "",
  });

  const [copyForm, setCopyForm] = useState({
    book_id: "",
    rack_id: "",
    accession_number: "",
    shelf: "",
    status: "available",
  });

  const [branchForm, setBranchForm] = useState({
    branch_name: "",
    description: "",
  });

  const [rackForm, setRackForm] = useState({
    rack_name: "",
    branch_id: "",
    location: "",
  });

  const librarianName =
    localStorage.getItem("librarianName") || "Librarian";

  const loadData = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      apiRequest("/api/analytics/"),
      apiRequest("/api/books/"),
      apiRequest("/api/book-copies/"),
      apiRequest("/api/branches/"),
      apiRequest("/api/racks/"),
    ]);

    const [analyticsResult, booksResult, copiesResult, branchesResult, racksResult] =
      results;

    if (analyticsResult.status === "fulfilled") {
      setAnalytics(analyticsResult.value);
    }

    if (booksResult.status === "fulfilled") {
      setBooks(Array.isArray(booksResult.value) ? booksResult.value : []);
    }

    if (copiesResult.status === "fulfilled") {
      setCopies(Array.isArray(copiesResult.value) ? copiesResult.value : []);
    }

    if (branchesResult.status === "fulfilled") {
      setBranches(Array.isArray(branchesResult.value) ? branchesResult.value : []);
    }

    if (racksResult.status === "fulfilled") {
      setRacks(Array.isArray(racksResult.value) ? racksResult.value : []);
    }

    const failed = results.filter((result) => result.status === "rejected");

    if (failed.length === results.length) {
      setError("Unable to load dashboard data. Please check your backend connection.");
    } else if (failed.length > 0) {
      setError("Some dashboard information could not be loaded. You can try refreshing.");
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("librarianName");
    navigate("/librarian/login");
  };

  const notifySuccess = (message) => {
    setSuccess(message);
    setError("");
    window.setTimeout(() => setSuccess(""), 3500);
  };

  const notifyError = (message) => {
    setError(message);
    setSuccess("");
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        isbn: bookForm.isbn.trim(),
        title: bookForm.title.trim(),
        author: bookForm.author.trim(),
        publisher: bookForm.publisher.trim() || null,
        category: bookForm.category.trim(),
        description: bookForm.description.trim() || null,
        keywords: bookForm.keywords
          .split(",")
          .map((word) => word.trim())
          .filter(Boolean),
      };

      await apiRequest("/api/books/", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setBookForm({
        isbn: "",
        title: "",
        author: "",
        publisher: "",
        category: "",
        description: "",
        keywords: "",
      });

      setShowBookForm(false);
      notifySuccess("Book added successfully.");
      await loadData(false);
    } catch (err) {
      notifyError(err.message || "Unable to add book.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddCopy = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await apiRequest("/api/book-copies/", {
        method: "POST",
        body: JSON.stringify({
          ...copyForm,
          book_id: copyForm.book_id,
          rack_id: copyForm.rack_id,
          accession_number: copyForm.accession_number.trim(),
          shelf: copyForm.shelf.trim(),
        }),
      });

      setCopyForm({
        book_id: "",
        rack_id: "",
        accession_number: "",
        shelf: "",
        status: "available",
      });

      setShowCopyForm(false);
      notifySuccess("Book copy added successfully.");
      await loadData(false);
    } catch (err) {
      notifyError(err.message || "Unable to add book copy.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddBranch = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await apiRequest("/api/branches/", {
        method: "POST",
        body: JSON.stringify({
          branch_name: branchForm.branch_name.trim(),
          description: branchForm.description.trim() || null,
        }),
      });

      setBranchForm({ branch_name: "", description: "" });
      setShowBranchForm(false);
      notifySuccess("Branch created successfully.");
      await loadData(false);
    } catch (err) {
      notifyError(err.message || "Unable to create branch.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddRack = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await apiRequest("/api/racks/", {
        method: "POST",
        body: JSON.stringify({
          rack_name: rackForm.rack_name.trim(),
          branch_id: rackForm.branch_id,
          location: rackForm.location.trim() || null,
        }),
      });

      setRackForm({ rack_name: "", branch_id: "", location: "" });
      setShowRackForm(false);
      notifySuccess("Rack created successfully.");
      await loadData(false);
    } catch (err) {
      notifyError(err.message || "Unable to create rack.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredBooks = useMemo(() => {
    const query = bookSearch.toLowerCase().trim();

    if (!query) return books;

    return books.filter((book) =>
      [
        book.title,
        book.author,
        book.isbn,
        book.category,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [books, bookSearch]);

  const filteredCopies = useMemo(() => {
    const query = copySearch.toLowerCase().trim();

    if (!query) return copies;

    return copies.filter((copy) => {
      const book = books.find((item) => item.id === copy.book_id);
      const rack = racks.find((item) => item.id === copy.rack_id);

      return [
        copy.accession_number,
        copy.shelf,
        copy.status,
        book?.title,
        rack?.rack_name,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [copies, copySearch, books, racks]);

  const getBookTitle = (bookId) => {
    const book = books.find((item) => item.id === bookId);
    return book?.title || "Unknown book";
  };

  const getRackName = (rackId) => {
    const rack = racks.find((item) => item.id === rackId);
    return rack?.rack_name || "Unknown rack";
  };

  const getBranchName = (branchId) => {
    const branch = branches.find((item) => item.id === branchId);
    return branch?.branch_name || "Unknown branch";
  };

  const pageTitle =
    navigation.find((item) => item.id === activeSection)?.label || "Overview";

  const MetricCard = ({ title, value, description, icon: Icon }) => (
    <div className="lib-metric-card">
      <div className="lib-metric-top">
        <span>{title}</span>
        <span className="lib-metric-icon"><Icon size={20} /></span>
      </div>
      <h2>{value ?? 0}</h2>
      <p>{description}</p>
    </div>
  );

  const SectionHeading = ({ title, description, action }) => (
    <div className="lib-section-heading">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );

  const renderOverview = () => (
    <>
      <SectionHeading
        title="Library Overview"
        description="A live summary of your library's activity."
      />

      <div className="lib-metrics-grid">
        <MetricCard
          title="Total Students"
          value={analytics?.total_students}
          description="Registered library students"
          icon={Users}
        />
        <MetricCard
          title="Total Books"
          value={analytics?.total_books}
          description="Unique book titles"
          icon={BookOpen}
        />
        <MetricCard
          title="Total Copies"
          value={analytics?.total_book_copies}
          description="Books available in the system"
          icon={Library}
        />
        <MetricCard
          title="Available Copies"
          value={analytics?.available_copies}
          description="Copies currently available"
          icon={BookMarked}
        />
        <MetricCard
          title="Issued Copies"
          value={analytics?.issued_copies}
          description="Copies currently issued"
          icon={TrendingUp}
        />
        <MetricCard
          title="Transactions"
          value={analytics?.total_transactions}
          description="Recorded borrowing transactions"
          icon={Layers}
        />
      </div>

      <div className="lib-overview-grid">
        <div className="lib-panel lib-popular-panel">
          <div className="lib-panel-heading">
            <div>
              <h3>Popular Books</h3>
              <p>Most frequently issued books</p>
            </div>
            <TrendingUp size={20} />
          </div>

          {analytics?.popular_books?.length > 0 ? (
            <div className="lib-popular-list">
              {analytics.popular_books.slice(0, 5).map((book, index) => (
                <div className="lib-popular-item" key={`${book.title}-${index}`}>
                  <span className="lib-popular-number">{index + 1}</span>
                  <div className="lib-popular-info">
                    <strong>{book.title}</strong>
                    <span>{book.author}</span>
                  </div>
                  <span className="lib-issue-count">
                    {book.issue_count} issues
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="lib-empty-state">
              <BookOpen size={30} />
              <p>No popular book data available yet.</p>
            </div>
          )}
        </div>

        <div className="lib-panel lib-quick-panel">
          <div className="lib-panel-heading">
            <div>
              <h3>Quick Actions</h3>
              <p>Manage your library</p>
            </div>
          </div>

          <button onClick={() => {
            setActiveSection("books");
            setShowBookForm(true);
          }}>
            <Plus size={18} /> Add a new book <ChevronRight size={17} />
          </button>

          <button onClick={() => {
            setActiveSection("copies");
            setShowCopyForm(true);
          }}>
            <Plus size={18} /> Add a book copy <ChevronRight size={17} />
          </button>

          <button onClick={() => {
            setActiveSection("branches");
            setShowBranchForm(true);
          }}>
            <Plus size={18} /> Create a branch <ChevronRight size={17} />
          </button>

          <button onClick={() => {
            setActiveSection("racks");
            setShowRackForm(true);
          }}>
            <Plus size={18} /> Create a rack <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </>
  );

  const renderBooks = () => (
    <>
      <SectionHeading
        title="Book Management"
        description="View and add books to your library catalogue."
        action={
          <button
            className="lib-primary-button"
            onClick={() => setShowBookForm(!showBookForm)}
          >
            <Plus size={18} /> Add Book
          </button>
        }
      />

      {showBookForm && (
        <form className="lib-form-panel" onSubmit={handleAddBook}>
          <h3>Add a New Book</h3>
          <div className="lib-form-grid">
            <label>
              ISBN *
              <input
                required
                maxLength={20}
                value={bookForm.isbn}
                onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                placeholder="Enter ISBN"
              />
            </label>
            <label>
              Book Title *
              <input
                required
                maxLength={200}
                value={bookForm.title}
                onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                placeholder="Enter book title"
              />
            </label>
            <label>
              Author *
              <input
                required
                maxLength={100}
                value={bookForm.author}
                onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                placeholder="Enter author name"
              />
            </label>
            <label>
              Publisher
              <input
                value={bookForm.publisher}
                onChange={(e) => setBookForm({ ...bookForm, publisher: e.target.value })}
                placeholder="Enter publisher"
              />
            </label>
            <label>
              Category *
              <input
                required
                maxLength={100}
                value={bookForm.category}
                onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                placeholder="e.g. Computer Science"
              />
            </label>
            <label>
              Keywords
              <input
                value={bookForm.keywords}
                onChange={(e) => setBookForm({ ...bookForm, keywords: e.target.value })}
                placeholder="Separate keywords with commas"
              />
            </label>
            <label className="lib-full-field">
              Description
              <textarea
                rows="3"
                value={bookForm.description}
                onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                placeholder="Write a short description"
              />
            </label>
          </div>
          <div className="lib-form-actions">
            <button type="button" className="lib-secondary-button" onClick={() => setShowBookForm(false)}>
              Cancel
            </button>
            <button type="submit" className="lib-primary-button" disabled={submitting}>
              {submitting ? "Adding..." : "Save Book"}
            </button>
          </div>
        </form>
      )}

      <div className="lib-toolbar">
        <div className="lib-search-box">
          <Search size={18} />
          <input
            value={bookSearch}
            onChange={(e) => setBookSearch(e.target.value)}
            placeholder="Search by title, author, ISBN or category..."
          />
        </div>
        <span>{filteredBooks.length} books</span>
      </div>

      <div className="lib-table-wrapper">
        <table className="lib-table">
          <thead>
            <tr>
              <th>Book</th>
              <th>ISBN</th>
              <th>Author</th>
              <th>Category</th>
              <th>Publisher</th>
            </tr>
          </thead>
          <tbody>
            {filteredBooks.map((book) => (
              <tr key={book.id}>
                <td>
                  <strong>{book.title}</strong>
                  <small>{book.description || "No description"}</small>
                </td>
                <td>{book.isbn}</td>
                <td>{book.author}</td>
                <td><span className="lib-category-tag">{book.category}</span></td>
                <td>{book.publisher || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredBooks.length === 0 && (
          <div className="lib-empty-state">
            <BookOpen size={32} />
            <p>No books found.</p>
          </div>
        )}
      </div>
    </>
  );

  const renderCopies = () => (
    <>
      <SectionHeading
        title="Book Copies"
        description="Manage individual copies, accession numbers and shelf locations."
        action={
          <button
            className="lib-primary-button"
            onClick={() => setShowCopyForm(!showCopyForm)}
          >
            <Plus size={18} /> Add Copy
          </button>
        }
      />

      {showCopyForm && (
        <form className="lib-form-panel" onSubmit={handleAddCopy}>
          <h3>Add a Book Copy</h3>

          <div className="lib-form-grid">
            <label>
              Select Book *
              <select
                required
                value={copyForm.book_id}
                onChange={(e) => setCopyForm({ ...copyForm, book_id: e.target.value })}
              >
                <option value="">Choose a book</option>
                {books.map((book) => (
                  <option value={book.id} key={book.id}>
                    {book.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Select Rack *
              <select
                required
                value={copyForm.rack_id}
                onChange={(e) => setCopyForm({ ...copyForm, rack_id: e.target.value })}
              >
                <option value="">Choose a rack</option>
                {racks.map((rack) => (
                  <option value={rack.id} key={rack.id}>
                    {rack.rack_name} — {getBranchName(rack.branch_id)}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Accession Number *
              <input
                required
                maxLength={50}
                value={copyForm.accession_number}
                onChange={(e) => setCopyForm({ ...copyForm, accession_number: e.target.value })}
                placeholder="Enter accession number"
              />
            </label>

            <label>
              Shelf *
              <input
                required
                value={copyForm.shelf}
                onChange={(e) => setCopyForm({ ...copyForm, shelf: e.target.value })}
                placeholder="e.g. Shelf A1"
              />
            </label>

            <label>
              Status
              <select
                value={copyForm.status}
                onChange={(e) => setCopyForm({ ...copyForm, status: e.target.value })}
              >
                <option value="available">Available</option>
                <option value="issued">Issued</option>
              </select>
            </label>
          </div>

          <div className="lib-form-actions">
            <button type="button" className="lib-secondary-button" onClick={() => setShowCopyForm(false)}>
              Cancel
            </button>
            <button type="submit" className="lib-primary-button" disabled={submitting || books.length === 0 || racks.length === 0}>
              {submitting ? "Adding..." : "Save Copy"}
            </button>
          </div>

          {(books.length === 0 || racks.length === 0) && (
            <p className="lib-form-hint">
              Add at least one book and one rack before adding a copy.
            </p>
          )}
        </form>
      )}

      <div className="lib-toolbar">
        <div className="lib-search-box">
          <Search size={18} />
          <input
            value={copySearch}
            onChange={(e) => setCopySearch(e.target.value)}
            placeholder="Search accession number, book or rack..."
          />
        </div>
        <span>{filteredCopies.length} copies</span>
      </div>

      <div className="lib-table-wrapper">
        <table className="lib-table">
          <thead>
            <tr>
              <th>Accession Number</th>
              <th>Book</th>
              <th>Branch</th>
              <th>Rack</th>
              <th>Shelf</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredCopies.map((copy) => (
              <tr key={copy.id}>
                <td><strong>{copy.accession_number}</strong></td>
                <td>{getBookTitle(copy.book_id)}</td>
                <td>{getBranchName(copy.branch_id)}</td>
                <td>{getRackName(copy.rack_id)}</td>
                <td>{copy.shelf}</td>
                <td>
                  <span className={`lib-status-tag ${copy.status === "available" ? "available" : "issued"}`}>
                    {copy.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredCopies.length === 0 && (
          <div className="lib-empty-state">
            <Library size={32} />
            <p>No book copies found.</p>
          </div>
        )}
      </div>
    </>
  );

  const renderBranches = () => (
    <>
      <SectionHeading
        title="Branch Management"
        description="View and create library branches."
        action={
          <button
            className="lib-primary-button"
            onClick={() => setShowBranchForm(!showBranchForm)}
          >
            <Plus size={18} /> Add Branch
          </button>
        }
      />

      {showBranchForm && (
        <form className="lib-form-panel" onSubmit={handleAddBranch}>
          <h3>Create a Branch</h3>
          <div className="lib-form-grid">
            <label>
              Branch Name *
              <input
                required
                minLength={2}
                maxLength={100}
                value={branchForm.branch_name}
                onChange={(e) => setBranchForm({ ...branchForm, branch_name: e.target.value })}
                placeholder="Enter branch name"
              />
            </label>
            <label>
              Description
              <input
                value={branchForm.description}
                onChange={(e) => setBranchForm({ ...branchForm, description: e.target.value })}
                placeholder="Enter branch description"
              />
            </label>
          </div>
          <div className="lib-form-actions">
            <button type="button" className="lib-secondary-button" onClick={() => setShowBranchForm(false)}>
              Cancel
            </button>
            <button type="submit" className="lib-primary-button" disabled={submitting}>
              {submitting ? "Creating..." : "Create Branch"}
            </button>
          </div>
        </form>
      )}

      <div className="lib-entity-grid">
        {branches.map((branch) => {
          const branchRacks = racks.filter((rack) => rack.branch_id === branch.id).length;
          const branchCopies = copies.filter((copy) => copy.branch_id === branch.id).length;

          return (
            <div className="lib-entity-card" key={branch.id}>
              <div className="lib-entity-icon"><GitBranch size={23} /></div>
              <h3>{branch.branch_name}</h3>
              <p>{branch.description || "No description provided."}</p>
              <div className="lib-entity-stats">
                <span>{branchRacks} racks</span>
                <span>{branchCopies} copies</span>
              </div>
            </div>
          );
        })}
      </div>

      {branches.length === 0 && (
        <div className="lib-empty-state">
          <GitBranch size={32} />
          <p>No branches have been created yet.</p>
        </div>
      )}
    </>
  );

  const renderRacks = () => (
    <>
      <SectionHeading
        title="Rack Management"
        description="Organize racks under their respective library branches."
        action={
          <button
            className="lib-primary-button"
            onClick={() => setShowRackForm(!showRackForm)}
          >
            <Plus size={18} /> Add Rack
          </button>
        }
      />

      {showRackForm && (
        <form className="lib-form-panel" onSubmit={handleAddRack}>
          <h3>Create a Rack</h3>
          <div className="lib-form-grid">
            <label>
              Rack Name *
              <input
                required
                value={rackForm.rack_name}
                onChange={(e) => setRackForm({ ...rackForm, rack_name: e.target.value })}
                placeholder="e.g. Rack A"
              />
            </label>
            <label>
              Branch *
              <select
                required
                value={rackForm.branch_id}
                onChange={(e) => setRackForm({ ...rackForm, branch_id: e.target.value })}
              >
                <option value="">Select a branch</option>
                {branches.map((branch) => (
                  <option value={branch.id} key={branch.id}>
                    {branch.branch_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Location
              <input
                value={rackForm.location}
                onChange={(e) => setRackForm({ ...rackForm, location: e.target.value })}
                placeholder="e.g. First floor, East wing"
              />
            </label>
          </div>
          <div className="lib-form-actions">
            <button type="button" className="lib-secondary-button" onClick={() => setShowRackForm(false)}>
              Cancel
            </button>
            <button type="submit" className="lib-primary-button" disabled={submitting || branches.length === 0}>
              {submitting ? "Creating..." : "Create Rack"}
            </button>
          </div>

          {branches.length === 0 && (
            <p className="lib-form-hint">Create a branch before adding a rack.</p>
          )}
        </form>
      )}

      <div className="lib-table-wrapper">
        <table className="lib-table">
          <thead>
            <tr>
              <th>Rack Name</th>
              <th>Branch</th>
              <th>Location</th>
              <th>Book Copies</th>
            </tr>
          </thead>
          <tbody>
            {racks.map((rack) => {
              const rackCopies = copies.filter((copy) => copy.rack_id === rack.id).length;

              return (
                <tr key={rack.id}>
                  <td><strong>{rack.rack_name}</strong></td>
                  <td>{getBranchName(rack.branch_id)}</td>
                  <td>{rack.location || "—"}</td>
                  <td>{rackCopies}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {racks.length === 0 && (
          <div className="lib-empty-state">
            <Layers size={32} />
            <p>No racks have been created yet.</p>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className="librarian-dashboard">
      <aside className={`lib-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="lib-brand">
          <span className="lib-brand-icon"><BookOpen size={23} /></span>
          <span>SMARTLIB<strong>360</strong></span>
          <button
            className="lib-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="lib-sidebar-label">LIBRARY WORKSPACE</div>

        <nav className="lib-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`lib-nav-item ${activeSection === item.id ? "active" : ""}`}
                onClick={() => {
                  setActiveSection(item.id);
                  setSidebarOpen(false);
                  setError("");
                  setSuccess("");
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {activeSection === item.id && <ChevronRight size={17} />}
              </button>
            );
          })}
        </nav>

        <div className="lib-sidebar-bottom">
          <div className="lib-user-card">
            <div className="lib-user-avatar">
              {librarianName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{librarianName}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button className="lib-logout-button" onClick={handleLogout}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="lib-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <main className="lib-main">
        <header className="lib-topbar">
          <div className="lib-topbar-left">
            <button
              className="lib-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <span className="lib-topbar-eyebrow">SMARTLIB360 / LIBRARIAN</span>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <button
            className="lib-refresh-button"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={17} className={refreshing ? "lib-spinning" : ""} />
            <span>{refreshing ? "Refreshing" : "Refresh"}</span>
          </button>
        </header>

        <div className="lib-content">
          {error && (
            <div className="lib-alert error">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss error">
                <X size={17} />
              </button>
            </div>
          )}

          {success && (
            <div className="lib-alert success">
              <CheckCircle size={18} />
              <span>{success}</span>
              <button onClick={() => setSuccess("")} aria-label="Dismiss message">
                <X size={17} />
              </button>
            </div>
          )}

          {loading ? (
            <div className="lib-loading">
              <LoaderCircle size={32} className="lib-spinning" />
              <p>Loading library dashboard...</p>
            </div>
          ) : (
            <>
              {activeSection === "overview" && renderOverview()}
              {activeSection === "books" && renderBooks()}
              {activeSection === "copies" && renderCopies()}
              {activeSection === "branches" && renderBranches()}
              {activeSection === "racks" && renderRacks()}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default LibrarianDashboard;

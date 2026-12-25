import { useEffect, useState } from 'react'
import './App.css'
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
export default function App() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [page, setPage] = useState("start");
  const [resetEmail, setResetEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [selectedResource, setSelectedResource] = useState(null);
  const [selectedType, setSelectedType] = useState("All");
  const [searchTerm, setSearchTerm] = useState("")
  const [form, setForm] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [type, setType] = useState("")
  const [url, setUrl] = useState("")
  const [difficulty, setDifficulty] = useState("")
  const [password, setPassword] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [showpassword, setShowPassword] = useState(false);
  const [chapters, setChapters] = useState([]);
  const [resources, setResources] = useState([]);
  const [savedResourceIds, setSavedResourceIds] = useState([]);
  const [learningHistory, setLearningHistory] = useState([]);
  const [savedResources, setSavedResources] = useState([]);
  const fetchSavedResources = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/resources/saved",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      const result = await response.json();

      if (response.ok) {
        setSavedResources(result.data);
        setSavedResourceIds(result.data.map(resource => Number(resource.id)));
      } else {
        console.error(result.message);
      }
    } catch (error) {
      console.error("Error fetching saved resources:", error);
    }
  };
  const [chapterName, setChapterName] = useState("");
  const [chapterDescription, setChapterDescription] = useState("");
  const [chapterError, setChapterError] = useState("");
  const [chapterSuccess, setChapterSuccess] = useState("");
  const [dashboardStats, setDashboardStats] = useState({
    total_chapters: 0,
    watched_chapters: 0,
    saved_resources: 0
  });
  const [authMode, setAuthMode] = useState("login");
  const [currentUser, setCurrentUser] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (chapters.length > 0 && currentUser && token) {
      fetchActiveChapter();
    }
  }, [chapters, currentUser]);
  useEffect(() => {
    if (!selectedChapter) return;

    async function fetchResources() {
      try {
        const response = await fetch(
          `http://localhost:5000/resources?chapter_id=${selectedChapter.id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );
        const result = await response.json();

        if (response.ok) {
          setResources(result.data);
        }
      } catch (error) {
        console.error("Error fetching resources:", error);
      }
    }

    fetchResources();
  }, [selectedChapter]);
  useEffect(() => {
    async function fetchDashboardStats() {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/dashboard/stats",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const result = await response.json();
        if (!response.ok) {
          console.error(result.message);
          return;
        }

        setDashboardStats(result.data);

      } catch (error) {
        const updatedResponse = await fetch(
          `http://localhost:5000/resources?chapter_id=${selectedChapter.id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );
        console.error("Dashboard stats error:", error);
      }
    }
    if (currentUser) {
      fetchDashboardStats();
    }
  }, [currentUser]);
  const reso = resources.filter((resource) =>
    (selectedType === "All" || resource.type === selectedType) && resource.title.toLowerCase().includes(searchTerm.toLowerCase())
  );
  async function handleLike(resource) {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/resources/${resource.id}/like`,
        {
          method: resource.is_liked ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      const result = await response.json();
      if (!response.ok) {
        alert(result.message);
        return;
      }
      setResources(prevResources =>
        prevResources.map(item =>
          item.id === resource.id
            ? {
              ...item,
              is_liked: !item.is_liked,
              like_count: Number(item.like_count) + (item.is_liked ? -1 : 1)
            }
            : item
        )
      );
    } catch (error) {
      console.error("Like error:", error);
    }
  }
  async function handleSave(resource) {
    const token = localStorage.getItem("token");
    const isSaved = savedResourceIds.includes(Number(resource.id));

    try {
      const response = await fetch(
        `http://localhost:5000/resources/${resource.id}/save`,
        {
          method: isSaved ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const result = await response.json();

      if (!response.ok) {
        alert(result.message);
        return;
      }

      setSavedResourceIds(prev =>
        isSaved
          ? prev.filter(id => id !== Number(resource.id))
          : [...prev, Number(resource.id)]
      );

      setDashboardStats(prev => ({
        ...prev,
        saved_resources: Math.max(
          0,
          Number(prev.saved_resources) + (isSaved ? -1 : 1)
        )
      }));

    } catch (error) {
      console.error("Save error:", error);
    }
  }
  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/resources", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          title,
          description,
          type,
          chapter_id: selectedChapter.id,
          url,
          difficulty,
          thumbnail: "https://placehold.co/600x338?text=Python+Resource"
        })
      });

      const result = await response.json();
      if (!response.ok) {
        alert(result.message || "Failed to add resource");
        return;
      }

      alert("Resource added successfully!");
      const updatedResponse = await fetch(
        `http://localhost:5000/resources?chapter_id=${selectedChapter.id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      const updatedResult = await updatedResponse.json();

      if (updatedResponse.ok) {
        setResources(updatedResult.data);
      }
      console.log(result);
      setTitle("");
      setDescription("");
      setType("");
      setUrl("");
      setDifficulty("");
      setForm(false);
    } catch (error) {
      console.error("Error adding resource:", error);
    }
  }
  useEffect(() => {
    if (currentUser) {
      fetchSavedResources();
    } else {
      setSavedResources([]);
      setSavedResourceIds([]);
    }
  }, [currentUser]);
  async function fetchActiveChapter() {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("http://localhost:5000/learning/active-chapter",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      const result = await response.json();
      if (!response.ok) {
        console.error(result.message);
        return;
      }
      if (!result.data) return;
      const chapter = chapters.find(
        item => Number(item.id) === Number(result.data.active_chapter_id)
      );
      if (chapter) {
        setSelectedChapter(chapter);
      }
    } catch (error) {
      console.error("Error fetching active chapter:", error);
    }
  }

  async function handleResetPassword() {
    if (!resetEmail.trim() || !newPassword || !confirmPassword) {
      setResetMessage("Please fill all fields");
      return;
    }

    if (newPassword.length < 8) {
      setResetMessage("Password must be at least 8 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetMessage("Passwords do not match");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: resetEmail,
            newPassword
          })
        }
      );

      const result = await response.json();
      if (!response.ok) {
        setResetMessage(result.message);
        return;
      }
      setResetMessage("Password reset successfully! Please log in.");
      setResetEmail("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Reset password error:", error);
      setResetMessage("Unable to connect to server");
    }
  }
  async function handleLogin() {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setEmailError("Please enter a valid email");
      return;
    } else {
      setEmailError("");
    }

    if (password.trim() === "") {
      setPasswordError("Please enter your password");
      return;
    } else {
      setPasswordError("");
    }

    try {
      const response = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok || !data.token) {
        setLoginError(data.message || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);

      setPage("Dashboard");
      setCurrentUser(data.user);
      setLoginError("");

    } catch (error) {
      console.error("Login error:", error);
      setLoginError("Unable to connect to server");
    }
  }
  async function handleRegister() {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.trim() === "") {
      setNameError("Please enter your name");
      return;
    } else {
      setNameError("");
    }

    if (!emailPattern.test(email.trim())) {
      setEmailError("Please enter a valid email");
      return;
    } else {
      setEmailError("");
    }

    if (password.trim().length < 8) {
      setPasswordError("Password must be at least 8 characters long");
      return;
    } else {
      setPasswordError("");
    }

    try {
      const response = await fetch("http://localhost:5000/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name,
          email: email,
          password: password
        })
      });
      const data = await response.json();

      if (!response.ok) {
        setLoginError(data.message || "Registration failed");
        return;
      }
      if (!data.token) {
        setLoginError("Registration successful, but token was not received");
        return;
      }

      localStorage.setItem("token", data.token);
      setName("");
      setEmail("");
      setPassword("");
      setLoginError("");
      setCurrentUser(data.user);
      setPage("Dashboard");

    } catch (error) {
      console.error("Registration error:", error);
      setLoginError("Unable to connect to server");
    }
  }
  async function handleLogout() {
    localStorage.removeItem("token");
    setCurrentUser(null);
    setPage("start");
    setAuthMode("login");
  }
  async function handleOpenResource(resource) {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:5000/resources/${resource.id}/start`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      const result = await response.json();
      if (!response.ok) {
        console.error("Unable to save history:", result.message);
      }
    } catch (error) {
      console.error("History error:", error);
    }
  }
  useEffect(() => {
    async function fetchChapters() {
      try {
        const response = await fetch("http://localhost:5000/chapters");
        const result = await response.json();
        console.log("Chapters API status:", response.status);
        console.log("Chapters API response:", result);
        if (response.ok) {
          setChapters(result.data);
        }
      } catch (error) {
        console.error("Error fetching chapters:", error);
      }
    }

    fetchChapters();
  }, []);
  const fetchLearningHistory = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/resources/history", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const result = await response.json();
      console.log("History resources:", result.data);
      if (response.ok) {
        setLearningHistory(result.data);
      } else {
        console.error(result.message);
      }
    } catch (error) {
      console.error("Error fetching learning history:", error);
    }
  };
  useEffect(() => {
    if (page === "History") {
      fetchLearningHistory();
    }
  }, [page]);
  const handleEnterToNextInput = (e) => {
    if (e.key !== "Enter") return;
    const fields = Array.from(
      e.currentTarget.querySelectorAll(
        'input:not([type="hidden"]):not([disabled]), select:not([disabled])'
      )
    );

    const currentIndex = fields.indexOf(e.target);

    if (currentIndex === -1) return;

    e.preventDefault();

    const nextField = fields[currentIndex + 1];

    if (nextField) {
      nextField.focus();
    }
  };

  async function handleAddChapter(e) {
    e.preventDefault();
    setChapterError("");
    setChapterSuccess("");
    if (!chapterName.trim()) {
      setChapterError("Please enter chapter name");
      return;
    }
    try {
      const response = await fetch("http://localhost:5000/chapters", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          name: chapterName,
          description: chapterDescription
        })
      });
      const data = await response.json();
      if (!response.ok) {
        setChapterError(data.message || "Unable to add chapter");
        return;
      }
      setChapters((previousChapters) => [
        ...previousChapters,
        data.chapter
      ]);
      setChapterName("");
      setChapterDescription("");
      setChapterSuccess("Chapter added successfully!");
      setPage("Chapters");
    } catch (error) {
      console.error("Add chapter error:", error);
      setChapterError("Unable to connect to server");
    }
  }
  return (
    <>
      {
        page === "start" &&
        (
          <div className="App">
            <div className='part'>
              <div className="info">
                <h1>
                  {authMode === "login" ? "Log In" : "Create Account"}
                </h1>
                <form onKeyDown={handleEnterToNextInput}>
                  <label htmlFor="name">Username</label>
                  <input type="text" placeholder='Enter your username' value={name} onChange={(e) => {
                    setName(e.target.value)
                    if (e.target.value.trim() !== "") {
                      setNameError("");
                    }
                  }} />

                  {nameError && <p className="error">{nameError}</p>}
                  <label htmlFor="Email">Email</label>
                  <input type="email" placeholder='Enter your Email' value={email} onChange={(e) => {
                    setEmail(e.target.value)
                  }} />
                  {emailError && <p className="error">{emailError}</p>}
                  <label htmlFor="Password">Password</label>
                  <div className="password-container">
                    <input type={showpassword ? "text" : "password"} placeholder='Enter your password' value={password} onChange={(e) => {
                      setPassword(e.target.value)
                    }} />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}>
                      {showpassword ? (
                        <EyeSlashIcon className="h-5 w-5" />
                      ) : (
                        <EyeIcon className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {passwordError && <p className="error">{passwordError}</p>}
                </form>
                <button
                  type="button"
                  onClick={() => {
                    setPage("forgotPassword");
                    setResetMessage("");
                  }}
                >
                  Forgot Password?
                </button>
                <div className="login">
                  <button onClick={handleLogin}>
                    Log In</button>
                  <button type="button" onClick={() => { handleRegister() }}>Sign Up</button>
                  {loginError && <p className="error">{loginError}</p>}
                </div>
              </div>
            </div>
          </div >
        )
      }
      {page === "forgotPassword" && (
        <div className="App">
          <div className="part">
            <div className="info">
              <h1>Forgot Password</h1>
              <form onKeyDown={handleEnterToNextInput}>
                <label>Email</label>
                <input
                  type="email"
                  placeholder="Enter your registered email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                />
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </form>
              {resetMessage && <p>{resetMessage}</p>}
              <button onClick={handleResetPassword}>
                Reset Password
              </button>
              <button onClick={() => {
                setPage("start");
                setResetMessage("");
              }}>
                Back to Login
              </button>
            </div>
          </div>
        </div>
      )}
      {page === "Chapters" && currentUser?.role === "admin" && (
        <button onClick={() => setPage("AddChapter")}>
          + Add Chapter
        </button>
      )}
      {
        page === "Dashboard" && (
          <div className="apart">
            <div className="sidenav">
              <div className="options">
                <div className="Top">
                  <img src="/pythonlogo.png" alt="python logo" className="logo" />
                  <h1>python</h1>
                  <h2><strong>Resource Hub</strong></h2>
                  <p>Learn.Share.Review.Grow</p>
                </div>
                <button>🏠 Dashboard</button>
                <button onClick={() => {
                  setPage("Chapters")
                }}>📖 Chapters</button>
                <button onClick={() =>
                  setPage("History")
                }>➕ History</button>
              </div>
            </div>
            <div className="main">
              <div className="search">
                <input type="text" placeholder='🔎 Search for chapters, topics or resources...' />
                <h3>Welcome, {currentUser?.name}</h3>
                <button onClick={handleLogout}>
                  Logout
                </button>
              </div>
              <img src="/Welcome_Banner_No_Name.png" alt="wecome banner" className="banner" />

              <div className="chapter-container">

                <div className="chapter-card">
                  <button onClick={() => setPage("Chapters")}>
                    <h2><strong>{chapters.length}</strong></h2>
                    <h2>📚 Chapters</h2>
                  </button>
                </div>

                <div className="chapter-card">
                  <button onClick={() => setPage("History")}>
                    <h2><strong>{dashboardStats.watched_chapters}</strong></h2>
                    <h2>🎯 Watched</h2>
                  </button>
                </div>

                <div className="chapter-card">
                  <button onClick={() => setPage("Saved")}>
                    <h2><strong>{dashboardStats.saved_resources}</strong></h2>
                    <h2>⭐ Saved</h2>
                  </button>
                </div>

              </div>

            </div>
          </div>
        )
      }
      {
        page === "History" && (
          <div className="history-page">
            <h1>My Learning History</h1>
            <button onClick={() => setPage("Dashboard")}>
              Back to Dashboard
            </button>
            <div className="history-container">
              {learningHistory.length === 0 ? (
                <p>No learning history found.</p>
              ) : (
                learningHistory.map((resource) => (
                  <div className="history-card" key={resource.id}>
                    <h3>{resource.title}</h3>
                    <p>{resource.description}</p>
                    <p>Type: {resource.type}</p>
                    <p>
                      Status: {resource.status === "completed"
                        ? "Completed"
                        : "In Progress"}
                    </p>
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open Again
                    </a>
                    <p>
                      Last Viewed: {new Date(resource.last_viewed_at).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )
      }
      {page === "Saved" && (
        <div className="history-page">
          <h1>My Saved Resources ⭐</h1>

          <button onClick={() => setPage("Dashboard")}>
            Back to Dashboard
          </button>

          <div className="history-container">
            {savedResources.length === 0 ? (
              <p>You haven't saved any resources yet.</p>
            ) : (
              savedResources.map((resource) => (
                <div className="history-card" key={resource.id}>
                  <h3>{resource.title}</h3>
                  <p>{resource.description}</p>
                  <p>Type: {resource.type}</p>

                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open Resource
                  </a>

                  <button onClick={() => handleSave(resource)}>
                    Remove from Saved
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      {page === "AddChapter" && (
        <div className="add-chapter-page">
          <h2>Add New Chapter</h2>
          <p>Create a new learning chapter for students.</p>

          <form
            onSubmit={handleAddChapter}
            onKeyDown={handleEnterToNextInput}
          >
            <div className="form-group">
              <label>Chapter Name</label>
              <input
                type="text"
                placeholder="Enter chapter name"
                value={chapterName}
                onChange={(e) => setChapterName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Chapter Description</label>
              <textarea
                placeholder="Enter chapter description"
                value={chapterDescription}
                onChange={(e) => setChapterDescription(e.target.value)}
              />
            </div>

            {chapterError && (
              <p className="error">{chapterError}</p>
            )}

            {chapterSuccess && (
              <p className="success">{chapterSuccess}</p>
            )}

            <button type="submit">Add Chapter</button>

            <button
              type="button"
              onClick={() => setPage("Dashboard")}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {
        page === "Chapters" && selectedChapter === null && (
          <div className="Chapters-page">
            <h1 id="top">Python All the Chapters</h1>
            {selectedChapter === null ? (
              <h3>All Chapters</h3>
            ) : (
              <h1>{selectedChapter} Resources</h1>
            )}
            <div className="Chapter-card">
              <p>Total chapters: {chapters.length}</p>
              {chapters.map((chapter) => (
                <div className="chapters" key={chapter.id}>
                  <h3>{chapter.name}</h3>
                  <p>{chapter.description}</p>
                  <button onClick={() => setSelectedChapter(chapter)}>
                    View Resources
                  </button>
                </div>
              ))}
            </div>
            <button onClick={() => setPage("Dashboard")}>back</button>
          </div>
        )
      }
      {
        page === "Chapters" && selectedChapter !== null && (
          <div className="resource-page">
            <h1>{selectedChapter.name} Resources</h1>
            <div className="resource-container">
              <div className="source">
                <button onClick={() => setSelectedType("All")} className={selectedType === "All" ? "active" : ""}>All</button>
                <button onClick={() => setSelectedType("Video")} className={selectedType === "Video" ? "active" : ""}>Video</button>
                <button onClick={() => setSelectedType("PDF")} className={selectedType === "PDF" ? "active" : ""}>PDF</button>
                <button onClick={() => setSelectedType("Notes")} className={selectedType === "Notes" ? "active" : ""}>Notes</button>
                <button onClick={() => setSelectedType("Practice")} className={selectedType === "Practice" ? "active" : ""}>Practice</button>
                <button onClick={() => setForm(prev => !prev)}>+Add Resources</button>
                {form && (
                  <div className="center">
                    <h2 className="resource-heading">+Add New Resource </h2>
                    <p>share a useful python learning resources with others</p>
                    <form className="resource-form" onSubmit={handleSubmit}>
                      <div>
                        <label htmlFor='Resource Title'>Resource Title</label>
                        <input type="text" placeholder='Enter resource title' value={title} onChange={(e) => setTitle(e.target.value)} />
                      </div>
                      <div>
                        <label htmlFor='Description'>Description</label>
                        <textarea name="Description" id="Describe" placeholder='Describe what students will learn' value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
                      </div>
                      <div>
                        <label htmlFor="Resource-Type">Resource Type</label>
                        <select className="option" value={type} onChange={(e) => setType(e.target.value)}>
                          <option>Video</option>
                          <option>PDF</option>
                          <option>Notes</option>
                          <option>Practice</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="Resourcee URL">Resource URL</label>
                        <input type="url" placeholder='Paste resource link' value={url} onChange={(e) => setUrl(e.target.value)} />
                      </div>
                      <div>
                        <label htmlFor='Difficulty Level'>Difficulty Level</label>
                        <select className="option" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                          <option>Beginner</option>
                          <option>Intermediate</option>
                          <option>Advanced</option>
                        </select>
                      </div>
                      <button type="submit" className="submit" >Submit</button>
                      <button type="button" className="Back" onClick={() => setForm(false)}>Back</button>
                    </form>
                  </div>
                )}
              </div>
              <input className="resource-search" type="text" placeholder="ask whatever we want" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              <div className="resource-grid">
                <button onClick={() => setSelectedChapter(null)}>Back</button>
                {reso.map((resource) => (
                  <div className="resource-card"
                    key={resource.id}
                    onClick={() => setSelectedResource(resource)}
                  >
                    <img src={`/thumbnails/${resource.type.toLowerCase()}.png`} alt={resource.type} />

                    <h3>{resource.title}</h3>

                    <p>{resource.description}</p>

                    <span className="resource-type">{resource.type}</span>
                    <button onClick={(event) => {
                      event.stopPropagation();
                      handleLike(resource);
                    }}>{resource.is_liked ? "❤️" : "🤍"}{resource.like_count}
                    </button>
                    <button onClick={(event) => {
                      event.stopPropagation();
                      handleSave(resource);
                    }}>
                      {savedResourceIds.includes(Number(resource.id)) ? "🔖 Saved" : "☆ Save"}
                    </button>
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleOpenResource(resource);
                      }}
                    >
                      Open Resource
                    </a>
                  </div>
                ))}
              </div>
            </div>
            {selectedResource !== null && (
              <div className="resource-details">
                <h2>{selectedResource.title}</h2>
                <p>{selectedResource.description}</p>
                <span>{selectedResource.type}</span>
                <button onClick={() => setSelectedResource(null)}>Back to Resources</button>
              </div>
            )}
          </div>
        )
      }
    </>
  )
}
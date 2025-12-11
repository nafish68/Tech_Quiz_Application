import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  BookOpen,
  Code,
  Database,
  Coffee,
  Cpu,
  Globe,
  Layout,
  ChevronRight,
  ChevronDown,
  CheckCircle,
  XCircle,
  Award,
  Terminal,
  Star,
  Trophy,
  Sparkles,
  Zap,
  Target,
  Menu,
  X,
} from "lucide-react";

import { sidebarStyles } from "../../assets/dummyStyles";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const Sidebar = () => {
  const [selectedTech, setSelectedTech] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const submittedRef = useRef(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const asideRef = useRef(null);

  const resultsRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsSidebarOpen(true);
      else setIsSidebarOpen(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (window.innerWidth < 768) {
      if (isSidebarOpen) document.body.style.overflow = "hidden";
      else document.body.style.overflow = "";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  const technologies = [
    { id: "html", name: "HTML", icon: <Globe size={20} />, color: "bg-orange-50 text-orange-600 border-orange-200" },
    { id: "css", name: "CSS", icon: <Layout size={20} />, color: "bg-blue-50 text-blue-600 border-blue-200" },
    { id: "js", name: "JavaScript", icon: <Code size={20} />, color: "bg-yellow-50 text-yellow-600 border-yellow-200" },
    { id: "react", name: "React", icon: <Cpu size={20} />, color: "bg-cyan-50 text-cyan-600 border-cyan-200" },
    { id: "node", name: "Node.js", icon: <Code size={20} />, color: "bg-green-50 text-green-600 border-green-200" },
    { id: "mongodb", name: "MongoDB", icon: <Database size={20} />, color: "bg-emerald-50 text-emerald-600 border-emerald-200" },
    { id: "java", name: "Java", icon: <Coffee size={20} />, color: "bg-red-50 text-red-600 border-red-200" },
    { id: "python", name: "Python", icon: <Terminal size={20} />, color: "bg-indigo-50 text-indigo-600 border-indigo-200" },
    { id: "cpp", name: "C++", icon: <Code size={20} />, color: "bg-purple-50 text-purple-600 border-purple-200" },
    { id: "bootstrap", name: "Bootstrap", icon: <Layout size={20} />, color: "bg-pink-50 text-pink-600 border-pink-200" },
  ];

  const levels = [
    { id: "basic", name: "Basic", questions: 20, icon: <Star size={16} />, color: "bg-green-50 text-green-600" },
    { id: "intermediate", name: "Intermediate", questions: 40, icon: <Zap size={16} />, color: "bg-blue-50 text-blue-600" },
    { id: "advanced", name: "Advanced", questions: 60, icon: <Target size={16} />, color: "bg-purple-50 text-purple-600" },
  ];

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const handleTechSelect = (techId) => {
    if (selectedTech === techId) {
      setSelectedTech(null);
      setSelectedLevel(null);
    } else {
      setSelectedTech(techId);
      setSelectedLevel(null);
    }
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResults(false);
    submittedRef.current = false;
    setQuestions([]);

    if (window.innerWidth < 768) setIsSidebarOpen(true);

    setTimeout(() => {
      const el = asideRef.current?.querySelector(`[data-tech="${techId}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  };

  const getAuthHeader = () => {
    const token = localStorage.getItem("token") || localStorage.getItem("authToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchQuestions = async (techId, levelId) => {
    if (!techId || !levelId) return;
    setLoadingQuestions(true);
    setQuestions([]);
    try {
      const levelConfig = levels.find((l) => l.id === levelId);
      const count = levelConfig ? levelConfig.questions : 20;
      const res = await axios.get(`${API_BASE}/api/questions`, {
        params: { technology: techId, level: levelId, count },
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        timeout: 10000,
      });

      if (res.data && res.data.success && Array.isArray(res.data.questions)) {
        if (!res.data.questions.length) {
          toast.warn("No questions found in database for this quiz.");
        }
        setQuestions(res.data.questions);
      } else {
        toast.warn("Unexpected response while loading questions.");
      }
    } catch (err) {
      console.error("Error fetching questions:", err?.response?.data || err);
      if (err?.response?.status === 404) {
        toast.error("No questions found in database for this technology/level.");
      } else if (err?.response?.status === 401) {
        toast.error("Please login again to write quiz.");
      } else {
        toast.error("Failed to load questions from server.");
      }
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleLevelSelect = (levelId) => {
    setSelectedLevel(levelId);
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResults(false);
    submittedRef.current = false;

    fetchQuestions(selectedTech, levelId);

    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleAnswerSelect = (answerIndex) => {
    const newAnswers = { ...userAnswers, [currentQuestion]: answerIndex };
    setUserAnswers(newAnswers);
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((prev) => prev + 1);
      } else {
        setShowResults(true);
      }
    }, 500);
  };

  const getQuestions = () => questions || [];

  const calculateScore = () => {
    const qs = getQuestions();
    let correct = 0;
    qs.forEach((question, index) => {
      if (userAnswers[index] === question.correctAnswer) correct++;
    });
    return {
      correct,
      total: qs.length,
      percentage: qs.length ? Math.round((correct / qs.length) * 100) : 0,
    };
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResults(false);
    submittedRef.current = false;
  };

  const qs = getQuestions();
  const currentQ = qs[currentQuestion];
  const score = calculateScore();

  const getPerformanceStatus = () => {
    if (score.percentage >= 90)
      return { text: "Outstanding!", color: "bg-gradient-to-r from-amber-200 to-amber-300", icon: <Sparkles className="text-amber-800" /> };
    if (score.percentage >= 75)
      return { text: "Excellent!", color: "bg-gradient-to-r from-blue-200 to-indigo-200", icon: <Trophy className="text-blue-800" /> };
    if (score.percentage >= 60)
      return { text: "Good Job!", color: "bg-gradient-to-r from-green-200 to-teal-200", icon: <Award className="text-green-800" /> };
    return { text: "Keep Practicing", color: "bg-gradient-to-r from-gray-200 to-gray-300", icon: <BookOpen className="text-gray-800" /> };
  };

  const performance = getPerformanceStatus();

  const submitResult = async () => {
    if (submittedRef.current) return;
    if (!selectedTech || !selectedLevel) return;
    if (!qs.length) return;

    const answersPayload = qs.map((q, idx) => ({
      question: q.question || "",
      options: Array.isArray(q.options) ? q.options : [],
      correctAnswer: typeof q.correctAnswer === "number" ? q.correctAnswer : -1,
      selectedAnswer: typeof userAnswers[idx] === "number" ? userAnswers[idx] : -1,
    }));

    const payload = {
      title: `${selectedTech.toUpperCase()} - ${selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)} quiz`,
      technology: selectedTech,
      level: selectedLevel,
      totalQuestions: score.total,
      correct: score.correct,
      wrong: score.total - score.correct,
      answers: answersPayload,
    };

    try {
      submittedRef.current = true;
      toast.info("Saving your result...");
      const res = await axios.post(`${API_BASE}/api/results`, payload, {
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        timeout: 10000,
      });
      if (res.data && res.data.success) toast.success("Result saved!");
      else {
        toast.warn("Result not saved. Server responded unexpectedly.");
        submittedRef.current = false;
      }
    } catch (err) {
      submittedRef.current = false;
      console.error("Error saving result:", err?.response?.data || err);
      toast.error("Could not save result. Check network / server.");
    }
  };

  useEffect(() => {
    if (showResults && qs.length) submitResult();
  }, [showResults]); 

  
  const buildPrintHtml = () => {
    const sanitizedTitle = `${(selectedTech || "Quiz").toUpperCase()} - ${(selectedLevel || "").charAt(0).toUpperCase() + (selectedLevel || "").slice(1)} Result`;
    const now = new Date();
    const dateStr = now.toLocaleString();

    const printCss = `
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial; background: #fff; color: #111827; margin: 0; padding: 20px; }
      .card { max-width: 900px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; }
      .card-header { display:flex; justify-content:space-between; align-items:center; padding: 20px; border-bottom: 1px solid #eef2f7; }
      .card-title { font-size: 20px; font-weight: 700; }
      .meta { font-size: 13px; color: #6b7280; }
      .card-body { padding: 18px; }
      .question { margin-bottom: 14px; padding: 12px; border-radius: 8px; border: 1px solid #e6edf3; background: #fff; }
      .q-title { font-weight: 600; margin-bottom: 8px; color: #111827; }
      .option { padding: 8px 10px; margin: 6px 0; border-radius: 6px; display:flex; justify-content:space-between; align-items:center; }
      .option.correct { background: #ecfdf5; border: 1px solid #bbf7d0; color: #065f46; }
      .option.wrong { background: #fff1f2; border: 1px solid #fecaca; color: #7f1d1d; }
      .option.neutral { background: #f8fafc; border: 1px solid #e6edf3; color:#111827; }
      .footer { padding: 12px 20px; border-top: 1px solid #eef2f7; text-align:right; font-size:13px; color:#6b7280; }
      @media print {
        body { margin: 0; }
        .card { box-shadow: none; border: none; border-radius: 0; }
      }
    `;

    const questionsHtml = qs.map((q, idx) => {
      const selected = userAnswers[idx];
      const correct = q.correctAnswer;
      const attempted = typeof selected === "number" && selected >= 0;
      const headerBadge = !attempted ? `<span style="font-size:12px;color:#6b7280;">Not Attempted</span>` : selected === correct ? `<span style="font-size:12px;color:#065f46;font-weight:600;">Correct</span>` : `<span style="font-size:12px;color:#7f1d1d;font-weight:600;">Wrong</span>`;

      const optionsHtml = (Array.isArray(q.options) ? q.options : []).map((opt, oi) => {
        const isCorrect = oi === correct;
        const isSelected = oi === selected;
        const cls = isCorrect ? "correct" : isSelected ? "wrong" : "neutral";
        const marker = String.fromCharCode(65 + oi) + ".";
        return `<div class="option ${cls}">
          <div style="display:flex;gap:8px;align-items:center;"><strong style="width:20px;display:inline-block;">${marker}</strong><div>${escapeHtml(opt)}</div></div>
          <div style="min-width:24px;">${isCorrect ? "✓" : isSelected ? "✕" : ""}</div>
        </div>`;
      }).join("");

      return `<div class="question">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div class="q-title">Question ${idx + 1}: ${escapeHtml(q.question)}</div>
          <div>${headerBadge}</div>
        </div>
        <div>${optionsHtml}</div>
      </div>`;
    }).join("");

    const html = `
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Quiz Result - ${escapeHtml(sanitizedTitle)}</title>
          <style>${printCss}</style>
        </head>
        <body>
          <div class="card">
            <div class="card-header">
              <div>
                <div class="card-title">${escapeHtml(sanitizedTitle)}</div>
                <div class="meta">Generated: ${escapeHtml(dateStr)}</div>
              </div>
              <div style="text-align:right">
                <div style="font-weight:700;">Score: ${score.correct} / ${score.total}</div>
                <div style="color:#6b7280;">Accuracy: ${score.percentage}%</div>
              </div>
            </div>
            <div class="card-body">
              ${questionsHtml}
            </div>
            <div class="footer">Tech Quiz Master — ${escapeHtml(window.location.hostname || "local")}</div>
          </div>

          <script>
            // print automatically, then close window after short delay
            window.onload = function () {
              setTimeout(function() { window.print(); }, 250);
              // close after print dialog opens (best-effort)
              window.onafterprint = function(){ try { window.close(); } catch(e){} };
            };
          </script>
        </body>
      </html>
    `;

    return html;
  };

  const escapeHtml = (str) => {
    if (str === null || str === undefined) return "";
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  };

  const handleDownloadPdf = () => {
    try {
      const html = buildPrintHtml();
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);

      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) {
        toast.error("Pop-up blocked. Allow pop-ups for this site to download PDF.");
        URL.revokeObjectURL(url);
        return;
      }

      setTimeout(() => {
        try {
          URL.revokeObjectURL(url);
        } catch (e) {
        }
      }, 30000);
    } catch (e) {
      console.error("PDF generation error:", e);
      toast.error("Could not create PDF. Check console for details.");
    }
  };

  return (
    <div className={sidebarStyles.pageContainer}>
      {isSidebarOpen && (
        <div
          onClick={() => window.innerWidth < 768 && setIsSidebarOpen(false)}
          className={sidebarStyles.mobileOverlay}
          aria-hidden
        />
      )}

      <div className={sidebarStyles.mainContainer}>
        <aside
          ref={asideRef}
          className={`${sidebarStyles.sidebar} ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
          aria-hidden={!isSidebarOpen && window.innerWidth < 768}
        >
          <div className={sidebarStyles.sidebarHeader}>
            <div className={sidebarStyles.headerDecoration1} />
            <div className={sidebarStyles.headerDecoration2} />

            <div className={sidebarStyles.headerContent}>
              <div className={sidebarStyles.logoContainer}>
                <div className={sidebarStyles.logoIcon}>
                  <BookOpen size={28} className="text-indigo-700" />
                </div>
                <div>
                  <h1 className={sidebarStyles.logoTitle}>Tech Quiz Master</h1>
                  <p className={sidebarStyles.logoSubtitle}>Test your knowledge & improve skills</p>
                </div>
              </div>

              <button onClick={toggleSidebar} className={sidebarStyles.closeButton} aria-label="Close sidebar">
                <X size={20} />
              </button>
            </div>
          </div>

          <div className={sidebarStyles.sidebarContent}>
            <div className={sidebarStyles.technologiesHeader}>
              <h2 className={sidebarStyles.technologiesTitle}>Technologies</h2>
              <span className={sidebarStyles.technologiesCount}>{technologies.length} options</span>
            </div>

            {technologies.map((tech) => (
              <div key={tech.id} className={sidebarStyles.techItem} data-tech={tech.id}>
                <button
                  onClick={() => handleTechSelect(tech.id)}
                  className={`${sidebarStyles.techButton} ${
                    selectedTech === tech.id ? `${tech.color} ${sidebarStyles.techButtonSelected}` : sidebarStyles.techButtonNormal
                  }`}
                >
                  <div className={sidebarStyles.techButtonContent}>
                    <span className={`${sidebarStyles.techIcon} ${tech.color}`}>{tech.icon}</span>
                    <span className={sidebarStyles.techName}>{tech.name}</span>
                  </div>
                  {selectedTech === tech.id ? <ChevronDown size={18} className="text-current" /> : <ChevronRight size={18} className="text-gray-400" />}
                </button>

                {selectedTech === tech.id && (
                  <div className={sidebarStyles.levelsContainer}>
                    <h3 className={sidebarStyles.levelsTitle}>
                      <span>Select Difficulty</span>
                      <span className={sidebarStyles.techBadge}>{technologies.find((t) => t.id === selectedTech).name}</span>
                    </h3>

                    {levels.map((level) => (
                      <button
                        key={level.id}
                        onClick={() => handleLevelSelect(level.id)}
                        className={`${sidebarStyles.levelButton} ${
                          selectedLevel === level.id ? `${level.color} ${sidebarStyles.levelButtonSelected}` : sidebarStyles.levelButtonNormal
                        }`}
                      >
                        <div className={sidebarStyles.levelButtonContent}>
                          <span className={`${sidebarStyles.levelIcon} ${selectedLevel === level.id ? "bg-white/40" : "bg-gray-100"}`}>{level.icon}</span>
                          <span>{level.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className={sidebarStyles.sidebarFooter}>
            <div className={sidebarStyles.footerContent}>
              <div className={sidebarStyles.footerContentCenter}>
                <p>Master your skills one quiz at a time</p>
                <p className={sidebarStyles.footerHighlight}>Keep Learning, Keep Growing!</p>
              </div>
            </div>
          </div>
        </aside>

        <main className={sidebarStyles.mainContent} style={{ overflowY: "auto" }}>
          <div className={sidebarStyles.mobileHeader}>
            <button onClick={toggleSidebar} className={sidebarStyles.menuButton}>
              <Menu size={20} />
            </button>

            <div className={sidebarStyles.mobileTitle}>
              {selectedTech ? (
                <div className={sidebarStyles.mobileTechInfo}>
                  <div className={`${sidebarStyles.mobileTechIcon} ${technologies.find((t) => t.id === selectedTech).color}`}>
                    {technologies.find((t) => t.id === selectedTech).icon}
                  </div>
                  <div className={sidebarStyles.mobileTechText}>
                    <div className={sidebarStyles.mobileTechName}>{technologies.find((t) => t.id === selectedTech).name}</div>
                    <div className={sidebarStyles.mobileTechLevel}>
                      {selectedLevel ? `${selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)} level` : "Select level"}
                    </div>
                  </div>
                </div>
              ) : (
                <div className={sidebarStyles.mobilePlaceholder}>Select a technology from the menu</div>
              )}
            </div>
          </div>

          {selectedTech && !selectedLevel && (
            <div className={sidebarStyles.mobileLevels}>
              <div className={sidebarStyles.mobileLevelsContainer}>
                {levels.map((l) => (
                  <button key={l.id} onClick={() => handleLevelSelect(l.id)} className={sidebarStyles.mobileLevelButton}>
                    {l.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!selectedTech ? (
            <div className={sidebarStyles.welcomeContainer}>
              <div className={sidebarStyles.welcomeContent}>
                <div className={sidebarStyles.welcomeIcon}>
                  <Award size={64} className="text-indigo-700" />
                </div>
                <h2 className={sidebarStyles.welcomeTitle}>Welcome to Tech Quiz Master</h2>
                <p className={sidebarStyles.welcomeDescription}>
                  Select a technology from the sidebar to start your quiz journey. Test your knowledge at basic, intermediate, or advanced levels.
                </p>

                <div className={sidebarStyles.featuresGrid}>
                  <div className={sidebarStyles.featureCard}>
                    <div className={sidebarStyles.featureIcon}>
                      <Star size={20} />
                    </div>
                    <h3 className={sidebarStyles.featureTitle}>Multiple Technologies</h3>
                    <p className={sidebarStyles.featureDescription}>HTML, CSS, JavaScript, React, and more</p>
                  </div>

                  <div className={sidebarStyles.featureCard}>
                    <div className={sidebarStyles.featureIcon}>
                      <Zap size={20} />
                    </div>
                    <h3 className={sidebarStyles.featureTitle}>Three Difficulty Levels</h3>
                    <p className={sidebarStyles.featureDescription}>Basic, Intermediate, and Advanced challenges</p>
                  </div>

                  <div className={sidebarStyles.featureCard}>
                    <div className={sidebarStyles.featureIcon}>
                      <Target size={20} />
                    </div>
                    <h3 className={sidebarStyles.featureTitle}>Instant Feedback</h3>
                    <p className={sidebarStyles.featureDescription}>Get detailed results and performance analysis</p>
                  </div>
                </div>

                <div className={sidebarStyles.welcomePrompt}>
                  <p className={sidebarStyles.welcomePromptText}>
                    <Sparkles size={16} className="mr-2" />
                    Select any technology to begin your learning adventure!
                  </p>
                </div>
              </div>
            </div>
          ) : !selectedLevel ? (
            <div className={sidebarStyles.levelSelectionContainer}>
              <div className={sidebarStyles.levelSelectionContent}>
                <div className={`${sidebarStyles.techSelectionIcon} ${technologies.find((t) => t.id === selectedTech).color}`}>
                  {technologies.find((t) => t.id === selectedTech).icon}
                </div>
                <h2 className={sidebarStyles.techSelectionTitle}>{technologies.find((t) => t.id === selectedTech).name} Quiz</h2>
                <p className={sidebarStyles.techSelectionDescription}>Select a difficulty level to begin your challenge</p>

                <div className={sidebarStyles.techSelectionPrompt}>
                  <p className={sidebarStyles.techSelectionPromptText}>
                    Get ready to test your {technologies.find((t) => t.id === selectedTech).name} skills!
                  </p>
                </div>
              </div>
            </div>
          ) : loadingQuestions ? (
            <div className={sidebarStyles.loadingContainer}>
              <div className={sidebarStyles.loadingContent}>
                <div className={sidebarStyles.loadingSpinner} />
                <h3 className={sidebarStyles.loadingTitle}>Preparing Your Quiz</h3>
                <p className={sidebarStyles.loadingDescription}>Loading questions from server.</p>
              </div>
            </div>
          ) : showResults ? (
            <div className="max-w-4xl mx-auto py-6">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="rounded-full bg-indigo-50 p-3">
                      <BookOpen size={22} className="text-indigo-700" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">Your Result</h3>
                      <p className="text-sm text-slate-500">Compact review — shows only correct/wrong answers</p>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-4">
                    <div>
                      <div className="text-sm text-slate-500">Score</div>
                      <div className="text-xl font-bold text-slate-900">{score.correct} / {score.total}</div>
                      <div className="text-xs text-slate-600 mt-1">Accuracy: {score.percentage}%</div>
                    </div>

                    <div>
                      <button
                        onClick={handleDownloadPdf}
                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-sm"
                      >
                        Download PDF
                      </button>
                    </div>
                  </div>
                </div>

                <div ref={resultsRef} className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                  {qs && qs.length ? (
                    qs.map((question, qIndex) => {
                      const selected = userAnswers[qIndex];
                      const correct = question.correctAnswer;
                      const attempted = typeof selected === "number" && selected >= 0;
                      const isCorrect = attempted && selected === correct;

                      return (
                        <div key={qIndex} className="bg-white border border-gray-100 rounded-xl p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <div className="text-sm text-slate-500">Question {qIndex + 1}</div>
                              <div className="mt-1 font-medium text-slate-900">{question.question}</div>
                            </div>

                            <span className={`text-xs px-2 py-1 rounded-full ${
                              !attempted
                                ? "bg-slate-100 text-slate-600"
                                : isCorrect
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                : "bg-rose-50 text-rose-700 border border-rose-100"
                            }`}>
                              {!attempted ? "Not Attempted" : isCorrect ? "Correct" : "Wrong"}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {Array.isArray(question.options) && question.options.map((opt, optIndex) => {
                              const optIsCorrect = optIndex === correct;
                              const optIsSelected = optIndex === selected;
                              const baseClasses = "flex items-center gap-3 px-3 py-2 rounded-md border text-sm";
                              let borderColor = "border-slate-200";
                              let bgColor = "bg-white";
                              if (optIsCorrect) {
                                borderColor = "border-emerald-200";
                                bgColor = "bg-emerald-50";
                              } else if (optIsSelected) {
                                borderColor = "border-rose-200";
                                bgColor = "bg-rose-50";
                              }

                              return (
                                <div key={optIndex} className={`${baseClasses} ${borderColor} ${bgColor}`}>
                                  <div className="w-6 text-center font-semibold">{String.fromCharCode(65 + optIndex)}.</div>
                                  <div className="flex-1 text-slate-800">{opt}</div>
                                  <div className="w-6 flex justify-center">
                                    {optIsCorrect && <CheckCircle size={18} className="text-emerald-600" />}
                                    {!optIsCorrect && optIsSelected && <XCircle size={18} className="text-rose-600" />}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-sm text-slate-500">No questions to show.</div>
                  )}
                </div>
              </div>
            </div>
          ) : currentQ ? (
            <div className={sidebarStyles.quizContainer}>
              <div className={sidebarStyles.quizHeader}>
                <div className={sidebarStyles.quizTitleContainer}>
                  <h1 className={sidebarStyles.quizTitle}>
                    {technologies.find((t) => t.id === selectedTech).name} - {selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)} Level
                  </h1>
                  <span className={sidebarStyles.quizCounter}>Question {currentQuestion + 1} of {qs.length}</span>
                </div>

                <div className={sidebarStyles.progressBar}>
                  <div className={sidebarStyles.progressFill} style={{ width: `${((currentQuestion + 1) / (qs.length || 1)) * 100}%` }} />
                </div>
              </div>

              <div className={sidebarStyles.questionContainer}>
                <div className={sidebarStyles.questionHeader}>
                  <div className={sidebarStyles.questionIcon}><Target size={20} /></div>
                  <h2 className={sidebarStyles.questionText}>{currentQ.question}</h2>
                </div>

                <div className={sidebarStyles.optionsContainer}>
                  {currentQ.options.map((option, index) => {
                    const isSelected = userAnswers[currentQuestion] === index;
                    const isCorrect = index === currentQ.correctAnswer;
                    const showFeedback = userAnswers[currentQuestion] !== undefined;

                    return (
                      <button
                        key={index}
                        onClick={() => handleAnswerSelect(index)}
                        disabled={userAnswers[currentQuestion] !== undefined}
                        className={`${sidebarStyles.optionButton} ${
                          isSelected ? (isCorrect ? sidebarStyles.optionCorrect : sidebarStyles.optionIncorrect) : showFeedback && isCorrect ? sidebarStyles.optionCorrect : sidebarStyles.optionNormal
                        }`}
                      >
                        <div className={sidebarStyles.optionContent}>
                          {showFeedback ? (
                            isSelected ? (
                              isCorrect ? <CheckCircle size={20} className={sidebarStyles.optionIconCorrect} /> : <XCircle size={20} className={sidebarStyles.optionIconIncorrect} />
                            ) : isCorrect ? (
                              <CheckCircle size={20} className={sidebarStyles.optionIconCorrect} />
                            ) : (
                              <div className={sidebarStyles.optionIconEmpty} />
                            )
                          ) : (
                            <div className={sidebarStyles.optionIconEmpty} />
                          )}
                          <span className={sidebarStyles.optionText}>{option}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className={sidebarStyles.loadingContainer}>
              <div className={sidebarStyles.loadingContent}>
                <div className={sidebarStyles.loadingSpinner} />
                <h3 className={sidebarStyles.loadingTitle}>Preparing Your Quiz</h3>
                <p className={sidebarStyles.loadingDescription}>Loading questions.</p>
              </div>
            </div>
          )}
        </main>
      </div>

      <style>{sidebarStyles.customStyles}</style>
    </div>
  );
};

export default Sidebar;

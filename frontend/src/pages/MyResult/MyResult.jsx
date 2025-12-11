import React, { useEffect, useState } from "react";
import axios from "axios";
import MyResultPage from "../../components/MyResultPage/MyResultPage";
import Navbar from "../../components/Navbar/Navbar";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const MyResult = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const storedUser =
        localStorage.getItem("currentUser") ||
        localStorage.getItem("user") ||
        localStorage.getItem("loggedInUser");

      if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user && (user.isAdmin === true || user.role === "admin")) {
          setIsAdmin(true);
        }
      }
    } catch (e) {
      console.error("Error reading user from localStorage:", e);
    }
  }, []);

  const getAuthHeader = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("authToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchAllResults = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(`${API_BASE}/api/results`, {
        params: { all: true },
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
      });

      if (res.data && res.data.success) {
        setResults(res.data.results || []);
      } else {
        setError("Failed to load results");
      }
    } catch (err) {
      console.error("Error loading all results:", err?.response?.data || err);
      setError("Error loading results");
    } finally {
      setLoading(false);
    }
  };

  const fetchResultById = async (id) => {
    if (!id) return;
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(`${API_BASE}/api/results/${id}`, {
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
      });

      if (res.data && res.data.success) {
        setSelectedResult(res.data.result);
      } else {
        setError("Failed to load result details");
      }
    } catch (err) {
      console.error("Error loading result details:", err?.response?.data || err);
      setError("Error loading result details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchAllResults();
    }
  }, [isAdmin]);

  const handleViewResult = (id) => {
    fetchResultById(id);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  if (!isAdmin) {
    return (
      <div>
        <Navbar />
        <MyResultPage />
      </div>
    );
  }

  const PrintStyles = () => (
    <style>
      {`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            inset: 0;
            padding: 16px;
            background: white;
          }
        }
      `}
    </style>
  );

  return (
    <div>
      <Navbar />
      <div className="min-h-screen bg-slate-50 px-4 py-8 md:px-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 mb-4">
            All Users Results (Admin)
          </h1>
          <p className="text-slate-600 mb-6 text-sm md:text-base">
            As an admin you can view quiz results of all users. Click on any
            row to see the full question paper and download a printable / PDF
            version.
          </p>

          {error && (
            <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2">
              {error}
            </div>
          )}

          <div className="bg-white shadow-sm rounded-xl border border-slate-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <span className="text-sm text-slate-600">
                Total results:{" "}
                <span className="font-semibold">{results.length}</span>
              </span>
              <button
                onClick={fetchAllResults}
                className="text-xs md:text-sm px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="p-6 flex items-center justify-center text-slate-500 text-sm">
                Loading...
              </div>
            ) : results.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-sm">
                No results found yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-2 text-left font-medium text-slate-600">
                        User
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-slate-600">
                        Email
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-slate-600">
                        Title
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-slate-600">
                        Tech
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-slate-600">
                        Level
                      </th>
                      <th className="px-4 py-2 text-center font-medium text-slate-600">
                        Score
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-slate-600">
                        Date
                      </th>
                      <th className="px-4 py-2 text-center font-medium text-slate-600">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => (
                      <tr
                        key={r._id}
                        className="border-t border-slate-100 hover:bg-slate-50/60 transition"
                      >
                        <td className="px-4 py-2">
                          {r.user?.name || "Unknown"}
                        </td>
                        <td className="px-4 py-2 text-slate-500">
                          {r.user?.email || "-"}
                        </td>
                        <td className="px-4 py-2">{r.title}</td>
                        <td className="px-4 py-2 uppercase text-xs font-semibold text-slate-600">
                          {r.technology}
                        </td>
                        <td className="px-4 py-2 capitalize text-xs text-slate-500">
                          {r.level}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <span className="inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700">
                            {r.correct}/{r.totalQuestions}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-slate-500">
                         {r.createdAt
                            ? new Date(r.createdAt).toLocaleString()
                            : "-"}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <button
                            onClick={() => handleViewResult(r._id)}
                            className="text-xs px-3 py-1.5 rounded-full bg-indigo-500 text-white hover:bg-indigo-600 transition"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {selectedResult && (
            <>
              <PrintStyles />
              <div className="mt-8 bg-white shadow-sm rounded-2xl border border-slate-100 p-6 print-area print:border-none print:shadow-none">
                <div className="flex items-center justify-between mb-4 print:mb-2">
                  <h2 className="text-xl font-semibold text-slate-900">
                    Result Details
                  </h2>
                  <button
                    onClick={handleDownloadPdf}
                    className="text-xs md:text-sm px-3 py-1.5 rounded-full bg-pink-500 text-white hover:bg-pink-600 transition print:hidden"
                  >
                    Download as PDF
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">User</p>
                    <p className="font-medium">
                      {selectedResult.user?.name || "Unknown"}
                    </p>
                    <p className="text-slate-500 mt-2">Email</p>
                    <p className="font-medium">
                      {selectedResult.user?.email || "-"}
                    </p>
                    <p className="text-slate-500 mt-2">Title</p>
                    <p className="font-medium">{selectedResult.title}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Technology</p>
                    <p className="font-medium uppercase">
                      {selectedResult.technology}
                    </p>
                    <p className="text-slate-500 mt-2">Level</p>
                    <p className="font-medium capitalize">
                      {selectedResult.level}
                    </p>
                    <p className="text-slate-500 mt-2">Date</p>
                    <p className="font-medium">
                      {selectedResult.createdAt
                        ? new Date(selectedResult.createdAt).toLocaleString()
                        : "-"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4 grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Total Questions</p>
                    <p className="font-semibold">
                      {selectedResult.totalQuestions}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Correct</p>
                    <p className="font-semibold text-emerald-600">
                      {selectedResult.correct}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Wrong</p>
                    <p className="font-semibold text-rose-600">
                      {selectedResult.wrong}
                    </p>
                  </div>
                </div>

                
                <div className="mt-8 border-t border-slate-100 pt-4">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">
                    Question Paper
                  </h3>

                  {Array.isArray(selectedResult.answers) &&
                  selectedResult.answers.length > 0 ? (
                    <div className="space-y-4 text-sm">
                      {selectedResult.answers.map((a, idx) => {
                        const options = Array.isArray(a.options)
                          ? a.options
                          : [];
                        const correctIndex =
                          typeof a.correctAnswer === "number"
                            ? a.correctAnswer
                            : -1;
                        const selectedIndex =
                          typeof a.selectedAnswer === "number"
                            ? a.selectedAnswer
                            : -1;

                        const isAttempted = selectedIndex >= 0;
                        const isCorrect =
                          isAttempted && selectedIndex === correctIndex;

                        return (
                          <div
                            key={idx}
                            className="border border-slate-200 rounded-xl p-3 md:p-4"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <p className="font-medium text-slate-900">
                                Q{idx + 1}. {a.question}
                              </p>
                              <span
                                className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                                  !isAttempted
                                    ? "bg-slate-100 text-slate-500"
                                    : isCorrect
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                    : "bg-rose-50 text-rose-700 border border-rose-100"
                                }`}
                              >
                                {!isAttempted
                                  ? "Not Attempted"
                                  : isCorrect
                                  ? "Correct"
                                  : "Wrong"}
                              </span>
                            </div>

                            <div className="mt-2 space-y-1">
                              {options.map((opt, optIndex) => {
                                const isOptCorrect =
                                  optIndex === correctIndex;
                                const isOptSelected =
                                  optIndex === selectedIndex;

                               
                                const icon =
                                  isOptCorrect && isOptSelected
                                    ? "✔"
                                    : isOptCorrect
                                    ? "✔"
                                    : isOptSelected
                                    ? "✖"
                                    : "";

                                return (
                                  <div
                                    key={optIndex}
                                    className="flex items-center gap-2 px-2 py-1.5 border rounded-md text-xs md:text-sm"
                                    style={{
                                      borderColor: isOptCorrect
                                        ? "#16a34a" 
                                        : isOptSelected
                                        ? "#dc2626" 
                                        : "#e5e7eb", 
                                      backgroundColor: isOptCorrect
                                        ? "#ecfdf5" 
                                        : isOptSelected
                                        ? "#fef2f2"
                                        : "#f8fafc", 
                                    }}
                                  >
                                    <span className="font-bold text-lg w-5 text-center">
                                      {icon}
                                    </span>
                                    <span>
                                      {String.fromCharCode(65 + optIndex)}.{" "}
                                      {opt}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      No detailed question data stored for this attempt.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyResult;

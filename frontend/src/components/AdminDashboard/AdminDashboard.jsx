import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { PlusCircle, Trash2, Loader2 } from "lucide-react";

const API_BASE = "http://localhost:5000";

function getAuthHeader() {
  const token =
    localStorage.getItem("token") || localStorage.getItem("authToken") || null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const technologies = [
  "html",
  "css",
  "js",
  "react",
  "node",
  "mongodb",
  "java",
  "python",
];

const levels = ["basic", "intermediate", "advanced"];

export default function AdminDashboard() {
  const [form, setForm] = useState({
    technology: "html",
    level: "basic",
    question: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
  });

  const [listTech, setListTech] = useState("all");
  const [listLevel, setListLevel] = useState("all");
  const [questions, setQuestions] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const handleOptionChange = (idx, value) => {
    setForm((prev) => {
      const opts = [...prev.options];
      opts[idx] = value;
      return { ...prev, options: opts };
    });
  };

  const fetchQuestions = useCallback(async () => {
    setLoadingList(true);
    try {
      const params = {};
      if (listTech && listTech !== "all") params.technology = listTech;
      if (listLevel && listLevel !== "all") params.level = listLevel;

      const res = await axios.get(`${API_BASE}/api/questions/admin`, {
        params,
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        timeout: 10000,
      });

      if (res.status === 200 && res.data && res.data.success) {
        setQuestions(Array.isArray(res.data.questions) ? res.data.questions : []);
      } else {
        setQuestions([]);
        toast.warn("Unexpected response while loading questions.");
      }
    } catch (err) {
      console.error("Failed to load questions:", err?.response?.data || err);
      setQuestions([]);
      toast.error("Could not load questions. Check server.");
    } finally {
      setLoadingList(false);
    }
  }, [listTech, listLevel]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.question.trim()) {
      toast.error("Question text is required.");
      return;
    }
    const filledOptions = form.options.map((o) => o.trim());
    if (filledOptions.filter((o) => o).length < 2) {
      toast.error("At least 2 options are required.");
      return;
    }
    if (
      form.correctAnswer < 0 ||
      form.correctAnswer >= filledOptions.length ||
      !filledOptions[form.correctAnswer]
    ) {
      toast.error("Please select a valid correct answer.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        technology: form.technology,
        level: form.level,
        question: form.question.trim(),
        options: filledOptions,
        correctAnswer: form.correctAnswer,
      };

      const res = await axios.post(`${API_BASE}/api/questions`, payload, {
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        timeout: 10000,
      });

      if (res.status === 201 && res.data && res.data.success) {
        toast.success("Question added.");
        setForm({
          technology: form.technology,
          level: form.level,
          question: "",
          options: ["", "", "", ""],
          correctAnswer: 0,
        });
        fetchQuestions();
      } else {
        toast.warn("Server did not confirm creation.");
      }
    } catch (err) {
      console.error("Create question error:", err?.response?.data || err);
      toast.error(
        err?.response?.data?.message || "Failed to create question."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) return;
    if (!window.confirm("Delete this question?")) return;

    setDeletingId(id);
    try {
      const res = await axios.delete(`${API_BASE}/api/questions/${id}`, {
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        timeout: 10000,
      });

      if (res.status === 200 && res.data && res.data.success) {
        toast.success("Question deleted.");
        setQuestions((prev) => prev.filter((q) => q._id !== id));
      } else {
        toast.warn("Server did not confirm deletion.");
      }
    } catch (err) {
      console.error("Delete question error:", err?.response?.data || err);
      toast.error(
        err?.response?.data?.message || "Failed to delete question."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {}
      <ToastContainer position="top-right" autoClose={2000} />

      <h1 className="text-2xl font-bold text-slate-800 mb-6">
        Admin Dashboard – Manage Questions
      </h1>

      {}
      <div className="bg-white rounded-2xl shadow-md p-5 mb-8 border border-slate-100">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-indigo-600" />
          Add New Question
        </h2>

        <form
          onSubmit={handleCreate}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Technology
              </label>
              <select
                value={form.technology}
                onChange={(e) =>
                  setForm((p) => ({ ...p, technology: e.target.value }))
                }
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {technologies.map((t) => (
                  <option key={t} value={t}>
                    {t.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Level
              </label>
              <select
                value={form.level}
                onChange={(e) =>
                  setForm((p) => ({ ...p, level: e.target.value }))
                }
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {levels.map((l) => (
                  <option key={l} value={l}>
                    {l.charAt(0).toUpperCase() + l.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Question
            </label>
            <textarea
              value={form.question}
              onChange={(e) =>
                setForm((p) => ({ ...p, question: e.target.value }))
              }
              rows={3}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter the question text here"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {form.options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correct"
                  checked={form.correctAnswer === idx}
                  onChange={() =>
                    setForm((p) => ({ ...p, correctAnswer: idx }))
                  }
                  className="h-4 w-4 text-indigo-600"
                />
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                  className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={`Option ${idx + 1}`}
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            <span>{saving ? "Saving..." : "Save Question"}</span>
          </button>
        </form>
      </div>

      {}
      <div className="bg-white rounded-2xl shadow-md p-5 border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Existing Questions
          </h2>

          <div className="flex flex-wrap gap-2">
            <select
              value={listTech}
              onChange={(e) => setListTech(e.target.value)}
              className="border rounded-lg px-3 py-1 text-sm"
            >
              <option value="all">All Technologies</option>
              {technologies.map((t) => (
                <option key={t} value={t}>
                  {t.toUpperCase()}
                </option>
              ))}
            </select>

            <select
              value={listLevel}
              onChange={(e) => setListLevel(e.target.value)}
              className="border rounded-lg px-3 py-1 text-sm"
            >
              <option value="all">All Levels</option>
              {levels.map((l) => (
                <option key={l} value={l}>
                  {l.charAt(0).toUpperCase() + l.slice(1)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={fetchQuestions}
              className="border rounded-lg px-3 py-1 text-sm bg-slate-50 hover:bg-slate-100"
            >
              Refresh
            </button>
          </div>
        </div>

        {loadingList ? (
          <div className="flex items-center justify-center py-8 text-slate-500 gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading questions...</span>
          </div>
        ) : questions.length === 0 ? (
          <div className="py-6 text-center text-slate-500 text-sm">
            No questions found for selected filter.
          </div>
        ) : (
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {questions.map((q) => (
              <div
                key={q._id}
                className="border rounded-xl px-3 py-2 text-sm flex flex-col gap-1 bg-slate-50/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {q.technology?.toUpperCase()} •{" "}
                    {q.level?.charAt(0).toUpperCase() + q.level?.slice(1)}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(q._id)}
                    disabled={deletingId === q._id}
                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
                  >
                    {deletingId === q._id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Trash2 className="w-3 h-3" />
                    )}
                    <span>Delete</span>
                  </button>
                </div>
                <div className="font-medium text-slate-800">
                  {q.question}
                </div>
                <ul className="list-decimal list-inside text-slate-700 text-xs mt-1 space-y-0.5">
                  {q.options?.map((opt, i) => (
                    <li
                      key={i}
                      className={
                        i === q.correctAnswer
                          ? "font-semibold text-emerald-700"
                          : ""
                      }
                    >
                      {opt}
                      {i === q.correctAnswer && " (correct)"}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

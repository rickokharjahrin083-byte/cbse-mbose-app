"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AdminDashboard() {
  const [tab, setTab] = useState<"review" | "pyq" | "reports">("review");
  const [chapters, setChapters] = useState<any[]>([]);
  const [allChapters, setAllChapters] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  // PYQ Form State
  const [pyqChapterId, setPyqChapterId] = useState("");
  const [pyqText, setPyqText] = useState("");
  const [pyqMarks, setPyqMarks] = useState(2);
  const [pyqType, setPyqType] = useState("Short");
  const [pyqYear, setPyqYear] = useState("2025 Board");
  const [pyqAnswer, setPyqAnswer] = useState("");
  const [pyqPoint, setPyqPoint] = useState("");
  const [pyqPremium, setPyqPremium] = useState(false);

  async function loadData() {
    const { data: ch } = await supabase
      .from("chapters")
      .select("*")
      .eq("review_status", "pending_review");
    setChapters(ch || []);

    const { data: allCh } = await supabase
      .from("chapters")
      .select("id, chapter_number, title")
      .order("chapter_number");
    setAllChapters(allCh || []);
    if (allCh?.length && !pyqChapterId) setPyqChapterId(allCh[0].id);

    const { data: qs } = await supabase
      .from("questions")
      .select("*, chapters(title, chapter_number)")
      .eq("review_status", "pending_review");
    setQuestions(qs || []);

    const { data: rp } = await supabase
      .from("question_reports")
      .select("*, questions(question_text)")
      .eq("status", "open");
    setReports(rp || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddPyq(e: React.FormEvent) {
    e.preventDefault();
    if (!pyqChapterId || !pyqText || !pyqAnswer) return;
    await supabase.from("questions").insert({
      chapter_id: pyqChapterId,
      question_text: pyqText,
      marks: pyqMarks,
      question_type: pyqType,
      difficulty: "Medium",
      importance_tag: "Very Important",
      is_pyq: true,
      pyq_year: pyqYear,
      model_answer: pyqAnswer,
      marking_points: [{ point: pyqPoint || pyqAnswer, marks: pyqMarks }],
      is_premium: pyqPremium,
      review_status: "approved",
    });
    setPyqText("");
    setPyqAnswer("");
    setPyqPoint("");
    alert("Verified PYQ Published!");
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 pb-20 text-slate-900">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
          <h1 className="font-bold text-lg">Admin CMS & Review Queue</h1>
          <a href="/" className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold">
            Student View →
          </a>
        </div>

        {/* Admin Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setTab("review")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold ${
              tab === "review" ? "bg-indigo-600 text-white" : "bg-white border"
            }`}
          >
            Review Queue ({chapters.length + questions.length})
          </button>
          <button
            onClick={() => setTab("pyq")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold ${
              tab === "pyq" ? "bg-indigo-600 text-white" : "bg-white border"
            }`}
          >
            + Upload Verified PYQ
          </button>
          <button
            onClick={() => setTab("reports")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold ${
              tab === "reports" ? "bg-indigo-600 text-white" : "bg-white border"
            }`}
          >
            Error Reports ({reports.length})
          </button>
        </div>

        {/* TAB 1: REVIEW AI DRAFTS */}
        {tab === "review" && (
          <div className="space-y-4">
            {chapters.map((c) => (
              <div key={c.id} className="bg-white p-4 rounded-xl border shadow-sm space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-indigo-900">
                    Chapter {c.chapter_number}: {c.title}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        await supabase.from("chapters").update({ review_status: "approved" }).eq("id", c.id);
                        loadData();
                      }}
                      className="bg-emerald-600 text-white px-3 py-1 rounded text-xs font-bold"
                    >
                      Approve Chapter
                    </button>
                    <button
                      onClick={async () => {
                        await supabase.from("chapters").update({ review_status: "rejected" }).eq("id", c.id);
                        loadData();
                      }}
                      className="bg-rose-600 text-white px-3 py-1 rounded text-xs font-bold"
                    >
                      Reject
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-600 line-clamp-3">{c.summary_markdown}</p>
              </div>
            ))}

            {questions.map((q) => (
              <div key={q.id} className="bg-white p-4 rounded-xl border shadow-sm space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
                    Ch {q.chapters?.chapter_number} • {q.marks}M • {q.question_type}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        await supabase
                          .from("questions")
                          .update({ review_status: "approved", is_premium: !q.is_premium })
                          .eq("id", q.id);
                        loadData();
                      }}
                      className="bg-amber-500 text-white px-2 py-1 rounded text-xs font-bold"
                    >
                      {q.is_premium ? "Premium 🔒" : "Free"}
                    </button>
                    <button
                      onClick={async () => {
                        await supabase.from("questions").update({ review_status: "approved" }).eq("id", q.id);
                        loadData();
                      }}
                      className="bg-emerald-600 text-white px-3 py-1 rounded text-xs font-bold"
                    >
                      Approve
                    </button>
                    <button
                      onClick={async () => {
                        await supabase.from("questions").update({ review_status: "rejected" }).eq("id", q.id);
                        loadData();
                      }}
                      className="bg-rose-600 text-white px-3 py-1 rounded text-xs font-bold"
                    >
                      Reject
                    </button>
                  </div>
                </div>
                <p className="font-semibold text-sm">{q.question_text}</p>
                <p className="text-xs bg-slate-50 p-2 rounded text-slate-700">{q.model_answer}</p>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: ADD VERIFIED PYQ */}
        {tab === "pyq" && (
          <form onSubmit={handleAddPyq} className="bg-white p-4 rounded-xl border shadow-sm space-y-3">
            <h2 className="font-bold text-sm">Add Verified Previous Year Question (PYQ)</h2>
            <select
              className="w-full p-2 border rounded text-sm"
              value={pyqChapterId}
              onChange={(e) => setPyqChapterId(e.target.value)}
            >
              {allChapters.map((c) => (
                <option key={c.id} value={c.id}>
                  Ch {c.chapter_number}: {c.title}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <select
                className="p-2 border rounded text-sm"
                value={pyqMarks}
                onChange={(e) => setPyqMarks(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6].map((m) => (
                  <option key={m} value={m}>{m} Marks</option>
                ))}
              </select>
              <select
                className="p-2 border rounded text-sm"
                value={pyqType}
                onChange={(e) => setPyqType(e.target.value)}
              >
                {["MCQ", "Short", "Long", "Competency", "Case-Based", "Numerical"].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input
                className="p-2 border rounded text-sm"
                placeholder="Year (e.g. 2024)"
                value={pyqYear}
                onChange={(e) => setPyqYear(e.target.value)}
              />
            </div>
            <textarea
              rows={2}
              className="w-full p-2 border rounded text-sm"
              placeholder="Exact PYQ Question Text..."
              value={pyqText}
              onChange={(e) => setPyqText(e.target.value)}
            />
            <textarea
              rows={3}
              className="w-full p-2 border rounded text-sm"
              placeholder="Official Marking Scheme Model Answer..."
              value={pyqAnswer}
              onChange={(e) => setPyqAnswer(e.target.value)}
            />
            <input

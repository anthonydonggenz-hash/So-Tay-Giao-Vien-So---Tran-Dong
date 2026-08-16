import React, { useState } from "react";
import {
  Lightbulb,
  Sparkles,
  BookOpen,
  Plus,
  ShieldCheck,
  Inbox,
  Award,
  Layers,
  Search,
  CheckCircle2,
  Trash2,
  Copy,
} from "lucide-react";
import { FullAppDatabase, TeachingIdea, PedagogicalScenario, TeacherEvidence } from "../../types";
import { AIService } from "../../services/aiService";
import confetti from "canvas-confetti";

interface ProfessionalSecondBrainProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

export const ProfessionalSecondBrain: React.FC<ProfessionalSecondBrainProps> = ({
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<"ideas" | "scenarios" | "reflections" | "evidences" | "inbox">("ideas");
  const [searchKeyword, setSearchKeyword] = useState("");

  // AI Summary Reflection state
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [reflectionSummaryResult, setReflectionSummaryResult] = useState<string>("");

  // Fast Add Idea Modal
  const [showAddIdeaModal, setShowAddIdeaModal] = useState(false);
  const [newIdeaTitle, setNewIdeaTitle] = useState("");
  const [newIdeaDesc, setNewIdeaDesc] = useState("");
  const [newIdeaMethod, setNewIdeaMethod] = useState("");

  // AI Summarize Reflections
  const handleSummarizeReflections = async () => {
    setIsSummarizing(true);
    try {
      const allReflections = db.lessonSessions
        .filter((s) => s.reflection)
        .map((s) => `[Tiết ${s.lessonTitle}]: Điểm tốt: ${s.reflection?.whatWorked}. Cần sửa: ${s.reflection?.whatToImprove}`)
        .join("\n");

      const result = await AIService.summarizeReflection({
        reflectionsText: allReflections || "Chưa có đủ nhật ký phản tư.",
        periodName: "Tháng vừa qua",
      });

      setReflectionSummaryResult(result);
      try {
        confetti({ particleCount: 40, spread: 60 });
      } catch {}
      onShowToast("Đã tổng hợp bức tranh phản tư sư phạm!");
    } catch {
      onShowToast("Lỗi khi kết nối AI tổng hợp phản tư.");
    } finally {
      setIsSummarizing(false);
    }
  };

  // Add Idea Submit
  const handleAddIdeaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdeaTitle.trim()) return;

    const newIdea: TeachingIdea = {
      id: `idea-${Date.now()}`,
      title: newIdeaTitle.trim(),
      subject: db.teacher.subject || "Toán học",
      grade: "8",
      topic: "Ý tưởng đổi mới",
      description: newIdeaDesc.trim(),
      implementationMethod: newIdeaMethod.trim() || "Thử nghiệm trong tiết tới",
      materialsNeeded: "SGK, Giấy A4",
      status: "not_tried",
      tags: ["#YTuong"],
      isFavorite: true,
      createdAt: new Date().toISOString(),
    };

    onUpdateDb((prev) => ({
      ...prev,
      teachingIdeas: [newIdea, ...(prev.teachingIdeas || [])],
    }));

    onShowToast("Đã lưu ý tưởng vào Bộ não thứ hai!");
    setShowAddIdeaModal(false);
    setNewIdeaTitle("");
    setNewIdeaDesc("");
    setNewIdeaMethod("");
  };

  return (
    <div id="professional-second-brain-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-white shadow-xs">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Sổ tay nghề nghiệp & Bộ não thứ hai
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ý tưởng bài dạy • Tình huống sư phạm • Nhật ký phản tư • Kho minh chứng thi đua
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddIdeaModal(true)}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm ý tưởng mới</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 text-xs font-bold overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab("ideas")}
          className={`py-2 px-4 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === "ideas"
              ? "bg-amber-500 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          <span>Ý tưởng bài dạy ({db.teachingIdeas.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("scenarios")}
          className={`py-2 px-4 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === "scenarios"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Tình huống sư phạm ({(db.professionalCases || []).length})</span>
        </button>

        <button
          onClick={() => setActiveTab("reflections")}
          className={`py-2 px-4 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === "reflections"
              ? "bg-purple-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Nhật ký phản tư tiết dạy ({db.lessonSessions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("evidences")}
          className={`py-2 px-4 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === "evidences"
              ? "bg-emerald-600 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Kho minh chứng thi đua ({db.evidences.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("inbox")}
          className={`py-2 px-4 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === "inbox"
              ? "bg-slate-800 text-white shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>Hộp thu Inbox ({db.inbox?.length || 0})</span>
        </button>
      </div>

      {/* Tab 1: Teaching Ideas Grid */}
      {activeTab === "ideas" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {db.teachingIdeas.map((idea) => (
            <div
              key={idea.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-3 group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold text-[10px]">
                    {idea.subject} • Khối {idea.grade}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {idea.status === "successful" ? "★ Thành công" : "Chưa thử nghiệm"}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm group-hover:text-amber-600">
                  {idea.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {idea.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                <strong>Cách triển khai:</strong> {idea.implementationMethod}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Pedagogical Scenarios */}
      {activeTab === "scenarios" && (
        <div className="space-y-4">
          {db.pedagogicalScenarios.map((sc) => (
            <div
              key={sc.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  {sc.title}
                </h3>
                <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-bold text-xs">
                  {sc.category === "conflict" ? "Xung đột học đường" : "Tâm lý học sinh"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-600 dark:text-slate-300">
                <strong>Tình huống:</strong> {sc.situationDescription}
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200">
                <strong>Cách xử lý thành công:</strong> {sc.solutionApplied}
              </div>
              <div className="text-[11px] text-slate-500 italic">
                <strong>Bài học sư phạm rút ra:</strong> {sc.lessonLearned}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Reflections */}
      {activeTab === "reflections" && (
        <div className="space-y-4">
          {/* AI Summary Banner */}
          <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-purple-900 dark:text-purple-200 text-xs uppercase tracking-wider">
                Tổng hợp phản tư sư phạm định kỳ bằng AI
              </h4>
              <p className="text-xs text-purple-700 dark:text-purple-300">
                Rút ra 3 điểm mạnh, 3 điểm cần sửa và 3 định hướng hành động từ các tiết dạy.
              </p>
            </div>
            <button
              onClick={handleSummarizeReflections}
              disabled={isSummarizing}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSummarizing ? "AI đang tổng hợp..." : "AI TỔNG HỢP PHẢN TƯ"}</span>
            </button>
          </div>

          {reflectionSummaryResult && (
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 shadow-md space-y-2">
              <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                Kết quả tổng hợp phản tư:
              </div>
              <div className="whitespace-pre-wrap text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-mono">
                {reflectionSummaryResult}
              </div>
            </div>
          )}

          {/* Session Reflection List */}
          <div className="space-y-3">
            {db.lessonSessions.map((session) => (
              <div
                key={session.id}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2 shadow-xs"
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-900 dark:text-slate-100 text-sm">
                    {session.className} • {session.lessonTitle}
                  </span>
                  <span className="text-slate-400 font-mono text-[11px]">{session.date}</span>
                </div>
                {session.reflection && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 dark:text-slate-300">
                    <div className="p-2.5 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20">
                      <strong className="text-emerald-700 dark:text-emerald-300 block mb-0.5">
                        Điểm làm tốt:
                      </strong>
                      {session.reflection.whatWorked}
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50/50 dark:bg-amber-950/20">
                      <strong className="text-amber-700 dark:text-amber-300 block mb-0.5">
                        Cần điều chỉnh:
                      </strong>
                      {session.reflection.whatToImprove}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Evidences */}
      {activeTab === "evidences" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {db.evidences.map((ev) => (
            <div
              key={ev.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[10px]">
                  Tiêu chuẩn: {ev.standardCode}
                </span>
                <span className="text-[10px] text-slate-400">{ev.academicYear}</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                {ev.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">{ev.description}</p>
              <div className="text-[11px] text-slate-500 pt-1">
                <strong>Minh chứng:</strong> {ev.evidenceDocumentName}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 5: Inbox */}
      {activeTab === "inbox" && (
        <div className="space-y-3">
          {(!db.inbox || db.inbox.length === 0) ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Hộp thu Inbox đang trống. Nhấn "+" trên thanh công cụ để ghi nhanh.
            </div>
          ) : (
            db.inbox.map((ib) => (
              <div
                key={ib.id}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shadow-xs"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">{ib.title}</div>
                  <div className="text-slate-500 mt-0.5">{ib.content}</div>
                </div>
                <span className="text-[10px] text-slate-400">{ib.createdAt.slice(0, 10)}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add Idea Modal */}
      {showAddIdeaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Thêm ý tưởng bài dạy vào Bộ não thứ hai
              </h3>
              <button
                onClick={() => setShowAddIdeaModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddIdeaSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tên ý tưởng
                </label>
                <input
                  type="text"
                  value={newIdeaTitle}
                  onChange={(e) => setNewIdeaTitle(e.target.value)}
                  placeholder="VD: Trò chơi ghép mảnh chứng minh tam giác bằng nhau..."
                  required
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mô tả chi tiết ý tưởng
                </label>
                <textarea
                  rows={3}
                  value={newIdeaDesc}
                  onChange={(e) => setNewIdeaDesc(e.target.value)}
                  placeholder="Mô tả cách thức và mục tiêu đạt được..."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Cách triển khai trong tiết học
                </label>
                <input
                  type="text"
                  value={newIdeaMethod}
                  onChange={(e) => setNewIdeaMethod(e.target.value)}
                  placeholder="VD: Hoạt động nhóm 4 người trong 5 phút đầu tiết..."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddIdeaModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold"
                >
                  Lưu ý tưởng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

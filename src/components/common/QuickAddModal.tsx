import React, { useState } from "react";
import {
  X,
  FileText,
  CheckSquare,
  Lightbulb,
  UserPlus,
  Sparkles,
  Award,
  BookOpen,
  Inbox,
  ShieldAlert,
  MessageSquare,
} from "lucide-react";
import { FullAppDatabase } from "../../types";
import confetti from "canvas-confetti";

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

type QuickType = "note" | "task" | "idea" | "conduct" | "inbox" | "prompt";

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const [activeType, setActiveType] = useState<QuickType>("note");

  // Form states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedClassId, setSelectedClassId] = useState(db.classes[0]?.id || "");
  const [selectedStudentId, setSelectedStudentId] = useState(
    db.students.filter((s) => s.classId === db.classes[0]?.id)[0]?.id || ""
  );
  const [conductType, setConductType] = useState<"reward" | "penalty">("reward");
  const [conductPoints, setConductPoints] = useState<number>(1);
  const [conductCategory, setConductCategory] = useState("Hăng hái phát biểu & Hợp tác");
  const [taskPriority, setTaskPriority] = useState<"high" | "medium" | "low">("medium");
  const [taskDueDate, setTaskDueDate] = useState(new Date().toISOString().slice(0, 10));

  if (!isOpen) return null;

  const currentClassStudents = db.students.filter((s) => s.classId === selectedClassId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && activeType !== "conduct") {
      onShowToast("Vui lòng nhập tiêu đề hoặc nội dung.");
      return;
    }

    if (activeType === "note") {
      const newNote = {
        id: `note-${Date.now()}`,
        title: title.trim(),
        content: content.trim(),
        category: "pedagogy" as const,
        isPinned: false,
        isFavorite: false,
        tags: ["#GhiNhanh"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      onUpdateDb((prev) => ({
        ...prev,
        professionalNotes: [newNote, ...(prev.professionalNotes || [])],
      }));
      onShowToast("Đã lưu ghi chú nhanh!");
    } else if (activeType === "task") {
      const newTask = {
        id: `task-${Date.now()}`,
        title: title.trim(),
        description: content.trim(),
        category: "teaching" as const,
        dueDate: taskDueDate,
        priority: taskPriority,
        isCompleted: false,
        relatedClassId: selectedClassId,
        tags: ["#ViecCanLam"],
      };
      onUpdateDb((prev) => ({
        ...prev,
        tasks: [newTask, ...(prev.tasks || [])],
      }));
      onShowToast("Đã thêm công việc mới!");
    } else if (activeType === "idea") {
      const newIdea = {
        id: `idea-${Date.now()}`,
        title: title.trim(),
        subject: db.teacher.subject || "Toán",
        grade: "8",
        topic: "Ý tưởng giảng dạy",
        description: content.trim(),
        implementationMethod: "Thử nghiệm trong các tiết dạy tới",
        materialsNeeded: "",
        status: "not_tried" as const,
        tags: ["#YTuongMoi"],
        isFavorite: false,
        createdAt: new Date().toISOString(),
      };
      onUpdateDb((prev) => ({
        ...prev,
        teachingIdeas: [newIdea, ...(prev.teachingIdeas || [])],
      }));
      onShowToast("Đã lưu ý tưởng bài dạy vào Bộ não thứ hai!");
    } else if (activeType === "conduct") {
      const std = db.students.find((s) => s.id === selectedStudentId);
      const cls = db.classes.find((c) => c.id === selectedClassId);
      if (!std) {
        onShowToast("Vui lòng chọn học sinh.");
        return;
      }
      const newConduct = {
        id: `cnd-${Date.now()}`,
        studentId: std.id,
        studentName: std.name,
        classId: selectedClassId,
        className: cls?.name || "",
        date: new Date().toISOString().slice(0, 10),
        type: conductType,
        points: conductType === "reward" ? Math.abs(conductPoints) : -Math.abs(conductPoints),
        category: conductCategory,
        description: content.trim() || (conductType === "reward" ? "Ghi nhận đóng góp tích cực trong tiết học" : "Chưa hoàn thành nhiệm vụ"),
        author: db.teacher.name,
      };

      onUpdateDb((prev) => ({
        ...prev,
        conductEvents: [newConduct, ...(prev.conductEvents || [])],
        students: prev.students.map((s) =>
          s.id === std.id ? { ...s, lastObservedDate: new Date().toISOString().slice(0, 10), unobservedSessionsCount: 0 } : s
        ),
      }));

      if (conductType === "reward") {
        try {
          confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        } catch {}
      }
      onShowToast(`Đã ghi nhận điểm ý thức cho ${std.name} (${conductType === "reward" ? "+" : "-"}${conductPoints} điểm)`);
    } else if (activeType === "inbox") {
      const newInbox = {
        id: `inbox-${Date.now()}`,
        title: title.trim(),
        content: content.trim(),
        type: "note" as const,
        isProcessed: false,
        createdAt: new Date().toISOString(),
      };
      onUpdateDb((prev) => ({
        ...prev,
        inbox: [newInbox, ...(prev.inbox || [])],
      }));
      onShowToast("Đã lưu vào Hộp thu Inbox để phân loại sau!");
    } else if (activeType === "prompt") {
      const newPrompt = {
        id: `prm-${Date.now()}`,
        title: title.trim(),
        purpose: content.trim() || "Trợ giúp công tác giảng dạy",
        toolTarget: "Gemini" as const,
        promptContent: content.trim(),
        variables: ["[NỘI_DUNG]"],
        rating: 5,
        timesUsed: 1,
        versions: [
          {
            versionNumber: 1,
            content: content.trim(),
            savedAt: new Date().toISOString().slice(0, 10),
            rating: 5,
            notes: "Tạo nhanh từ thanh Quick Add",
          },
        ],
        isTriedAndEffective: true,
        tags: ["#PromptNhanh"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      onUpdateDb((prev) => ({
        ...prev,
        prompts: [newPrompt, ...(prev.prompts || [])],
      }));
      onShowToast("Đã lưu Prompt vào kho cá nhân!");
    }

    // Reset & close
    setTitle("");
    setContent("");
    onClose();
  };

  return (
    <div
      id="quick-add-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="quick-add-modal-panel"
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-xs">
              +
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
                Ghi nhanh trong 5 giây
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nhập một lần - Tự động liên kết đa hệ thống
              </p>
            </div>
          </div>
          <button
            id="btn-close-quick-add"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Type Selector */}
        <div className="grid grid-cols-6 border-b border-slate-100 dark:border-slate-800 text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveType("note")}
            className={`py-3 flex flex-col items-center gap-1 border-b-2 transition ${
              activeType === "note"
                ? "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/30"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Ghi chú</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveType("conduct")}
            className={`py-3 flex flex-col items-center gap-1 border-b-2 transition ${
              activeType === "conduct"
                ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/30"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Ý thức</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveType("task")}
            className={`py-3 flex flex-col items-center gap-1 border-b-2 transition ${
              activeType === "task"
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>Công việc</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveType("idea")}
            className={`py-3 flex flex-col items-center gap-1 border-b-2 transition ${
              activeType === "idea"
                ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>Ý tưởng</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveType("inbox")}
            className={`py-3 flex flex-col items-center gap-1 border-b-2 transition ${
              activeType === "inbox"
                ? "border-purple-600 text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-950/30"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Hộp thu</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveType("prompt")}
            className={`py-3 flex flex-col items-center gap-1 border-b-2 transition ${
              activeType === "prompt"
                ? "border-cyan-600 text-cyan-600 dark:text-cyan-400 bg-cyan-50/50 dark:bg-cyan-950/30"
                : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Prompt AI</span>
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {activeType === "conduct" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Chọn lớp
                  </label>
                  <select
                    value={selectedClassId}
                    onChange={(e) => {
                      setSelectedClassId(e.target.value);
                      const firstStd = db.students.filter((s) => s.classId === e.target.value)[0];
                      if (firstStd) setSelectedStudentId(firstStd.id);
                    }}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
                  >
                    {db.classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cls.totalStudents} HS)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Chọn học sinh
                  </label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
                  >
                    {currentClassStudents.map((std) => (
                      <option key={std.id} value={std.id}>
                        {std.name} (Tổ {std.groupNumber || 1})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => {
                      setConductType("reward");
                      setConductCategory("Hăng hái phát biểu & Hợp tác");
                    }}
                    className={`flex-1 py-2 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      conductType === "reward"
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <span>+ Thưởng điểm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConductType("penalty");
                      setConductCategory("Chưa hoàn thành bài tập");
                    }}
                    className={`flex-1 py-2 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      conductType === "penalty"
                        ? "bg-rose-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <span>- Trừ điểm</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    Số điểm:
                  </span>
                  {[1, 2, 3].map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setConductPoints(pt)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition ${
                        conductPoints === pt
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {pt}đ
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Hành vi / Tiêu chí
                </label>
                <input
                  type="text"
                  value={conductCategory}
                  onChange={(e) => setConductCategory(e.target.value)}
                  placeholder="Ví dụ: Giúp bạn hiểu bài, Vở sạch chữ đẹp, Quên SGK..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Ghi chú chi tiết (Không bắt buộc)
                </label>
                <textarea
                  rows={2}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Mô tả bối cảnh hoặc giao nhiệm vụ khắc phục nếu bị trừ điểm..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {activeType === "task"
                    ? "Tên công việc"
                    : activeType === "idea"
                    ? "Ý tưởng bài dạy"
                    : activeType === "prompt"
                    ? "Tên Prompt AI"
                    : activeType === "inbox"
                    ? "Tiêu đề ghi nhanh"
                    : "Tiêu đề ghi chú"}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    activeType === "task"
                      ? "Ví dụ: In phiếu học tập Bài 3 lớp 8A1..."
                      : activeType === "idea"
                      ? "Ví dụ: Trò chơi xếp hình chứng minh hằng đẳng thức..."
                      : activeType === "prompt"
                      ? "Ví dụ: Tạo 5 câu hỏi tình huống thực tiễn..."
                      : "Nhập tiêu đề ngắn..."
                  }
                  autoFocus
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>

              {activeType === "task" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Hạn hoàn thành (Deadline)
                    </label>
                    <input
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Mức độ ưu tiên
                    </label>
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as any)}
                      className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                    >
                      <option value="high">🔴 Cao (Gấp)</option>
                      <option value="medium">🟡 Trung bình</option>
                      <option value="low">🟢 Thấp</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nội dung chi tiết
                </label>
                <textarea
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    activeType === "prompt"
                      ? "Dán nội dung prompt mẫu với các biến [TÊN_BÀI], [LỚP]..."
                      : activeType === "inbox"
                      ? "Dán ghi chú thô, link tài liệu hoặc ý tưởng chưa kịp phân loại..."
                      : "Mô tả nội dung hoặc các bước thực hiện..."
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] text-slate-400">
              Nhấn <strong>Enter</strong> hoặc nút Lưu để lưu ngay
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                id="btn-submit-quick-add"
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition flex items-center gap-1.5"
              >
                <span>Lưu ngay</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

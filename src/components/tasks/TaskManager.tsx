import React, { useState } from "react";
import {
  CheckSquare,
  Plus,
  Calendar,
  Layers,
  Filter,
  CheckCircle2,
  Trash2,
  Clock,
  AlertCircle,
  Tag,
} from "lucide-react";
import { FullAppDatabase, Task } from "../../types";

interface TaskManagerProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

export const TaskManager: React.FC<TaskManagerProps> = ({
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const [viewMode, setViewMode] = useState<"eisenhower" | "list">("eisenhower");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);

  // New Task Form States
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"teaching" | "homeroom" | "paperwork" | "personal">("teaching");
  const [priority, setPriority] = useState<"high" | "medium" | "low">("medium");
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));

  const handleToggleTask = (task: Task) => {
    onUpdateDb((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t
      ),
    }));
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      category,
      dueDate,
      priority,
      isCompleted: false,
      tags: [`#${category}`],
    };

    onUpdateDb((prev) => ({
      ...prev,
      tasks: [newTask, ...(prev.tasks || [])],
    }));

    onShowToast("Đã thêm công việc mới!");
    setShowAddModal(false);
    setTitle("");
  };

  const filteredTasks = db.tasks.filter((t) =>
    categoryFilter === "all" ? true : t.category === categoryFilter
  );

  return (
    <div id="task-manager-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Kế hoạch tuần & Ma trận Eisenhower
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Quản trị thời gian sư phạm • Phân loại 4 nhóm ưu tiên • Không bị quá tải sổ sách
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm công việc</span>
        </button>
      </div>

      {/* Filter and View Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
          {[
            { id: "all", label: "Tất cả công việc" },
            { id: "teaching", label: "Dạy học & Soạn giảng" },
            { id: "homeroom", label: "Công tác chủ nhiệm" },
            { id: "paperwork", label: "Hồ sơ sổ sách" },
            { id: "personal", label: "Cá nhân" },
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryFilter(c.id)}
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                categoryFilter === c.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-0.5 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setViewMode("eisenhower")}
            className={`px-3 py-1 rounded-md transition ${
              viewMode === "eisenhower"
                ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Ma trận 4 ô
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 py-1 rounded-md transition ${
              viewMode === "list"
                ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Danh sách
          </button>
        </div>
      </div>

      {/* Eisenhower Matrix View */}
      {viewMode === "eisenhower" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Box 1: Urgent & Important */}
          <div className="p-5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider">
                1. Khẩn cấp & Quan trọng (Làm ngay)
              </span>
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            </div>
            <div className="space-y-2 text-xs">
              {filteredTasks
                .filter((t) => t.priority === "high")
                .map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-900/60 flex items-center justify-between gap-2 shadow-xs"
                  >
                    <label className="flex items-center gap-2 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={task.isCompleted}
                        onChange={() => handleToggleTask(task)}
                        className="rounded text-rose-600"
                      />
                      <span
                        className={`font-semibold ${
                          task.isCompleted ? "line-through text-slate-400" : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {task.title}
                      </span>
                    </label>
                    <span className="text-[10px] text-slate-400">{task.dueDate}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Box 2: Important, Not Urgent */}
          <div className="p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider">
                2. Quan trọng, Chưa khẩn cấp (Lên kế hoạch)
              </span>
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            </div>
            <div className="space-y-2 text-xs">
              {filteredTasks
                .filter((t) => t.priority === "medium")
                .map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-blue-100 dark:border-blue-900/60 flex items-center justify-between gap-2 shadow-xs"
                  >
                    <label className="flex items-center gap-2 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={task.isCompleted}
                        onChange={() => handleToggleTask(task)}
                        className="rounded text-blue-600"
                      />
                      <span
                        className={`font-semibold ${
                          task.isCompleted ? "line-through text-slate-400" : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {task.title}
                      </span>
                    </label>
                    <span className="text-[10px] text-slate-400">{task.dueDate}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Box 3: Urgent, Not Important */}
          <div className="p-5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
                3. Khẩn cấp, Ít quan trọng (Ủy quyền / Xử lý nhanh)
              </span>
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            </div>
            <div className="space-y-2 text-xs">
              {filteredTasks
                .filter((t) => t.priority === "low")
                .map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-100 dark:border-amber-900/60 flex items-center justify-between gap-2 shadow-xs"
                  >
                    <label className="flex items-center gap-2 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={task.isCompleted}
                        onChange={() => handleToggleTask(task)}
                        className="rounded text-amber-600"
                      />
                      <span
                        className={`font-semibold ${
                          task.isCompleted ? "line-through text-slate-400" : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {task.title}
                      </span>
                    </label>
                    <span className="text-[10px] text-slate-400">{task.dueDate}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Box 4: Not Urgent & Not Important */}
          <div className="p-5 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                4. Đã hoàn thành gần đây
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="space-y-2 text-xs">
              {db.tasks
                .filter((t) => t.isCompleted)
                .slice(0, 4)
                .map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 opacity-60"
                  >
                    <label className="flex items-center gap-2 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={true}
                        onChange={() => handleToggleTask(task)}
                        className="rounded"
                      />
                      <span className="line-through text-slate-400">{task.title}</span>
                    </label>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        /* List View */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 shadow-xs text-xs">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
            >
              <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => handleToggleTask(task)}
                  className="w-4 h-4 rounded text-indigo-600"
                />
                <span
                  className={`font-semibold ${
                    task.isCompleted ? "line-through text-slate-400" : "text-slate-900 dark:text-slate-100"
                  }`}
                >
                  {task.title}
                </span>
              </label>
              <span className="text-slate-400">{task.dueDate}</span>
            </div>
          ))}
        </div>
      )}

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Thêm công việc sư phạm mới
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddTaskSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nội dung công việc
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Nhập điểm giữa kỳ môn Toán lớp 8A1..."
                  required
                  autoFocus
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phân loại
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="teaching">Dạy học & Soạn giảng</option>
                    <option value="homeroom">Chủ nhiệm</option>
                    <option value="paperwork">Hồ sơ sổ sách</option>
                    <option value="personal">Cá nhân</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mức độ ưu tiên
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="high">🔴 Khẩn cấp (Làm ngay)</option>
                    <option value="medium">🔵 Quan trọng (Kế hoạch)</option>
                    <option value="low">🟡 Bình thường</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Hạn hoàn thành (Deadline)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                >
                  Lưu việc
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

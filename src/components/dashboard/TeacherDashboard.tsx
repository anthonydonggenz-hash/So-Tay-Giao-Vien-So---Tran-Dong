import React, { useState } from "react";
import {
  Sparkles,
  Clock,
  Play,
  CheckCircle2,
  AlertTriangle,
  Award,
  BookOpen,
  Calendar,
  CheckSquare,
  Users,
  Database,
  ArrowRight,
  TrendingUp,
  FileText,
  Lightbulb,
  ShieldCheck,
  Plus,
  X,
} from "lucide-react";
import { FullAppDatabase, Task } from "../../types";

interface ScheduleCell {
  class: string;
  subject: string;
  room: string;
  classId?: string;
  isDone?: boolean;
  isLive?: boolean;
}

interface ScheduleRow {
  period: number;
  time: string;
  mon: ScheduleCell;
  tue: ScheduleCell;
  wed: ScheduleCell;
  thu: ScheduleCell;
  fri: ScheduleCell;
  sat: ScheduleCell;
}

interface TeacherDashboardProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onNavigate: (module: string, params?: any) => void;
  onStartTeaching: (classId?: string) => void;
  onOpenQuickAdd: () => void;
  onShowToast: (msg: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  db,
  onUpdateDb,
  onNavigate,
  onStartTeaching,
  onOpenQuickAdd,
  onShowToast,
}) => {
  const [taskInput, setTaskInput] = useState("");
  const [showTimetableModal, setShowTimetableModal] = useState(false);

  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? "Chào buổi sáng"
      : currentHour < 18
      ? "Chào buổi chiều"
      : "Chào buổi tối";

  const totalStudents = db.students.length;
  const totalClasses = db.classes.length;

  // Unobserved students (>= 3 sessions or > 14 days)
  const unobservedStudents = db.students.filter(
    (s) => (s.unobservedSessionsCount || 0) >= 3 || !s.lastObservedDate
  );

  // Today's pending tasks
  const pendingTasks = db.tasks.filter((t) => !t.isCompleted);

  // Toggle task completed
  const handleToggleTask = (task: Task) => {
    onUpdateDb((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t
      ),
    }));
  };

  // Add quick task
  const handleAddQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: taskInput.trim(),
      category: "teaching",
      dueDate: new Date().toISOString().slice(0, 10),
      priority: "medium",
      isCompleted: false,
      tags: ["#ToDay"],
    };
    onUpdateDb((prev) => ({
      ...prev,
      tasks: [newTask, ...(prev.tasks || [])],
    }));
    setTaskInput("");
    onShowToast("Đã thêm công việc mới!");
  };

  // Weekly timetable matrix data
  const weeklySchedule: ScheduleRow[] = [
    {
      period: 1,
      time: "07:00 - 07:45",
      mon: { class: "8A1", subject: "Chào cờ đầu tuần", room: "Sân trường" },
      tue: { class: "8A1", subject: "Toán Đại Số", room: "P.204", classId: "class-8a1" },
      wed: { class: "9A1", subject: "Toán Đại Số", room: "P.301", classId: "class-9a1" },
      thu: { class: "8A2", subject: "Toán Hình Học", room: "P.205", classId: "class-8a2" },
      fri: { class: "8A1", subject: "Toán Hình Học", room: "P.204", classId: "class-8a1" },
      sat: { class: "8A1", subject: "Sinh hoạt lớp", room: "P.204", classId: "class-8a1" },
    },
    {
      period: 2,
      time: "07:45 - 08:30",
      mon: { class: "8A1", subject: "Toán Đại Số", room: "P.204", classId: "class-8a1", isDone: true },
      tue: { class: "8A2", subject: "Toán Đại Số", room: "P.205", classId: "class-8a2" },
      wed: { class: "9A1", subject: "Toán Hình Học", room: "P.301", classId: "class-9a1" },
      thu: { class: "8A1", subject: "Toán Luyện Tập", room: "P.204", classId: "class-8a1" },
      fri: { class: "8A2", subject: "Toán Luyện Tập", room: "P.205", classId: "class-8a2" },
      sat: { class: "—", subject: "Trống tiết", room: "—" },
    },
    {
      period: 3,
      time: "08:45 - 09:30",
      mon: { class: "8A2", subject: "Hằng đẳng thức", room: "P.205", classId: "class-8a2", isLive: true },
      tue: { class: "9A1", subject: "Toán Đại Số", room: "P.301", classId: "class-9a1" },
      wed: { class: "8A1", subject: "Toán Đại Số", room: "P.204", classId: "class-8a1" },
      thu: { class: "—", subject: "Trống tiết", room: "—" },
      fri: { class: "9A1", subject: "Toán Luyện Tập", room: "P.301", classId: "class-9a1" },
      sat: { class: "—", subject: "Trống tiết", room: "—" },
    },
    {
      period: 4,
      time: "09:45 - 10:30",
      mon: { class: "9A1", subject: "Căn thức bậc hai", room: "P.301", classId: "class-9a1" },
      tue: { class: "—", subject: "Soạn bài", room: "Văn phòng" },
      wed: { class: "8A2", subject: "Toán Hình Học", room: "P.205", classId: "class-8a2" },
      thu: { class: "9A1", subject: "Toán Hình Học", room: "P.301", classId: "class-9a1" },
      fri: { class: "8A1", subject: "Toán Đại Số", room: "P.204", classId: "class-8a1" },
      sat: { class: "—", subject: "Trống tiết", room: "—" },
    },
    {
      period: 5,
      time: "10:35 - 11:20",
      mon: { class: "—", subject: "Họp tổ bộ môn", room: "P.Hội đồng" },
      tue: { class: "—", subject: "Trống tiết", room: "—" },
      wed: { class: "—", subject: "Trống tiết", room: "—" },
      thu: { class: "8A2", subject: "Hoạt động trải nghiệm", room: "P.205", classId: "class-8a2" },
      fri: { class: "—", subject: "Tổng kết tuần", room: "Văn phòng" },
      sat: { class: "—", subject: "Trống tiết", room: "—" },
    },
  ];

  return (
    <div id="teacher-dashboard-view" className="space-y-8 animate-in fade-in duration-200">
      {/* Top Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <p className="text-slate-500 font-medium text-sm mb-1">
            Thứ Hai, {new Date().toLocaleDateString("vi-VN", { day: "2-digit", month: "long", year: "numeric" })}
          </p>
          <h2 className="text-3xl font-light text-white leading-tight">
            {greeting},{" "}
            <span className="font-semibold text-emerald-400">
              {db.teacher?.name || "Thầy Trần Đông"}
            </span>
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onStartTeaching(db.classes[0]?.id)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg shadow-emerald-950/50 active:scale-95"
          >
            <Play className="w-4 h-4 fill-white text-white" />
            <span>Vào tiết dạy ngay</span>
          </button>
          <button
            onClick={() => onNavigate("lessonplans")}
            className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-200 px-4 py-2.5 rounded-xl font-medium transition flex items-center gap-2"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Tạo bài giảng</span>
          </button>
        </div>
      </header>

      {/* 3 Prominent Stat Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          onClick={() => onNavigate("classes")}
          className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm hover:border-slate-700 hover:bg-slate-900/60 cursor-pointer transition"
        >
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-4">
            Tổng số học sinh
          </p>
          <div className="flex items-end justify-between">
            <span className="text-4xl font-bold text-white">{totalStudents}</span>
            <span className="text-emerald-500 text-sm font-medium mb-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              {totalClasses} lớp phụ trách
            </span>
          </div>
        </div>

        <div
          onClick={() => onNavigate("grades")}
          className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm hover:border-slate-700 hover:bg-slate-900/60 cursor-pointer transition"
        >
          <p className="text-slate-500 text-xs uppercase tracking-widest mb-4">
            Điểm trung bình
          </p>
          <div className="flex items-end justify-between">
            <span className="text-4xl font-bold text-white">8.4</span>
            <span className="text-slate-400 text-sm font-medium mb-1">
              Xếp hạng Khá - Giỏi
            </span>
          </div>
        </div>

        <div
          onClick={() => setShowTimetableModal(true)}
          className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm hover:border-slate-700 hover:bg-slate-900/60 cursor-pointer transition group"
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-slate-500 text-xs uppercase tracking-widest">
              Tiết học hôm nay
            </p>
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold group-hover:bg-emerald-500 group-hover:text-slate-950 transition">
              Xem TKB tuần
            </span>
          </div>
          <div className="flex items-end justify-between">
            <span className="text-4xl font-bold text-white">03</span>
            <span className="text-amber-500 text-sm font-medium mb-1">
              Đang diễn ra tiết 2
            </span>
          </div>
        </div>
      </div>

      {/* Pedagogical Smart Radar Alerts */}
      {unobservedStudents.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-amber-200">
                Radar Quan Sát Sư Phạm: Có {unobservedStudents.length} học sinh chưa được ghi nhận trong 14 ngày
              </div>
              <div className="text-xs text-amber-400/80">
                Ưu tiên gọi các em: {unobservedStudents.slice(0, 3).map((s) => s.name).join(", ")}... trong các tiết dạy hôm nay.
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate("student_profile")}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shrink-0 transition shadow-xs"
          >
            Xem danh sách học sinh
          </button>
        </div>
      )}

      {/* Main 5-Column Dashboard Grid: Schedule & Priority Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Schedule Column (3 cols) */}
        <div className="lg:col-span-3 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-white font-semibold text-lg flex items-center gap-2">
              Lịch trình giảng dạy
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-bold">
                Hôm nay
              </span>
            </h4>
            <button
              onClick={() => setShowTimetableModal(true)}
              className="text-xs text-slate-400 hover:text-emerald-400 font-medium transition flex items-center gap-1 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Xem toàn bộ tuần</span>
            </button>
          </div>

          <div className="bg-slate-900/20 border border-slate-800/60 rounded-3xl flex-1 overflow-hidden divide-y divide-slate-800/80">
            {/* Slot 1: Completed */}
            <div className="flex p-5 items-center bg-slate-900/40">
              <div className="w-20 text-slate-500 text-sm font-mono">07:45</div>
              <div className="flex-1">
                <p className="text-white font-medium">Toán Đại Số - 8A1</p>
                <p className="text-slate-500 text-xs">Phòng 204 • Tiết 2</p>
              </div>
              <div className="px-3 py-1 bg-slate-800 rounded-full text-[10px] text-slate-400 border border-slate-700 font-semibold tracking-wider">
                HOÀN THÀNH
              </div>
            </div>

            {/* Slot 2: Live / Ongoing */}
            <div className="flex p-5 items-center bg-emerald-500/5">
              <div className="w-20 text-emerald-400 text-sm font-bold font-mono">08:45</div>
              <div className="flex-1">
                <p className="text-white font-semibold">Hằng đẳng thức đáng nhớ - 8A2</p>
                <p className="text-emerald-400/70 text-xs font-medium">Đang diễn ra • Phòng 205</p>
              </div>
              <button
                onClick={() => onStartTeaching("class-8a2")}
                className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-full text-[10px] font-bold tracking-wider transition active:scale-95"
              >
                LIVE • VÀO DẠY
              </button>
            </div>

            {/* Slot 3: Upcoming */}
            <div className="flex p-5 items-center">
              <div className="w-20 text-slate-500 text-sm font-mono">09:45</div>
              <div className="flex-1">
                <p className="text-white font-medium">Căn thức bậc hai - 9A1</p>
                <p className="text-slate-500 text-xs">Phòng 301 • Tiết 4</p>
              </div>
              <div className="px-3 py-1 bg-slate-800/50 rounded-full text-[10px] text-slate-500 border border-slate-800">
                SẮP TỚI
              </div>
            </div>

            {/* Slot 4: Upcoming Meeting */}
            <div className="flex p-5 items-center">
              <div className="w-20 text-slate-500 text-sm font-mono">14:00</div>
              <div className="flex-1">
                <p className="text-white font-medium">Sinh hoạt Tổ Chuyên môn Toán</p>
                <p className="text-slate-500 text-xs">Phòng Hội đồng • Tầng 2</p>
              </div>
              <div className="px-3 py-1 bg-slate-800/50 rounded-full text-[10px] text-slate-500 border border-slate-800">
                SẮP TỚI
              </div>
            </div>
          </div>
        </div>

        {/* Priority Tasks Column (2 cols) */}
        <div className="lg:col-span-2 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-white font-semibold text-lg">Nhiệm vụ ưu tiên</h4>
            <span
              onClick={() => onNavigate("tasks")}
              className="text-xs text-slate-400 hover:text-emerald-400 cursor-pointer font-medium transition"
            >
              Xem tất cả ({pendingTasks.length})
            </span>
          </div>

          <div className="space-y-3">
            {/* Urgent Task Card with Amber Accent */}
            <div className="bg-slate-900/60 border-l-4 border-l-amber-500 border-r border-t border-b border-slate-800 p-4 rounded-xl space-y-2">
              <div className="flex justify-between items-start">
                <p className="text-sm text-white font-medium">
                  Chấm bài kiểm tra 15 phút 8A1
                </p>
                <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded font-bold">
                  GẤP
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full w-[65%] rounded-full"></div>
              </div>
              <p className="text-[10px] text-slate-400">
                Còn 14/40 bài • Hạn chót: 18:00 Hôm nay
              </p>
            </div>

            {/* Normal Priority Task Card */}
            <div className="bg-slate-900/60 border-l-4 border-l-slate-600 border-r border-t border-b border-slate-800 p-4 rounded-xl">
              <div className="flex justify-between items-start mb-1">
                <p className="text-sm text-white font-medium">Soạn ma trận đề thi Giữa kỳ I</p>
              </div>
              <p className="text-xs text-slate-500">Khối 8 • Chuẩn GDPT 2018</p>
            </div>

            {/* Normal Priority Task Card */}
            <div className="bg-slate-900/60 border-l-4 border-l-slate-600 border-r border-t border-b border-slate-800 p-4 rounded-xl">
              <div className="flex justify-between items-start mb-1">
                <p className="text-sm text-white font-medium">Gửi nhận xét tuần lớp 8A2</p>
              </div>
              <p className="text-xs text-slate-500">42 học sinh • Hạn chót: Thứ Sáu</p>
            </div>

            {/* Quick Add Form in Card */}
            <form onSubmit={handleAddQuickTask} className="flex gap-2 pt-2">
              <input
                type="text"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder="Thêm nhanh việc cần làm..."
                className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-800 bg-slate-950/60 text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-emerald-500 transition"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition shadow-xs active:scale-95"
              >
                + Thêm
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Secondary Bottom Grid: AI Tools & Professional Second Brain */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        {/* Quick AI Tools Card */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 backdrop-blur-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-white text-base">
              Trợ lý Sư phạm AI Chuẩn GDPT 2018
            </h3>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Bộ công cụ hỗ trợ soạn giảng, ma trận đề, sinh đề kiểm tra và nhận xét sư phạm tích cực:
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <button
              onClick={() => onNavigate("lessonplans")}
              className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 text-left transition flex flex-col gap-1 group"
            >
              <FileText className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
              <span className="font-semibold text-white mt-1">Soạn Kế hoạch 5512</span>
              <span className="text-[10px] text-slate-500">4 hoạt động chuẩn Bộ</span>
            </button>

            <button
              onClick={() => onNavigate("quizzes")}
              className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 text-left transition flex flex-col gap-1 group"
            >
              <BookOpen className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
              <span className="font-semibold text-white mt-1">Ma trận & Đề kiểm tra</span>
              <span className="text-[10px] text-slate-500">4 mức độ nhận thức</span>
            </button>

            <button
              onClick={() => onNavigate("prompts")}
              className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 text-left transition flex flex-col gap-1 group"
            >
              <Sparkles className="w-4 h-4 text-amber-400 group-hover:scale-110 transition" />
              <span className="font-semibold text-white mt-1">Kho Prompt Sư phạm</span>
              <span className="text-[10px] text-slate-500">Đã kiểm chứng thực tế</span>
            </button>

            <button
              onClick={() => onNavigate("student_profile")}
              className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 text-left transition flex flex-col gap-1 group"
            >
              <Users className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
              <span className="font-semibold text-white mt-1">Nhận xét Học sinh AI</span>
              <span className="text-[10px] text-slate-500">Ngôn ngữ tích cực</span>
            </button>
          </div>
        </div>

        {/* Second Brain Ideas */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 backdrop-blur-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-white text-base">
                  Bộ Não Thứ Hai & Ý Tưởng Sư Phạm
                </h3>
              </div>
              <span
                onClick={() => onNavigate("professional")}
                className="text-xs text-slate-400 hover:text-emerald-400 cursor-pointer font-medium transition"
              >
                Mở sổ tay
              </span>
            </div>

            <div className="space-y-3 text-xs">
              {db.teachingIdeas.slice(0, 2).map((idea) => (
                <div
                  key={idea.id}
                  className="p-3.5 rounded-2xl border border-slate-800/80 bg-slate-900/60 space-y-1"
                >
                  <div className="font-semibold text-white">
                    {idea.title}
                  </div>
                  <div className="text-slate-400 line-clamp-2 leading-relaxed">
                    {idea.description}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigate("professional")}
            className="w-full py-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium transition flex items-center justify-center gap-2"
          >
            <span>Khám phá kho tư liệu chuyên môn</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Weekly Timetable Modal */}
      {showTimetableModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-5xl rounded-3xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Thời Khóa Biểu Giảng Dạy Tuần
                  </h3>
                  <p className="text-xs text-slate-400">
                    Năm học 2026 - 2027 • Thầy Trần Đông • Phụ trách 8A1, 8A2, 9A1
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowTimetableModal(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Table Matrix */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3 bg-slate-950/40 rounded-l-xl w-24">Tiết / Giờ</th>
                    <th className="py-3 px-3">Thứ Hai</th>
                    <th className="py-3 px-3">Thứ Ba</th>
                    <th className="py-3 px-3">Thứ Tư</th>
                    <th className="py-3 px-3">Thứ Năm</th>
                    <th className="py-3 px-3">Thứ Sáu</th>
                    <th className="py-3 px-3 rounded-r-xl">Thứ Bảy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {weeklySchedule.map((row) => (
                    <tr key={row.period} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-3 font-mono text-slate-400 bg-slate-950/30">
                        <div className="font-bold text-white">Tiết {row.period}</div>
                        <div className="text-[10px] text-slate-500">{row.time}</div>
                      </td>
                      {(["mon", "tue", "wed", "thu", "fri", "sat"] as const).map((day) => {
                        const cell = row[day];
                        const hasClass = cell.class && cell.class !== "—";
                        return (
                          <td key={day} className="py-3 px-3 align-top">
                            {hasClass ? (
                              <div
                                onClick={() => {
                                  setShowTimetableModal(false);
                                  if (cell.classId) {
                                    onStartTeaching(cell.classId);
                                  }
                                }}
                                className={`p-2.5 rounded-xl border transition cursor-pointer group ${
                                  cell.isLive
                                    ? "bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20"
                                    : cell.isDone
                                    ? "bg-slate-800/40 border-slate-800 hover:border-slate-700"
                                    : "bg-slate-900/60 border-slate-800/80 hover:border-emerald-500/40"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1 mb-1">
                                  <span className="font-bold text-white group-hover:text-emerald-400 transition">
                                    {cell.class}
                                  </span>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                                    {cell.room}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-300 font-medium truncate">
                                  {cell.subject}
                                </div>
                                {cell.isLive && (
                                  <div className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                                    <Play className="w-2.5 h-2.5 fill-emerald-400" />
                                    <span>Vào dạy ngay</span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="p-2.5 rounded-xl border border-dashed border-slate-800/60 text-slate-600 text-center">
                                <span className="text-[11px]">{cell.subject}</span>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800 text-xs text-slate-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Tiết đang diễn ra
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600 inline-block" /> Đã hoàn thành
                </span>
              </div>
              <button
                onClick={() => {
                  setShowTimetableModal(false);
                  onNavigate("lessonplans");
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition"
              >
                Soạn giáo án theo TKB
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

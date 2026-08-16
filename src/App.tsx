import React, { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Play,
  Users,
  GraduationCap,
  Award,
  UserCheck,
  FileText,
  FileQuestion,
  Sparkles,
  Lightbulb,
  CheckSquare,
  Database,
  Settings,
  Plus,
  Search,
  Moon,
  Sun,
  ShieldCheck,
  Menu,
  X,
  Bell,
  Clock,
  ChevronRight,
  Monitor,
} from "lucide-react";
import { FullAppDatabase } from "./types";
import { StorageService } from "./services/storage";

// Sub-components
import { TeacherDashboard } from "./components/dashboard/TeacherDashboard";
import { ActiveTeachingMode } from "./components/teaching/ActiveTeachingMode";
import { ClassManagement } from "./components/classes/ClassManagement";
import { AcademicGradesSpreadsheet } from "./components/grades/AcademicGradesSpreadsheet";
import { ConductSystem } from "./components/conduct/ConductSystem";
import { StudentProfile360 } from "./components/students/StudentProfile360";
import { LessonPlanBuilder5512 } from "./components/lessons/LessonPlanBuilder5512";
import { QuizMatrixBuilder } from "./components/quizzes/QuizMatrixBuilder";
import { AIPromptBank } from "./components/prompts/AIPromptBank";
import { ProfessionalSecondBrain } from "./components/professional/ProfessionalSecondBrain";
import { TaskManager } from "./components/tasks/TaskManager";
import { DataSafeEngine } from "./components/datasafe/DataSafeEngine";
import { TeacherSettings } from "./components/settings/TeacherSettings";
import { CommandPalette } from "./components/common/CommandPalette";
import { QuickAddModal } from "./components/common/QuickAddModal";

type ActiveTab =
  | "dashboard"
  | "teaching"
  | "classes"
  | "grades"
  | "conduct"
  | "student_profile"
  | "lessonplans"
  | "quizzes"
  | "prompts"
  | "professional"
  | "tasks"
  | "datasafe"
  | "settings";

export default function App() {
  const [db, setDb] = useState<FullAppDatabase>(() => StorageService.loadDatabase());
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [activeTeachingClassId, setActiveTeachingClassId] = useState<string | undefined>(undefined);
  const [selectedStudentId, setSelectedStudentId] = useState<string | undefined>(undefined);
  const [selectedClassId, setSelectedClassId] = useState<string | undefined>(undefined);

  // Modals & UI States
  const [showCommandPalette, setShowCommandPalette] = useState<boolean>(false);
  const [showQuickAdd, setShowQuickAdd] = useState<boolean>(false);
  const [quickAddRipples, setQuickAddRipples] = useState<{ id: number; x: number; y: number; size: number }[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("teacher_os_dark_mode");
    return saved !== null ? saved === "true" : true;
  });

  // Presentation Mode: hides sensitive grades in projector view
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);

  // Toast Notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  // Clear toast after 3 seconds
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("teacher_os_dark_mode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("teacher_os_dark_mode", "false");
    }
  }, [isDarkMode]);

  // Database updater wrapper to auto-save to storage
  const handleUpdateDb = useCallback(
    (updater: (prev: FullAppDatabase) => FullAppDatabase) => {
      setDb((prev) => {
        const next = updater(prev);
        StorageService.saveDatabase(next);
        return next;
      });
    },
    []
  );

  // Global Keyboard Shortcuts (Ctrl+K, Space, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setShowQuickAdd((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Navigation helper
  const handleNavigate = (module: string, params?: any) => {
    if (module === "student_profile" && params?.studentId) {
      setSelectedStudentId(params.studentId);
    }
    if (module === "classes" && params?.classId) {
      setSelectedClassId(params.classId);
    }
    setActiveTab(module as ActiveTab);
    setIsSidebarOpen(false);
  };

  // Start Teaching Mode
  const handleStartTeaching = (classId?: string) => {
    setActiveTeachingClassId(classId || db.classes[0]?.id);
    setActiveTab("teaching");
    showToast("Đã khởi động Chế độ Đang Dạy (Active Teaching Mode)!");
  };

  // If in active teaching mode, render the distraction-free full-screen interface
  if (activeTab === "teaching") {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 antialiased font-sans">
        <ActiveTeachingMode
          db={db}
          onUpdateDb={handleUpdateDb}
          onExit={() => setActiveTab("dashboard")}
          onShowToast={showToast}
          initialClassId={activeTeachingClassId}
        />
        {/* Command Palette available in teaching mode */}
        {showCommandPalette && (
          <CommandPalette
            db={db}
            onClose={() => setShowCommandPalette(false)}
            onNavigate={handleNavigate}
            onOpenQuickAdd={() => {
              setShowCommandPalette(false);
              setShowQuickAdd(true);
            }}
            onStartTeaching={handleStartTeaching}
          />
        )}
      </div>
    );
  }

  // Navigation Links Definition
  const navSections = [
    {
      title: "ĐIỀU HÀNH & DẠY HỌC",
      items: [
        { id: "dashboard", label: "Tổng quan Dashboard", icon: LayoutDashboard },
        { id: "classes", label: "Quản lý Lớp & Sơ đồ", icon: Users },
      ],
    },
    {
      title: "ĐÁNH GIÁ & THEO DÕI",
      items: [
        { id: "grades", label: "Sổ điểm Học tập (2018)", icon: GraduationCap },
        { id: "conduct", label: "Điểm Ý thức & Phục hồi", icon: Award },
        { id: "student_profile", label: "Hồ sơ Học sinh 360°", icon: UserCheck },
      ],
    },
    {
      title: "SOẠN GIẢNG & TRỢ LÝ AI",
      items: [
        { id: "lessonplans", label: "Giáo án 5512 (CV 5512)", icon: FileText },
        { id: "quizzes", label: "Ma trận Đề & Đề thi", icon: FileQuestion },
        { id: "prompts", label: "Kho Prompt Sư phạm AI", icon: Sparkles },
      ],
    },
    {
      title: "NGHỀ NGHIỆP & CÔNG VIỆC",
      items: [
        { id: "professional", label: "Sổ tay Sư phạm 2nd Brain", icon: Lightbulb },
        { id: "tasks", label: "Kế hoạch tuần (Eisenhower)", icon: CheckSquare },
      ],
    },
    {
      title: "HỆ THỐNG & KÉT DỮ LIỆU",
      items: [
        { id: "datasafe", label: "Két Dữ Liệu JSON (Offline)", icon: Database },
        { id: "settings", label: "Cài đặt & Hồ sơ Thầy", icon: Settings },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Presentation Mode Warning Banner */}
      {isPresentationMode && (
        <div className="bg-amber-500 text-amber-950 px-4 py-1.5 text-xs font-bold flex items-center justify-between shadow-xs z-50">
          <div className="flex items-center gap-2">
            <Monitor className="w-4 h-4 animate-pulse" />
            <span>
              CHẾ ĐỘ TRÌNH CHIẾU LỚP HỌC ĐANG BẬT: Đã ẩn điểm số riêng tư và nhật ký nhạy cảm của học sinh.
            </span>
          </div>
          <button
            onClick={() => setIsPresentationMode(false)}
            className="px-2 py-0.5 rounded bg-amber-900 text-white text-[11px] font-semibold hover:bg-amber-950 transition"
          >
            Tắt chế độ
          </button>
        </div>
      )}

      {/* Main Container Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Mobile Sidebar Overlay Backdrop */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="flex flex-col flex-1 overflow-y-auto">
            {/* Sidebar Brand Header */}
            <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-950/40">
                  Đ
                </div>
                <div>
                  <div className="font-bold text-sm text-white tracking-tight leading-tight">
                    SỔ TAY GIÁO VIÊN SỐ
                  </div>
                  <div className="text-[10px] text-emerald-400 font-medium tracking-wide mt-0.5">
                    cùng Thầy Trần Đông
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Fast Action: Start Teaching CTA */}
            <div className="p-4">
              <button
                onClick={() => handleStartTeaching(db.classes[0]?.id)}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-950/50 transition flex items-center justify-between group active:scale-98"
              >
                <div className="flex items-center gap-2.5">
                  <Play className="w-4 h-4 fill-white text-white" />
                  <span>VÀO TIẾT DẠY NGAY</span>
                </div>
                <ChevronRight className="w-4 h-4 text-emerald-200 group-hover:translate-x-1 transition" />
              </button>
            </div>

            {/* Nav Links by Section */}
            <div className="px-4 py-2 space-y-5 text-xs">
              {navSections.map((section, sIdx) => (
                <div key={sIdx} className="space-y-1">
                  <div className="px-3 text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                    {section.title}
                  </div>
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id as ActiveTab);
                            setIsSidebarOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition text-xs ${
                            isActive
                              ? "bg-slate-800/60 text-emerald-400 border border-emerald-500/30 shadow-xs"
                              : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon
                              className={`w-4 h-4 ${
                                isActive
                                  ? "text-emerald-400"
                                  : "text-slate-400 group-hover:text-slate-200"
                              }`}
                            />
                            <span>{item.label}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar Footer: Teacher Profile Card */}
          <div className="p-4 border-t border-slate-800 space-y-3">
            <div
              onClick={() => setActiveTab("settings")}
              className="flex items-center gap-3 p-2.5 bg-slate-800/30 rounded-2xl border border-slate-800/50 hover:bg-slate-800/50 cursor-pointer transition"
            >
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-300 shrink-0">
                {db.teacher?.name ? db.teacher.name.slice(0, 2).toUpperCase() : "VM"}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-white truncate">
                  {db.teacher?.name || "Thầy Trần Đông"}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {db.teacher?.subject || "Giáo viên Toán"}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-2 font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Offline-first JSON</span>
              </div>
              <button
                onClick={() => setActiveTab("datasafe")}
                className="hover:underline text-emerald-400 font-semibold"
              >
                Két dữ liệu
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950">
          {/* Top Sticky Header */}
          <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 md:px-8 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-800"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Command Palette Trigger Input */}
              <button
                onClick={() => setShowCommandPalette(true)}
                className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-400 text-xs font-medium w-48 sm:w-72 md:w-80 transition"
              >
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">Tìm học sinh, bài giảng, lệnh nhanh...</span>
                <kbd className="ml-auto hidden sm:inline-block px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px] font-bold border border-slate-700">
                  Ctrl K
                </kbd>
              </button>
            </div>

            {/* Right Action Icons */}
            <div className="flex items-center gap-2">
              {/* Quick Add Button */}
              <div className="relative group">
                <button
                  id="btn-global-quick-add"
                  onClick={(e) => {
                    const button = e.currentTarget;
                    const rect = button.getBoundingClientRect();
                    const size = Math.max(rect.width, rect.height) * 1.8;
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    const rippleId = Date.now();

                    setQuickAddRipples((prev) => [...prev, { id: rippleId, x, y, size }]);
                    setTimeout(() => {
                      setQuickAddRipples((prev) => prev.filter((r) => r.id !== rippleId));
                    }, 600);

                    setShowQuickAdd(true);
                  }}
                  title="Phím tắt Ctrl + J"
                  className="relative overflow-hidden px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs border border-emerald-400/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),inset_0_0_8px_rgba(52,211,153,0.25),0_4px_12px_rgba(5,150,105,0.35)] transition-all duration-150 flex items-center gap-2 active:scale-95 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 cursor-pointer"
                >
                  {/* Dynamic CSS Ripple Elements */}
                  {quickAddRipples.map((ripple) => (
                    <span
                      key={ripple.id}
                      className="absolute rounded-full bg-white/40 pointer-events-none animate-btn-ripple -translate-x-1/2 -translate-y-1/2"
                      style={{
                        left: ripple.x,
                        top: ripple.y,
                        width: ripple.size,
                        height: ripple.size,
                      }}
                    />
                  ))}
                  <Plus className="w-4 h-4 relative z-10 pointer-events-none" />
                  <span className="hidden sm:inline relative z-10 pointer-events-none">Ghi nhanh</span>
                </button>
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 hidden group-hover:flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 text-slate-200 border border-slate-700 text-[11px] rounded-lg shadow-xl whitespace-nowrap pointer-events-none z-50 animate-in fade-in zoom-in-95 duration-150">
                  <span>Phím tắt</span>
                  <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-600 rounded text-[10px] font-mono text-emerald-400 font-bold">Ctrl + J</kbd>
                </div>
              </div>

              {/* Presentation Mode Toggle */}
              <button
                onClick={() => {
                  setIsPresentationMode((prev) => !prev);
                  showToast(
                    !isPresentationMode
                      ? "Đã bật Chế độ Trình Chiếu bảo vệ riêng tư!"
                      : "Đã tắt Chế độ Trình Chiếu."
                  );
                }}
                title="Chế độ Trình Chiếu Lớp Học (Ẩn điểm số & dữ liệu nhạy cảm)"
                className={`p-2 rounded-xl border transition ${
                  isPresentationMode
                    ? "bg-amber-950/80 border-amber-500/50 text-amber-300 shadow-sm"
                    : "border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Monitor className="w-4 h-4" />
              </button>

              {/* Dark/Light Mode Toggle */}
              <button
                onClick={() => setIsDarkMode((prev) => !prev)}
                className="p-2 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Teacher Avatar */}
              <button
                onClick={() => setActiveTab("settings")}
                title="Hồ sơ Thầy Trần Đông & Cài đặt"
                className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-bold text-xs flex items-center justify-center hover:border-emerald-500 transition shadow-xs"
              >
                {db.teacher?.name ? "TĐ" : "TĐ"}
              </button>
            </div>
          </header>

          {/* Toast Notification Notification Pill */}
          {toastMessage && (
            <div className="fixed bottom-6 right-6 z-50 p-3.5 rounded-2xl bg-slate-900 text-white shadow-2xl border border-slate-700 text-xs font-bold flex items-center gap-2.5 animate-in slide-in-from-bottom-5 duration-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Main Module Content Router */}
          <main className="p-4 md:p-8 flex-1 max-w-7xl w-full mx-auto">
            {activeTab === "dashboard" && (
              <TeacherDashboard
                db={db}
                onUpdateDb={handleUpdateDb}
                onNavigate={handleNavigate}
                onStartTeaching={handleStartTeaching}
                onOpenQuickAdd={() => setShowQuickAdd(true)}
                onShowToast={showToast}
              />
            )}

            {activeTab === "classes" && (
              <ClassManagement
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
                onNavigateToStudent={(stdId) => handleNavigate("student_profile", { studentId: stdId })}
                initialClassId={selectedClassId}
              />
            )}

            {activeTab === "grades" && (
              <AcademicGradesSpreadsheet
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
                onNavigateToStudent={(stdId) => handleNavigate("student_profile", { studentId: stdId })}
                isPresentationMode={isPresentationMode}
              />
            )}

            {activeTab === "conduct" && (
              <ConductSystem
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
                onNavigateToStudent={(stdId) => handleNavigate("student_profile", { studentId: stdId })}
              />
            )}

            {activeTab === "student_profile" && (
              <StudentProfile360
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
                initialStudentId={selectedStudentId}
              />
            )}

            {activeTab === "lessonplans" && (
              <LessonPlanBuilder5512
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
              />
            )}

            {activeTab === "quizzes" && (
              <QuizMatrixBuilder
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
              />
            )}

            {activeTab === "prompts" && (
              <AIPromptBank
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
              />
            )}

            {activeTab === "professional" && (
              <ProfessionalSecondBrain
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
              />
            )}

            {activeTab === "tasks" && (
              <TaskManager
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
              />
            )}

            {activeTab === "datasafe" && (
              <DataSafeEngine
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
              />
            )}

            {activeTab === "settings" && (
              <TeacherSettings
                db={db}
                onUpdateDb={handleUpdateDb}
                onShowToast={showToast}
              />
            )}
          </main>
        </div>
      </div>

      {/* Global Quick Add 5-Second Modal (Ctrl+J or Header Button) */}
      {showQuickAdd && (
        <QuickAddModal
          db={db}
          onClose={() => setShowQuickAdd(false)}
          onUpdateDb={handleUpdateDb}
          onShowToast={showToast}
        />
      )}

      {/* Global Command Palette Modal (Ctrl+K) */}
      {showCommandPalette && (
        <CommandPalette
          db={db}
          onClose={() => setShowCommandPalette(false)}
          onNavigate={handleNavigate}
          onOpenQuickAdd={() => {
            setShowCommandPalette(false);
            setShowQuickAdd(true);
          }}
          onStartTeaching={handleStartTeaching}
        />
      )}
    </div>
  );
}

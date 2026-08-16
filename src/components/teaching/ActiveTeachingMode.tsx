import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Users,
  Award,
  Dice5,
  Volume2,
  ChevronRight,
  BookOpen,
  Check,
  Send,
  HelpCircle,
} from "lucide-react";
import { FullAppDatabase, Classroom, Student, LessonSession } from "../../types";
import confetti from "canvas-confetti";

interface ActiveTeachingModeProps {
  isOpen: boolean;
  onClose: () => void;
  initialClassId?: string;
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

export const ActiveTeachingMode: React.FC<ActiveTeachingModeProps> = ({
  isOpen,
  onClose,
  initialClassId,
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(
    initialClassId || db.classes[0]?.id || ""
  );
  const [lessonTitle, setLessonTitle] = useState("Bài 3: Hằng đẳng thức đáng nhớ (Tiết 1)");
  const [periodNumber, setPeriodNumber] = useState<number>(2);

  // Lesson Clock (Total 45 mins = 2700s)
  const [lessonSeconds, setLessonSeconds] = useState<number>(0);
  const [isLessonRunning, setIsLessonRunning] = useState<boolean>(true);

  // Activity Timer (1m, 3m, 5m, 10m)
  const [activitySeconds, setActivitySeconds] = useState<number>(180); // Default 3 mins
  const [isActivityRunning, setIsActivityRunning] = useState<boolean>(false);
  const [activityTarget, setActivityTarget] = useState<number>(180);

  // Random Student Picker State
  const [pickedStudent, setPickedStudent] = useState<Student | null>(null);
  const [pickedHistory, setPickedHistory] = useState<string[]>([]);
  const [isRolling, setIsRolling] = useState(false);

  // Active View Tab: "students" | "timer" | "attendance" | "quicknote"
  const [tab, setTab] = useState<"students" | "attendance" | "picker">("students");

  // Post-lesson reflection modal
  const [showReflectionModal, setShowReflectionModal] = useState<boolean>(false);
  const [reflectionWhatWorked, setReflectionWhatWorked] = useState("");
  const [reflectionWhatToImprove, setReflectionWhatToImprove] = useState("");
  const [reflectionStudentsToSupport, setReflectionStudentsToSupport] = useState<string[]>([]);
  const [reflectionNewIdeas, setReflectionNewIdeas] = useState("");

  const currentClass = db.classes.find((c) => c.id === selectedClassId) || db.classes[0];
  const classStudents = db.students.filter((s) => s.classId === selectedClassId);

  // Sound chime synthesizer
  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch (e) {
      console.warn("Audio context not allowed or supported", e);
    }
  };

  // Lesson timer ticker
  useEffect(() => {
    let interval: any = null;
    if (isOpen && isLessonRunning) {
      interval = setInterval(() => {
        setLessonSeconds((s) => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, isLessonRunning]);

  // Activity timer ticker
  useEffect(() => {
    let actInterval: any = null;
    if (isOpen && isActivityRunning) {
      actInterval = setInterval(() => {
        setActivitySeconds((s) => {
          if (s <= 1) {
            setIsActivityRunning(false);
            playBeep();
            onShowToast("Hết giờ hoạt động nhóm!");
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(actInterval);
  }, [isOpen, isActivityRunning]);

  if (!isOpen) return null;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  };

  // Quick Conduct Points Addition
  const handleAddConduct = (student: Student, type: "reward" | "penalty", points: number, category: string) => {
    const newConduct = {
      id: `cnd-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      studentId: student.id,
      studentName: student.name,
      classId: selectedClassId,
      className: currentClass?.name || "",
      date: new Date().toISOString().slice(0, 10),
      period: periodNumber,
      type,
      points: type === "reward" ? points : -points,
      category,
      description: `Ghi nhận trong tiết dạy: ${lessonTitle}`,
      author: db.teacher.name,
    };

    onUpdateDb((prev) => ({
      ...prev,
      conductEvents: [newConduct, ...(prev.conductEvents || [])],
      students: prev.students.map((s) =>
        s.id === student.id
          ? {
              ...s,
              lastObservedDate: new Date().toISOString().slice(0, 10),
              unobservedSessionsCount: 0,
            }
          : s
      ),
    }));

    if (type === "reward") {
      try {
        confetti({ particleCount: 35, spread: 50, origin: { y: 0.8 } });
      } catch {}
    }
    onShowToast(`${type === "reward" ? "+ Thưởng" : "- Trừ"} ${points} điểm ý thức: ${student.name}`);
  };

  // Roll Random Student
  const handleRollStudent = () => {
    if (classStudents.length === 0) return;
    setIsRolling(true);
    let count = 0;
    const interval = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * classStudents.length);
      setPickedStudent(classStudents[randomIdx]);
      count++;
      if (count > 15) {
        clearInterval(interval);
        setIsRolling(false);
        const finalStudent = classStudents[Math.floor(Math.random() * classStudents.length)];
        setPickedStudent(finalStudent);
        setPickedHistory((prev) => [finalStudent.name, ...prev.slice(0, 9)]);
        try {
          confetti({ particleCount: 40, spread: 60 });
        } catch {}
      }
    }, 80);
  };

  // Quick Attendance
  const handleSetAttendance = (studentId: string, status: "present" | "excused_absence" | "unexcused_absence" | "late") => {
    const today = new Date().toISOString().slice(0, 10);
    onUpdateDb((prev) => {
      const existingIdx = prev.attendances.findIndex(
        (a) => a.classId === selectedClassId && a.studentId === studentId && a.date === today && a.period === periodNumber
      );
      if (existingIdx >= 0) {
        const updated = [...prev.attendances];
        updated[existingIdx] = { ...updated[existingIdx], status };
        return { ...prev, attendances: updated };
      } else {
        const newAtt = {
          id: `att-${Date.now()}-${studentId}`,
          classId: selectedClassId,
          date: today,
          period: periodNumber,
          studentId,
          status,
        };
        return { ...prev, attendances: [newAtt, ...prev.attendances] };
      }
    });
  };

  // Get current attendance map
  const today = new Date().toISOString().slice(0, 10);
  const attendanceMap: Record<string, string> = {};
  db.attendances
    .filter((a) => a.classId === selectedClassId && a.date === today && a.period === periodNumber)
    .forEach((a) => {
      attendanceMap[a.studentId] = a.status;
    });

  // End Lesson & Save Reflection
  const handleSaveReflectionAndFinish = () => {
    const newSession: LessonSession = {
      id: `ls-${Date.now()}`,
      classId: selectedClassId,
      className: currentClass?.name || "",
      subject: db.teacher.subject || "Toán học",
      lessonTitle,
      periodNumber,
      date: today,
      objectives: ["Hoàn thành nội dung trọng tâm bài dạy"],
      materialsUsed: ["Slide bài giảng", "Phiếu học tập nhóm"],
      attendanceDone: true,
      notes: "Tiết dạy hoàn tất trong Chế độ đang dạy",
      reflection: {
        whatWorked: reflectionWhatWorked || "Học sinh tham gia hào hứng",
        whatToImprove: reflectionWhatToImprove || "Cân đối thêm thời gian luyện tập",
        studentsToSupport: reflectionStudentsToSupport,
        newIdeas: reflectionNewIdeas,
      },
      status: "completed",
      durationMinutes: Math.round(lessonSeconds / 60) || 45,
    };

    onUpdateDb((prev) => ({
      ...prev,
      lessonSessions: [newSession, ...(prev.lessonSessions || [])],
    }));

    onShowToast("Đã lưu nhật ký tiết dạy và phản tư vào Hệ thống!");
    setShowReflectionModal(false);
    onClose();
  };

  return (
    <div
      id="active-teaching-fullscreen"
      className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col overflow-hidden select-none animate-in fade-in duration-200"
    >
      {/* Top Bar (Ultra Clean, Big Information) */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <span className="px-3 py-1 rounded-lg bg-red-500/20 text-red-400 font-bold text-xs flex items-center gap-1.5 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            ĐANG ĐỨNG LỚP
          </span>

          {/* Class Switcher */}
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-100 border border-slate-700 font-bold text-base focus:ring-2 focus:ring-blue-500"
          >
            {db.classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                Lớp {cls.name} ({cls.totalStudents} HS)
              </option>
            ))}
          </select>

          <div className="hidden md:block">
            <input
              type="text"
              value={lessonTitle}
              onChange={(e) => setLessonTitle(e.target.value)}
              className="bg-transparent border-b border-slate-700 hover:border-slate-500 text-slate-200 text-sm font-medium px-2 py-0.5 focus:outline-none focus:border-blue-400 w-80"
              placeholder="Tên bài học..."
            />
          </div>
        </div>

        {/* Clocks & Controls */}
        <div className="flex items-center gap-4">
          {/* Lesson Main Clock */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700">
            <Clock className="w-4 h-4 text-blue-400" />
            <span className="font-mono text-base font-bold text-blue-400 tracking-wider">
              {formatTime(lessonSeconds)}
            </span>
            <button
              onClick={() => setIsLessonRunning(!isLessonRunning)}
              className="p-1 text-slate-400 hover:text-white transition"
              title={isLessonRunning ? "Tạm dừng" : "Tiếp tục"}
            >
              {isLessonRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* End Lesson Big Button */}
          <button
            id="btn-end-teaching-session"
            onClick={() => setShowReflectionModal(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg hover:shadow-emerald-600/20 transition flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>KẾT THÚC TIẾT</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition"
            title="Đóng chế độ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Side: Activity Timer & Random Student Tools */}
        <div className="w-full md:w-80 border-r border-slate-800/80 bg-slate-900/50 p-5 flex flex-col gap-5 overflow-y-auto">
          {/* Activity Countdown Widget */}
          <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/60 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                Bộ đếm hoạt động
              </span>
              <button
                onClick={playBeep}
                className="text-slate-400 hover:text-amber-300 p-1"
                title="Thử chuông báo"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-center py-2">
              <span
                className={`font-mono text-4xl font-black tracking-tight ${
                  activitySeconds <= 30 && activitySeconds > 0
                    ? "text-red-400 animate-pulse"
                    : activitySeconds === 0
                    ? "text-emerald-400"
                    : "text-amber-400"
                }`}
              >
                {formatTime(activitySeconds)}
              </span>
            </div>

            {/* Quick Timer Buttons */}
            <div className="grid grid-cols-4 gap-1.5 my-3">
              {[60, 180, 300, 600].map((sec) => (
                <button
                  key={sec}
                  onClick={() => {
                    setActivityTarget(sec);
                    setActivitySeconds(sec);
                    setIsActivityRunning(false);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition border ${
                    activityTarget === sec
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                      : "bg-slate-700/60 border-transparent text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  {sec / 60}p
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsActivityRunning(!isActivityRunning)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  isActivityRunning
                    ? "bg-amber-600 hover:bg-amber-500 text-white"
                    : "bg-blue-600 hover:bg-blue-500 text-white"
                }`}
              >
                {isActivityRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Bắt đầu đếm
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setIsActivityRunning(false);
                  setActivitySeconds(activityTarget);
                }}
                className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 transition"
                title="Đặt lại"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Random Student Picker Widget */}
          <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/60 shadow-lg flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Dice5 className="w-3.5 h-3.5 text-purple-400" />
                  Gọi học sinh ngẫu nhiên
                </span>
              </div>

              {pickedStudent ? (
                <div className="p-3.5 rounded-xl bg-purple-950/40 border border-purple-800/60 text-center my-2 animate-in zoom-in-95">
                  <div className="text-xs text-purple-300 font-semibold mb-0.5">
                    Học sinh được chọn:
                  </div>
                  <div className="text-lg font-black text-white">{pickedStudent.name}</div>
                  <div className="text-xs text-slate-400 mt-1">
                    Tổ {pickedStudent.groupNumber || 1} • {currentClass?.name}
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-slate-500">
                  Nhấn nút bên dưới để chọn ngẫu nhiên 1 học sinh lên bảng hoặc phát biểu.
                </div>
              )}
            </div>

            <button
              onClick={handleRollStudent}
              disabled={isRolling}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
            >
              <Dice5 className={`w-4 h-4 ${isRolling ? "animate-spin" : ""}`} />
              <span>{isRolling ? "Đang quay..." : "QUAY NGẪU NHIÊN"}</span>
            </button>
          </div>
        </div>

        {/* Center / Right: Student Grid with BIG Touch Controls */}
        <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
          {/* Sub Navigation Bar */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-slate-800 bg-slate-900/40">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTab("students")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                  tab === "students"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                }`}
              >
                Ghi nhận ý thức & Học tập
              </button>
              <button
                onClick={() => setTab("attendance")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                  tab === "attendance"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                }`}
              >
                Điểm danh nhanh 1 chạm
              </button>
            </div>

            <div className="text-xs text-slate-400">
              Sĩ số: <strong className="text-slate-100">{classStudents.length}</strong> học sinh
            </div>
          </div>

          {/* Grid Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {tab === "students" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {classStudents.map((std) => {
                  const conductSum = db.conductEvents
                    .filter((c) => c.studentId === std.id)
                    .reduce((acc, c) => acc + c.points, 0);

                  return (
                    <div
                      key={std.id}
                      className="p-4 rounded-2xl bg-slate-900 border border-slate-800/80 hover:border-slate-700 transition flex flex-col justify-between gap-3 shadow-md"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-bold text-slate-100 text-base">{std.name}</div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {std.code} • Tổ {std.groupNumber || 1}
                            {std.homeroomRole === "monitor" && " • Lớp trưởng"}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                            conductSum >= 0
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-rose-500/20 text-rose-400"
                          }`}
                        >
                          {conductSum >= 0 ? `+${conductSum}` : conductSum}đ ý thức
                        </span>
                      </div>

                      {std.learningNeeds && (
                        <div className="text-[11px] text-amber-400/90 bg-amber-950/30 px-2.5 py-1 rounded-lg border border-amber-800/30">
                          {std.learningNeeds}
                        </div>
                      )}

                      {/* Quick Buttons for Teachers Standing in Class */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                        <button
                          onClick={() => handleAddConduct(std, "reward", 1, "Hăng hái phát biểu")}
                          className="py-2.5 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-300 hover:text-white font-bold text-xs transition flex items-center justify-center gap-1.5 active:scale-95"
                        >
                          <span>+1đ Phát biểu</span>
                        </button>
                        <button
                          onClick={() => handleAddConduct(std, "reward", 2, "Bài giải xuất sắc")}
                          className="py-2.5 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600 border border-blue-500/30 text-blue-300 hover:text-white font-bold text-xs transition flex items-center justify-center gap-1.5 active:scale-95"
                        >
                          <span>+2đ Giải hay</span>
                        </button>
                        <button
                          onClick={() => handleAddConduct(std, "penalty", 1, "Mất trật tự / Chưa làm bài")}
                          className="py-2 px-3 rounded-xl bg-rose-600/10 hover:bg-rose-600/30 border border-rose-500/20 text-rose-400 hover:text-rose-200 font-medium text-xs transition col-span-2 flex items-center justify-center gap-1.5 active:scale-95"
                        >
                          <span>-1đ Nhắc nhở</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Fast Attendance Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {classStudents.map((std) => {
                  const currentStatus = attendanceMap[std.id] || "present";
                  return (
                    <div
                      key={std.id}
                      className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-slate-100 text-sm">{std.name}</div>
                        <span className="text-xs text-slate-400">Tổ {std.groupNumber || 1}</span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => handleSetAttendance(std.id, "present")}
                          className={`py-2 rounded-lg text-xs font-bold transition ${
                            currentStatus === "present"
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                          }`}
                        >
                          Có mặt
                        </button>
                        <button
                          onClick={() => handleSetAttendance(std.id, "excused_absence")}
                          className={`py-2 rounded-lg text-xs font-bold transition ${
                            currentStatus === "excused_absence"
                              ? "bg-amber-600 text-white shadow-xs"
                              : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                          }`}
                        >
                          Phép
                        </button>
                        <button
                          onClick={() => handleSetAttendance(std.id, "unexcused_absence")}
                          className={`py-2 rounded-lg text-xs font-bold transition ${
                            currentStatus === "unexcused_absence"
                              ? "bg-rose-600 text-white shadow-xs"
                              : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                          }`}
                        >
                          K.Phép
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 30-60 Seconds Post-Lesson Reflection Modal */}
      {showReflectionModal && (
        <div
          id="post-lesson-reflection-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-xl bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-slate-100 text-base">
                    Phản tư sau tiết dạy (30 - 60 giây)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Lưu trữ kinh nghiệm thực chiến vào Sổ tay nghề nghiệp
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowReflectionModal(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  1. Điều gì diễn ra hiệu quả nhất trong tiết học?
                </label>
                <input
                  type="text"
                  value={reflectionWhatWorked}
                  onChange={(e) => setReflectionWhatWorked(e.target.value)}
                  placeholder="Ví dụ: Hoạt động nhóm ghép hình 3 phút học sinh hiểu bài rất nhanh..."
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  2. Điều gì cần điều chỉnh cho tiết sau?
                </label>
                <input
                  type="text"
                  value={reflectionWhatToImprove}
                  onChange={(e) => setReflectionWhatToImprove(e.target.value)}
                  placeholder="Ví dụ: Cần dành thêm 5 phút cho học sinh luyện tập đổi dấu..."
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  3. Ý tưởng mới muốn lưu lại vào Bộ não thứ hai?
                </label>
                <input
                  type="text"
                  value={reflectionNewIdeas}
                  onChange={(e) => setReflectionNewIdeas(e.target.value)}
                  placeholder="Ví dụ: Tạo trò chơi giải ô chữ cho tiết củng cố..."
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setShowReflectionModal(false);
                  onClose();
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Bỏ qua phản tư
              </button>
              <button
                type="button"
                id="btn-confirm-save-reflection"
                onClick={handleSaveReflectionAndFinish}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-md"
              >
                <Check className="w-4 h-4" />
                <span>Lưu & Hoàn tất tiết học</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

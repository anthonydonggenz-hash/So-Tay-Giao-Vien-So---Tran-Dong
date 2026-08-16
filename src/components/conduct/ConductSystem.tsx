import React, { useState, useMemo } from "react";
import {
  Award,
  Plus,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Filter,
  Search,
  Sparkles,
  Check,
  ShieldCheck,
  TrendingUp,
  History,
} from "lucide-react";
import { FullAppDatabase, ConductEvent, RecoveryTask, Student } from "../../types";
import confetti from "canvas-confetti";

interface ConductSystemProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

export const ConductSystem: React.FC<ConductSystemProps> = ({
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(db.classes[0]?.id || "");
  const [filterType, setFilterType] = useState<"all" | "reward" | "penalty" | "recovery">("all");
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showRecoveryModal, setShowRecoveryModal] = useState<boolean>(false);
  const [selectedEventForRecovery, setSelectedEventForRecovery] = useState<ConductEvent | null>(null);

  // Form states for adding conduct
  const [targetStudentId, setTargetStudentId] = useState<string>("");
  const [eventType, setEventType] = useState<"reward" | "penalty">("reward");
  const [points, setPoints] = useState<number>(1);
  const [category, setCategory] = useState("Hăng hái phát biểu & Hỗ trợ bạn");
  const [description, setDescription] = useState("");

  // Form states for recovery task
  const [recoveryTitle, setRecoveryTitle] = useState("");
  const [recoveryDesc, setRecoveryDesc] = useState("");
  const [recoveryDueDate, setRecoveryDueDate] = useState(
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );

  const currentClass = db.classes.find((c) => c.id === selectedClassId) || db.classes[0];
  const classStudents = useMemo(() => {
    return db.students.filter((s) => s.classId === selectedClassId);
  }, [db.students, selectedClassId]);

  // Overall Statistics for current class
  const stats = useMemo(() => {
    const events = db.conductEvents.filter((c) => c.classId === selectedClassId);
    let totalReward = 0;
    let totalPenalty = 0;
    let totalRecovery = 0;

    events.forEach((ev) => {
      if (ev.type === "reward") totalReward += ev.points;
      else if (ev.type === "penalty") totalPenalty += Math.abs(ev.points);
      else if (ev.type === "recovery") totalRecovery += ev.points;
    });

    const netPoints = totalReward - totalPenalty + totalRecovery;
    return { totalReward, totalPenalty, totalRecovery, netPoints, totalEvents: events.length };
  }, [db.conductEvents, selectedClassId]);

  // Filtered Events Timeline
  const filteredEvents = useMemo(() => {
    return db.conductEvents
      .filter((ev) => ev.classId === selectedClassId)
      .filter((ev) => (filterType === "all" ? true : ev.type === filterType));
  }, [db.conductEvents, selectedClassId, filterType]);

  // Handle Add Conduct Event
  const handleAddConductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const std = db.students.find((s) => s.id === targetStudentId);
    if (!std) {
      onShowToast("Vui lòng chọn học sinh.");
      return;
    }

    const newEv: ConductEvent = {
      id: `cnd-${Date.now()}`,
      studentId: std.id,
      studentName: std.name,
      classId: selectedClassId,
      className: currentClass?.name || "",
      date: new Date().toISOString().slice(0, 10),
      type: eventType,
      points: eventType === "reward" ? points : -points,
      category,
      description: description.trim() || category,
      author: db.teacher.name,
    };

    onUpdateDb((prev) => ({
      ...prev,
      conductEvents: [newEv, ...(prev.conductEvents || [])],
      students: prev.students.map((s) =>
        s.id === std.id
          ? {
              ...s,
              lastObservedDate: new Date().toISOString().slice(0, 10),
              unobservedSessionsCount: 0,
            }
          : s
      ),
    }));

    if (eventType === "reward") {
      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      } catch {}
    }

    onShowToast(`Đã ghi nhận điểm ý thức cho ${std.name} (${eventType === "reward" ? "+" : "-"}${points} điểm)`);
    setShowAddModal(false);
    setDescription("");
  };

  // Open Recovery Task Assignment Modal
  const openAssignRecoveryModal = (ev: ConductEvent) => {
    setSelectedEventForRecovery(ev);
    setRecoveryTitle(`Nhiệm vụ rèn luyện bù: ${ev.category}`);
    setRecoveryDesc(`Hoàn thành bài tập hoặc nội dung rèn luyện để khắc phục và nhận lại ${Math.abs(ev.points)} điểm.`);
    setShowRecoveryModal(true);
  };

  // Submit Recovery Task
  const handleAssignRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventForRecovery) return;

    const newTask: RecoveryTask = {
      id: `rec-${Date.now()}`,
      studentId: selectedEventForRecovery.studentId,
      studentName: selectedEventForRecovery.studentName,
      conductEventId: selectedEventForRecovery.id,
      title: recoveryTitle,
      description: recoveryDesc,
      penaltyPoints: selectedEventForRecovery.points,
      potentialRecoveryPoints: Math.abs(selectedEventForRecovery.points),
      dueDate: recoveryDueDate,
      status: "pending",
    };

    onUpdateDb((prev) => ({
      ...prev,
      recoveryTasks: [newTask, ...(prev.recoveryTasks || [])],
    }));

    onShowToast(`Đã giao nhiệm vụ khắc phục cho ${selectedEventForRecovery.studentName}!`);
    setShowRecoveryModal(false);
  };

  // Complete Recovery Task & Add Recovery Points
  const handleCompleteRecoveryTask = (task: RecoveryTask) => {
    const recoveryEvent: ConductEvent = {
      id: `cnd-${Date.now()}`,
      studentId: task.studentId,
      studentName: task.studentName,
      classId: selectedClassId,
      className: currentClass?.name || "",
      date: new Date().toISOString().slice(0, 10),
      type: "recovery",
      points: task.potentialRecoveryPoints,
      category: "Đã khắc phục hoàn thành bù",
      description: `Hoàn thành xuất sắc: ${task.title}`,
      recoveryTaskId: task.id,
      author: db.teacher.name,
      isResolved: true,
    };

    onUpdateDb((prev) => ({
      ...prev,
      conductEvents: [recoveryEvent, ...(prev.conductEvents || [])],
      recoveryTasks: prev.recoveryTasks.map((t) =>
        t.id === task.id
          ? {
              ...t,
              status: "completed",
              completedAt: new Date().toISOString(),
              teacherComment: "Đã hoàn thành tốt và cộng điểm phục hồi.",
            }
          : t
      ),
      conductEventsResolved: prev.conductEvents.map((c) =>
        c.id === task.conductEventId ? { ...c, isResolved: true } : c
      ),
    }));

    try {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
    } catch {}

    onShowToast(`Đã xác nhận hoàn thành và cộng +${task.potentialRecoveryPoints} điểm phục hồi cho ${task.studentName}!`);
  };

  return (
    <div id="conduct-system-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-white shadow-xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Sổ điểm ý thức & Phục hồi
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tách biệt hoàn toàn với điểm học tập • Thưởng / Trừ / Phục hồi • Biến sai sót thành cơ hội rèn luyện
              </p>
            </div>
          </div>
        </div>

        {/* Quick Add Button */}
        <button
          onClick={() => {
            setTargetStudentId(classStudents[0]?.id || "");
            setShowAddModal(true);
          }}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Ghi nhận ý thức</span>
        </button>
      </div>

      {/* 4 Essential Metrics Cards (Thưởng, Trừ, Phục hồi, Điểm ròng) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Thưởng */}
        <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
              Thưởng
            </span>
            <span className="p-1 rounded-md bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
              +{stats.totalReward}
            </div>
            <div className="text-[11px] text-emerald-600/90 dark:text-emerald-400">
              Điểm ghi nhận tích cực
            </div>
          </div>
        </div>

        {/* Trừ */}
        <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider">
              Trừ (Nhắc nhở)
            </span>
            <span className="p-1 rounded-md bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-rose-700 dark:text-rose-300">
              -{stats.totalPenalty}
            </div>
            <div className="text-[11px] text-rose-600/90 dark:text-rose-400">
              Cần cơ hội khắc phục
            </div>
          </div>
        </div>

        {/* Phục hồi */}
        <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider">
              Phục hồi
            </span>
            <span className="p-1 rounded-md bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
              <RotateCcw className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-blue-700 dark:text-blue-300">
              +{stats.totalRecovery}
            </div>
            <div className="text-[11px] text-blue-600/90 dark:text-blue-400">
              Đã hoàn thành bù
            </div>
          </div>
        </div>

        {/* Điểm ròng */}
        <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Điểm ròng
            </span>
            <span className="p-1 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div
              className={`text-2xl font-black ${
                stats.netPoints >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {stats.netPoints >= 0 ? `+${stats.netPoints}` : stats.netPoints}
            </div>
            <div className="text-[11px] text-slate-500">
              Tổng kết rèn luyện lớp {currentClass?.name}
            </div>
          </div>
        </div>
      </div>

      {/* Class Switcher & Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Lớp:</span>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-amber-500"
          >
            {db.classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                Lớp {cls.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setFilterType("all")}
            className={`px-3 py-1 rounded-md transition ${
              filterType === "all"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Tất cả ({stats.totalEvents})
          </button>
          <button
            onClick={() => setFilterType("reward")}
            className={`px-3 py-1 rounded-md transition ${
              filterType === "reward"
                ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Thưởng
          </button>
          <button
            onClick={() => setFilterType("penalty")}
            className={`px-3 py-1 rounded-md transition ${
              filterType === "penalty"
                ? "bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Trừ
          </button>
          <button
            onClick={() => setFilterType("recovery")}
            className={`px-3 py-1 rounded-md transition ${
              filterType === "recovery"
                ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Phục hồi
          </button>
        </div>
      </div>

      {/* Main Two Column: Student Conduct Summary & Event Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 1 Column: Student Summary Table */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-xs">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center justify-between">
            <span>Bảng tổng kết ý thức học sinh</span>
            <span className="text-xs text-slate-400 font-normal">{classStudents.length} HS</span>
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {classStudents.map((std) => {
              const stdEvents = db.conductEvents.filter((c) => c.studentId === std.id);
              const r = stdEvents.filter((e) => e.type === "reward").reduce((a, b) => a + b.points, 0);
              const p = stdEvents.filter((e) => e.type === "penalty").reduce((a, b) => a + Math.abs(b.points), 0);
              const rec = stdEvents.filter((e) => e.type === "recovery").reduce((a, b) => a + b.points, 0);
              const net = r - p + rec;

              return (
                <div key={std.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{std.name}</div>
                    <div className="text-[11px] text-slate-400">
                      +{r} | -{p} | +{rec} phục hồi
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg font-black text-xs ${
                      net >= 0
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                        : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                    }`}
                  >
                    {net >= 0 ? `+${net}` : net}đ
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 2 Columns: Conduct Event Timeline & Recovery Tasks */}
        <div className="lg:col-span-2 space-y-4">
          {/* Ongoing Recovery Tasks Card */}
          {db.recoveryTasks && db.recoveryTasks.filter((t) => t.status === "pending").length > 0 && (
            <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-blue-600" />
                <h4 className="font-bold text-blue-900 dark:text-blue-200 text-xs uppercase tracking-wider">
                  Nhiệm vụ rèn luyện & Phục hồi đang diễn ra
                </h4>
              </div>

              <div className="space-y-2 text-xs">
                {db.recoveryTasks
                  .filter((t) => t.status === "pending")
                  .map((task) => (
                    <div
                      key={task.id}
                      className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900 flex items-center justify-between gap-3 shadow-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-slate-100">
                          {task.studentName}: {task.title}
                        </div>
                        <div className="text-slate-500 mt-0.5">
                          {task.description} • Hạn: {task.dueDate}
                        </div>
                      </div>
                      <button
                        onClick={() => handleCompleteRecoveryTask(task)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shrink-0 transition flex items-center gap-1 shadow-xs"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Xác nhận hoàn thành</span>
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Timeline Cards */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Nhật ký hành vi & Ý thức theo thời gian
            </h3>

            {filteredEvents.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Chưa có sự kiện ý thức nào theo bộ lọc đã chọn.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                          ev.type === "reward"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                            : ev.type === "penalty"
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                            : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
                        }`}
                      >
                        {ev.type === "reward"
                          ? `+${ev.points}`
                          : ev.type === "penalty"
                          ? `${ev.points}`
                          : `+${ev.points}`}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                            {ev.studentName}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            {ev.date} {ev.period ? `• Tiết ${ev.period}` : ""}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                          {ev.category}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">{ev.description}</div>
                      </div>
                    </div>

                    {/* Action: If penalty and not yet resolved -> Button to assign Recovery Task */}
                    {ev.type === "penalty" && !ev.isResolved && (
                      <button
                        onClick={() => openAssignRecoveryModal(ev)}
                        className="px-3 py-1.5 rounded-lg border border-blue-400 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-bold shrink-0 transition flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Giao việc khắc phục</span>
                      </button>
                    )}
                    {ev.isResolved && (
                      <span className="px-2.5 py-1 rounded-md bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold shrink-0 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Đã khắc phục</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Conduct Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Ghi nhận ý thức học sinh
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddConductSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Chọn học sinh
                </label>
                <select
                  value={targetStudentId}
                  onChange={(e) => setTargetStudentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {classStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Tổ {s.groupNumber || 1})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => {
                      setEventType("reward");
                      setCategory("Hăng hái phát biểu & Hỗ trợ bạn");
                    }}
                    className={`flex-1 py-2 font-bold transition ${
                      eventType === "reward"
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    + Thưởng điểm
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEventType("penalty");
                      setCategory("Chưa hoàn thành bài tập về nhà");
                    }}
                    className={`flex-1 py-2 font-bold transition ${
                      eventType === "penalty"
                        ? "bg-rose-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    - Trừ điểm
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-500 whitespace-nowrap font-medium">Số điểm:</span>
                  {[1, 2, 3].map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setPoints(pt)}
                      className={`flex-1 py-2 rounded-lg font-bold border transition ${
                        points === pt
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {pt}đ
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Hành vi / Tiêu chí
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mô tả chi tiết
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ghi chú thêm bối cảnh sự việc..."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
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
                  className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold"
                >
                  Lưu điểm ý thức
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Recovery Task Modal */}
      {showRecoveryModal && selectedEventForRecovery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  Giao nhiệm vụ khắc phục & Phục hồi điểm
                </h3>
              </div>
              <button
                onClick={() => setShowRecoveryModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignRecoverySubmit} className="space-y-3 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                Học sinh <strong>{selectedEventForRecovery.studentName}</strong> bị trừ{" "}
                <strong>{Math.abs(selectedEventForRecovery.points)} điểm</strong> vì lí do:{" "}
                <em>{selectedEventForRecovery.category}</em>.
              </p>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tên nhiệm vụ khắc phục
                </label>
                <input
                  type="text"
                  value={recoveryTitle}
                  onChange={(e) => setRecoveryTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Yêu cầu thực hiện
                </label>
                <textarea
                  rows={2}
                  value={recoveryDesc}
                  onChange={(e) => setRecoveryDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Hạn hoàn thành
                </label>
                <input
                  type="date"
                  value={recoveryDueDate}
                  onChange={(e) => setRecoveryDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowRecoveryModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  Xác nhận giao việc
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

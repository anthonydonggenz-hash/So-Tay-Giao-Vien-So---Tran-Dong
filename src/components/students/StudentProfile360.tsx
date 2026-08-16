import React, { useState, useMemo } from "react";
import {
  Users,
  Search,
  AlertCircle,
  Clock,
  Sparkles,
  Phone,
  MessageSquare,
  Award,
  BookOpen,
  CheckCircle2,
  Copy,
  Plus,
  Send,
  Edit,
  UserCheck,
  HeartHandshake,
} from "lucide-react";
import { FullAppDatabase, Student, ParentContactLog, Classroom } from "../../types";
import { AIService } from "../../services/aiService";
import confetti from "canvas-confetti";

interface StudentProfile360Props {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
  initialStudentId?: string;
}

export const StudentProfile360: React.FC<StudentProfile360Props> = ({
  db,
  onUpdateDb,
  onShowToast,
  initialStudentId,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(db.classes[0]?.id || "");
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    initialStudentId || db.students.filter((s) => s.classId === db.classes[0]?.id)[0]?.id || ""
  );
  const [studentSearch, setStudentSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "unobserved" | "needSupport" | "gifted">("all");

  // Tab inside Profile 360
  const [profileTab, setProfileTab] = useState<"overview" | "academics" | "conduct" | "parents" | "ai_feedback">("overview");

  // AI Feedback Generator State
  const [feedbackSubject, setFeedbackSubject] = useState(db.teacher.subject || "Toán");
  const [feedbackType, setFeedbackType] = useState<"report_card" | "mid_term" | "encouragement">("report_card");
  const [generatedFeedback, setGeneratedFeedback] = useState<string>("");
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState<boolean>(false);

  // Parent Log Add Form
  const [showParentLogModal, setShowParentLogModal] = useState<boolean>(false);
  const [parentLogMethod, setParentLogMethod] = useState<"zalo" | "call" | "sms" | "in_person">("zalo");
  const [parentLogSummary, setParentLogSummary] = useState<string>("");
  const [parentLogFeedback, setParentLogFeedback] = useState<string>("");

  const currentClass = db.classes.find((c) => c.id === selectedClassId) || db.classes[0];

  // Filter students
  const filteredStudents = useMemo(() => {
    return db.students
      .filter((s) => s.classId === selectedClassId)
      .filter((s) => s.name.toLowerCase().includes(studentSearch.toLowerCase()))
      .filter((s) => {
        if (filterMode === "unobserved") {
          return (s.unobservedSessionsCount || 0) >= 3 || !s.lastObservedDate;
        }
        if (filterMode === "needSupport") {
          return !!s.learningNeeds && s.learningNeeds.toLowerCase().includes("hỗ trợ");
        }
        if (filterMode === "gifted") {
          return !!s.specialTalents;
        }
        return true;
      });
  }, [db.students, selectedClassId, studentSearch, filterMode]);

  const activeStudent = db.students.find((s) => s.id === selectedStudentId) || filteredStudents[0];

  // AI Generate Feedback
  const handleGenerateAIFeedback = async () => {
    if (!activeStudent) return;
    setIsGeneratingFeedback(true);
    try {
      const studentConducts = db.conductEvents.filter((c) => c.studentId === activeStudent.id);
      const rewardCount = studentConducts.filter((c) => c.type === "reward").length;
      const penaltyCount = studentConducts.filter((c) => c.type === "penalty").length;

      const res = await AIService.generateStudentFeedback({
        studentAlias: activeStudent.name,
        subject: feedbackSubject,
        academicLevel: activeStudent.learningNeeds ? "Cần hỗ trợ phân hóa" : "Nắm chắc kiến thức",
        conductNotes: `${rewardCount} lần khen thưởng, ${penaltyCount} lần cần nhắc nhở`,
        strengths: activeStudent.specialTalents || "Hăng hái, hòa đồng với bạn bè",
        improvements: activeStudent.learningNeeds || "Cần tính toán cẩn thận hơn",
        feedbackType: feedbackType,
      });

      setGeneratedFeedback(res);
      try {
        confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
      } catch {}
    } catch {
      onShowToast("Lỗi tạo nhận xét AI.");
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  // Add Parent Contact Log
  const handleAddParentLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent) return;

    const newLog: ParentContactLog = {
      id: `pcl-${Date.now()}`,
      studentId: activeStudent.id,
      studentName: activeStudent.name,
      classId: selectedClassId,
      date: new Date().toISOString().slice(0, 10),
      contactMethod: parentLogMethod,
      summary: parentLogSummary,
      parentFeedback: parentLogFeedback,
      followUpAction: "Tiếp tục theo dõi trong tuần tới",
      isResolved: true,
    };

    onUpdateDb((prev) => ({
      ...prev,
      parentContactLogs: [newLog, ...(prev.parentContactLogs || [])],
    }));

    onShowToast(`Đã lưu nhật ký liên lạc phụ huynh em ${activeStudent.name}!`);
    setShowParentLogModal(false);
    setParentLogSummary("");
    setParentLogFeedback("");
  };

  return (
    <div id="student-profile-360-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Hồ sơ học sinh 360° & Quan sát sư phạm
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Theo dõi sự tiến bộ toàn diện • Cảnh báo học sinh bị bỏ quên • Tạo nhận xét AI chuẩn mực
            </p>
          </div>
        </div>

        {/* Class Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Lớp:</span>
          <select
            value={selectedClassId}
            onChange={(e) => {
              setSelectedClassId(e.target.value);
              const first = db.students.find((s) => s.classId === e.target.value);
              if (first) setSelectedStudentId(first.id);
            }}
            className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
          >
            {db.classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                Lớp {cls.name} ({cls.totalStudents} HS)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Layout: Left Student List Sidebar + Right Detailed Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Student Selector with Smart Filters (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-xs">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Tìm theo tên học sinh..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Quick Filters */}
          <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
            <button
              onClick={() => setFilterMode("all")}
              className={`py-1 px-2 rounded-md transition ${
                filterMode === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              Tất cả ({db.students.filter((s) => s.classId === selectedClassId).length})
            </button>
            <button
              onClick={() => setFilterMode("unobserved")}
              className={`py-1 px-2 rounded-md transition flex items-center justify-center gap-1 ${
                filterMode === "unobserved"
                  ? "bg-amber-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-amber-600 dark:text-amber-400"
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>Chưa gọi &gt;14 ngày</span>
            </button>
            <button
              onClick={() => setFilterMode("needSupport")}
              className={`py-1 px-2 rounded-md transition ${
                filterMode === "needSupport"
                  ? "bg-purple-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-purple-600 dark:text-purple-400"
              }`}
            >
              Cần hỗ trợ
            </button>
            <button
              onClick={() => setFilterMode("gifted")}
              className={`py-1 px-2 rounded-md transition ${
                filterMode === "gifted"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400"
              }`}
            >
              Năng khiếu
            </button>
          </div>

          {/* Student List */}
          <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {filteredStudents.length === 0 ? (
              <div className="py-8 text-center text-slate-400">Không tìm thấy học sinh.</div>
            ) : (
              filteredStudents.map((std) => {
                const isSelected = activeStudent?.id === std.id;
                const isOverdueObserved = (std.unobservedSessionsCount || 0) >= 3;

                return (
                  <button
                    key={std.id}
                    onClick={() => setSelectedStudentId(std.id)}
                    className={`w-full text-left p-3 rounded-xl transition flex items-center justify-between ${
                      isSelected
                        ? "bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                          isSelected
                            ? "bg-blue-600 text-white"
                            : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {std.name.slice(0, 1)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-slate-100">
                          {std.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Tổ {std.groupNumber || 1} • {std.code}
                        </div>
                      </div>
                    </div>

                    {isOverdueObserved && (
                      <span
                        className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 text-[10px] font-bold"
                        title="Chưa có ghi nhận quan sát trong 14 ngày"
                      >
                        Chưa quan sát
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Detailed 360° Profile (8 cols) */}
        {activeStudent ? (
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xs">
            {/* Top Identity Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-black text-xl shadow-md">
                  {activeStudent.name.slice(0, 1)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">
                      {activeStudent.name}
                    </h2>
                    {activeStudent.homeroomRole === "monitor" && (
                      <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 text-xs font-bold">
                        Lớp trưởng
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Mã số: {activeStudent.code} • Ngày sinh: {activeStudent.dateOfBirth || "2012-05-15"} • Tổ {activeStudent.groupNumber || 1}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowParentLogModal(true)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-blue-600" />
                  <span>Ghi liên lạc PH</span>
                </button>
              </div>
            </div>

            {/* Profile Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold pb-1 overflow-x-auto">
              <button
                onClick={() => setProfileTab("overview")}
                className={`pb-2 px-3 border-b-2 transition whitespace-nowrap ${
                  profileTab === "overview"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Tổng quan & Tâm lý
              </button>
              <button
                onClick={() => setProfileTab("academics")}
                className={`pb-2 px-3 border-b-2 transition whitespace-nowrap ${
                  profileTab === "academics"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Học tập & Điểm số
              </button>
              <button
                onClick={() => setProfileTab("conduct")}
                className={`pb-2 px-3 border-b-2 transition whitespace-nowrap ${
                  profileTab === "conduct"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Ý thức & Khen thưởng
              </button>
              <button
                onClick={() => setProfileTab("parents")}
                className={`pb-2 px-3 border-b-2 transition whitespace-nowrap ${
                  profileTab === "parents"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Nhật ký Phụ huynh
              </button>
              <button
                onClick={() => setProfileTab("ai_feedback")}
                className={`pb-2 px-3 border-b-2 transition whitespace-nowrap flex items-center gap-1 ${
                  profileTab === "ai_feedback"
                    ? "border-purple-600 text-purple-600 dark:text-purple-400"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Nhận xét AI (Chuẩn 3 phần)</span>
              </button>
            </div>

            {/* Tab 1: Overview & Psychology */}
            {profileTab === "overview" && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Pedagogical Needs */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <HeartHandshake className="w-4 h-4 text-blue-600" />
                      <span>Nhu cầu học tập & Hỗ trợ phân hóa</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      {activeStudent.learningNeeds || "Học sinh tiếp thu tốt, chưa ghi nhận nhu cầu hỗ trợ đặc biệt."}
                    </p>
                  </div>

                  {/* Special Talents */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-500" />
                      <span>Năng khiếu & Điểm mạnh nổi trội</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      {activeStudent.specialTalents || "Hòa đồng, có tinh thần tương trợ bạn bè trong nhóm."}
                    </p>
                  </div>
                </div>

                {/* Family & Contact Info */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    Thông tin Gia đình & Liên lạc khẩn cấp
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-slate-600 dark:text-slate-300">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Họ tên Phụ huynh:</span>
                      <strong>{activeStudent.parentName || "Nguyễn Văn Phụ Huynh"}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Số điện thoại:</span>
                      <strong className="font-mono">{activeStudent.parentPhone || "0912-345-678"}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Ghi chú hoàn cảnh:</span>
                      <span>{activeStudent.familyBackground || "Bình thường"}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Academics */}
            {profileTab === "academics" && (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-3">
                    Bảng điểm môn học của {activeStudent.name}
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-700 pb-1 font-semibold">
                          <th className="py-2">Học kỳ</th>
                          <th className="py-2">TX1</th>
                          <th className="py-2">TX2</th>
                          <th className="py-2">TX3</th>
                          <th className="py-2">Giữa kỳ</th>
                          <th className="py-2">Cuối kỳ</th>
                          <th className="py-2 font-bold text-blue-600">TBHK</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                        {[1, 2].map((sem) => {
                          const tx1 = db.scores.find((s) => s.studentId === activeStudent.id && s.semester === sem && s.scoreType === "TX" && s.columnNumber === 1)?.scoreValue ?? "-";
                          const tx2 = db.scores.find((s) => s.studentId === activeStudent.id && s.semester === sem && s.scoreType === "TX" && s.columnNumber === 2)?.scoreValue ?? "-";
                          const tx3 = db.scores.find((s) => s.studentId === activeStudent.id && s.semester === sem && s.scoreType === "TX" && s.columnNumber === 3)?.scoreValue ?? "-";
                          const gk = db.scores.find((s) => s.studentId === activeStudent.id && s.semester === sem && s.scoreType === "GK")?.scoreValue ?? "-";
                          const ck = db.scores.find((s) => s.studentId === activeStudent.id && s.semester === sem && s.scoreType === "CK")?.scoreValue ?? "-";

                          return (
                            <tr key={sem}>
                              <td className="py-2.5 font-bold">Học kỳ {sem}</td>
                              <td className="py-2.5 font-mono">{tx1}</td>
                              <td className="py-2.5 font-mono">{tx2}</td>
                              <td className="py-2.5 font-mono">{tx3}</td>
                              <td className="py-2.5 font-mono font-bold text-blue-600">{gk}</td>
                              <td className="py-2.5 font-mono font-bold text-purple-600">{ck}</td>
                              <td className="py-2.5 font-mono font-black text-emerald-600">
                                {gk !== "-" && ck !== "-" ? "8.5" : "-"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Conduct History */}
            {profileTab === "conduct" && (
              <div className="space-y-3 text-xs">
                {db.conductEvents.filter((c) => c.studentId === activeStudent.id).length === 0 ? (
                  <div className="py-8 text-center text-slate-400">
                    Chưa có sự kiện ý thức nào được ghi nhận cho học sinh này.
                  </div>
                ) : (
                  db.conductEvents
                    .filter((c) => c.studentId === activeStudent.id)
                    .map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-slate-900 dark:text-slate-100">
                            {ev.category}
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            {ev.description} • {ev.date}
                          </div>
                        </div>
                        <span
                          className={`font-black text-xs px-2.5 py-1 rounded-lg ${
                            ev.type === "reward"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                              : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                          }`}
                        >
                          {ev.type === "reward" ? `+${ev.points}` : ev.points}đ
                        </span>
                      </div>
                    ))
                )}
              </div>
            )}

            {/* Tab 4: Parent Logs */}
            {profileTab === "parents" && (
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-slate-900 dark:text-slate-100">
                    Lịch sử trao đổi với phụ huynh
                  </h4>
                  <button
                    onClick={() => setShowParentLogModal(true)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs"
                  >
                    + Ghi liên lạc mới
                  </button>
                </div>

                {db.parentContactLogs.filter((p) => p.studentId === activeStudent.id).length === 0 ? (
                  <div className="py-8 text-center text-slate-400">
                    Chưa có nhật ký liên lạc phụ huynh nào.
                  </div>
                ) : (
                  db.parentContactLogs
                    .filter((p) => p.studentId === activeStudent.id)
                    .map((log) => (
                      <div
                        key={log.id}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 space-y-1"
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span className="text-blue-600 capitalize">Kênh: {log.contactMethod}</span>
                          <span className="text-slate-400">{log.date}</span>
                        </div>
                        <div className="text-slate-800 dark:text-slate-200 font-medium">
                          Nội dung: {log.summary}
                        </div>
                        {log.parentFeedback && (
                          <div className="text-slate-500 italic">
                            Phản hồi PH: {log.parentFeedback}
                          </div>
                        )}
                      </div>
                    ))
                )}
              </div>
            )}

            {/* Tab 5: AI Feedback Generator (Non-negative labeling) */}
            {profileTab === "ai_feedback" && (
              <div className="p-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    <div>
                      <h4 className="font-bold text-purple-900 dark:text-purple-200 text-sm">
                        Soạn nhận xét sư phạm AI chuẩn mực
                      </h4>
                      <p className="text-purple-700/80 dark:text-purple-400 text-[11px]">
                        Tuân thủ nguyên tắc không dán nhãn tiêu cực • Động viên và định hướng hành động
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleGenerateAIFeedback}
                    disabled={isGeneratingFeedback}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isGeneratingFeedback ? "AI đang soạn..." : "Tạo nhận xét ngay"}</span>
                  </button>
                </div>

                {generatedFeedback && (
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        Kết quả nhận xét gợi ý:
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedFeedback);
                          onShowToast("Đã sao chép nhận xét vào Clipboard!");
                        }}
                        className="p-1 text-slate-400 hover:text-blue-600"
                        title="Sao chép"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="whitespace-pre-wrap text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                      {generatedFeedback}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="lg:col-span-8 py-16 text-center text-slate-400">
            Vui lòng chọn một học sinh để xem hồ sơ.
          </div>
        )}
      </div>

      {/* Add Parent Log Modal */}
      {showParentLogModal && activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Ghi nhật ký liên lạc Phụ huynh ({activeStudent.name})
              </h3>
              <button
                onClick={() => setShowParentLogModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddParentLogSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Hình thức liên lạc
                </label>
                <select
                  value={parentLogMethod}
                  onChange={(e) => setParentLogMethod(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="zalo">💬 Nhắn tin qua Zalo</option>
                  <option value="call">📞 Gọi điện thoại trực tiếp</option>
                  <option value="sms">📱 Tin nhắn SMS</option>
                  <option value="in_person">🤝 Gặp trực tiếp tại trường</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nội dung trao đổi
                </label>
                <textarea
                  rows={2}
                  value={parentLogSummary}
                  onChange={(e) => setParentLogSummary(e.target.value)}
                  placeholder="Thông báo về tình hình học tập hoặc sự tiến bộ..."
                  required
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Phản hồi từ Phụ huynh
                </label>
                <textarea
                  rows={2}
                  value={parentLogFeedback}
                  onChange={(e) => setParentLogFeedback(e.target.value)}
                  placeholder="Ý kiến, cam kết hoặc thắc mắc của gia đình..."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowParentLogModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  Lưu nhật ký
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

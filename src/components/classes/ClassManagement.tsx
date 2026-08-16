import React, { useState } from "react";
import {
  Users,
  Grid,
  List,
  Plus,
  Edit2,
  Trash2,
  Download,
  Award,
  Clock,
  Shuffle,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { FullAppDatabase, Classroom, Student } from "../../types";
import confetti from "canvas-confetti";

interface ClassManagementProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
  onNavigateToStudent: (studentId: string) => void;
  initialClassId?: string;
}

export const ClassManagement: React.FC<ClassManagementProps> = ({
  db,
  onUpdateDb,
  onShowToast,
  onNavigateToStudent,
  initialClassId,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(
    initialClassId || db.classes[0]?.id || ""
  );
  const [viewMode, setViewMode] = useState<"list" | "seating">("list");
  const [showAddStudentModal, setShowAddStudentModal] = useState<boolean>(false);

  // New Student Form States
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newGroup, setNewGroup] = useState(1);
  const [newNeeds, setNewNeeds] = useState("");
  const [newTalents, setNewTalents] = useState("");
  const [newParentName, setNewParentName] = useState("");
  const [newParentPhone, setNewParentPhone] = useState("");

  const currentClass = db.classes.find((c) => c.id === selectedClassId) || db.classes[0];
  const students = db.students.filter((s) => s.classId === selectedClassId);

  // Add new student submit
  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      onShowToast("Vui lòng nhập họ và tên học sinh.");
      return;
    }

    const newStd: Student = {
      id: `std-${Date.now()}`,
      classId: selectedClassId,
      code: newCode.trim() || `HS${Math.floor(1000 + Math.random() * 9000)}`,
      name: newName.trim(),
      gender: "male",
      birthDate: "2012-01-01",
      groupNumber: newGroup,
      parentName: newParentName.trim() || "Phụ huynh",
      parentPhone: newParentPhone.trim() || "0912-000-000",
      learningNeeds: newNeeds.trim() || undefined,
      unobservedSessionsCount: 0,
    };

    onUpdateDb((prev) => ({
      ...prev,
      students: [...prev.students, newStd],
      classes: prev.classes.map((c) =>
        c.id === selectedClassId ? { ...c, totalStudents: c.totalStudents + 1 } : c
      ),
    }));

    onShowToast(`Đã thêm học sinh ${newName} vào lớp ${currentClass?.name}!`);
    setShowAddStudentModal(false);
    setNewName("");
    setNewCode("");
    setNewNeeds("");
    setNewTalents("");
  };

  // Shuffle Seating Arrangement
  const handleShuffleSeating = () => {
    const shuffled = [...students].sort(() => Math.random() - 0.5);
    const updatedStudents = db.students.map((s) => {
      if (s.classId !== selectedClassId) return s;
      const idx = shuffled.findIndex((sh) => sh.id === s.id);
      const row = Math.floor(idx / 4) + 1;
      const col = (idx % 4) + 1;
      return { ...s, seatRow: row, seatColumn: col };
    });

    onUpdateDb((prev) => ({
      ...prev,
      students: updatedStudents,
    }));

    try {
      confetti({ particleCount: 40, spread: 60 });
    } catch {}

    onShowToast("Đã hoán đổi sơ đồ chỗ ngồi thông minh!");
  };

  return (
    <div id="class-management-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Quản lý Lớp học & Sơ đồ Chỗ ngồi
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Danh sách lớp • Phân tổ • Sơ đồ lớp tương tác • Bầu ban cán sự
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddStudentModal(true)}
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm học sinh</span>
          </button>
        </div>
      </div>

      {/* Class Selector Tabs & View Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {db.classes.map((cls) => (
            <button
              key={cls.id}
              onClick={() => setSelectedClassId(cls.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                selectedClassId === cls.id
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
              }`}
            >
              <span>Lớp {cls.name}</span>
              <span className="text-[10px] opacity-80">({cls.totalStudents} HS)</span>
              {cls.isHomeroom && <span className="w-2 h-2 rounded-full bg-amber-400"></span>}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-0.5 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 py-1 rounded-md transition flex items-center gap-1 ${
              viewMode === "list"
                ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Danh sách</span>
          </button>
          <button
            onClick={() => setViewMode("seating")}
            className={`px-3 py-1 rounded-md transition flex items-center gap-1 ${
              viewMode === "seating"
                ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Sơ đồ lớp</span>
          </button>
        </div>
      </div>

      {/* View Mode 1: List View */}
      {viewMode === "list" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 font-bold select-none">
                  <th className="py-3 px-3 w-12 text-center">STT</th>
                  <th className="py-3 px-3 w-24">Mã HS</th>
                  <th className="py-3 px-4 w-48">Họ và tên</th>
                  <th className="py-3 px-3 w-20 text-center">Tổ</th>
                  <th className="py-3 px-4">Đặc điểm / Nhu cầu sư phạm</th>
                  <th className="py-3 px-4">Phụ huynh liên lạc</th>
                  <th className="py-3 px-3 w-28 text-center">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {students.map((std, idx) => (
                  <tr
                    key={std.id}
                    className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition group"
                  >
                    <td className="py-3 px-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="py-3 px-3 font-mono text-slate-500">{std.code}</td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">
                      <div className="flex items-center gap-2">
                        <span>{std.name}</span>
                        {std.homeroomRole === "monitor" && (
                          <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 text-[10px] font-bold">
                            Lớp trưởng
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center font-semibold">Tổ {std.groupNumber || 1}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {std.learningNeeds || std.specialTalents ? (
                        <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                          {std.learningNeeds || std.specialTalents}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Bình thường</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 text-[11px]">
                      <div>{std.parentName}</div>
                      <div className="font-mono text-slate-400">{std.parentPhone}</div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onNavigateToStudent(std.id)}
                        className="px-3 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold transition"
                      >
                        Hồ sơ 360°
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Mode 2: Interactive Seating Arrangement (Sơ đồ lớp học 4 dãy bàn) */}
      {viewMode === "seating" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Bục giảng & Bảng đen ở phía trên • Kéo hoặc hoán đổi vị trí học sinh
            </div>
            <button
              onClick={handleShuffleSeating}
              className="px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Xáo trộn vị trí ngẫu nhiên</span>
            </button>
          </div>

          {/* Teacher's Podium */}
          <div className="w-72 mx-auto py-2 rounded-xl bg-slate-800 text-white text-center font-bold text-xs uppercase tracking-wider shadow-md">
            BỤC GIẢNG & BẢNG ĐEN
          </div>

          {/* Seating Grid (4 Columns of Desks) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
            {students.map((std, idx) => (
              <div
                key={std.id}
                onClick={() => onNavigateToStudent(std.id)}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 shadow-xs hover:shadow-md transition cursor-pointer flex flex-col justify-between h-28 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400">Bàn {idx + 1}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    Tổ {std.groupNumber || 1}
                  </span>
                </div>
                <div className="text-center font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 text-sm">
                  {std.name}
                </div>
                <div className="text-[10px] text-center text-slate-400">{std.code}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Thêm học sinh mới (Lớp {currentClass?.name})
              </h3>
              <button
                onClick={() => setShowAddStudentModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddStudentSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Họ và tên học sinh
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="VD: Nguyễn Hoàng Long"
                  required
                  autoFocus
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mã học sinh
                  </label>
                  <input
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="VD: HS024"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phân tổ
                  </label>
                  <select
                    value={newGroup}
                    onChange={(e) => setNewGroup(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value={1}>Tổ 1</option>
                    <option value={2}>Tổ 2</option>
                    <option value={3}>Tổ 3</option>
                    <option value={4}>Tổ 4</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Đặc điểm / Nhu cầu hỗ trợ đặc biệt (Không bắt buộc)
                </label>
                <input
                  type="text"
                  value={newNeeds}
                  onChange={(e) => setNewNeeds(e.target.value)}
                  placeholder="VD: Cần hỗ trợ hình học không gian..."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tên Phụ huynh
                  </label>
                  <input
                    type="text"
                    value={newParentName}
                    onChange={(e) => setNewParentName(e.target.value)}
                    placeholder="VD: Ông Nguyễn Văn B"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    SĐT Phụ huynh
                  </label>
                  <input
                    type="text"
                    value={newParentPhone}
                    onChange={(e) => setNewParentPhone(e.target.value)}
                    placeholder="VD: 0912-345-678"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  Lưu học sinh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

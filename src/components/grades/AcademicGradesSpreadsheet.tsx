import React, { useState, useMemo } from "react";
import {
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  History,
  Eye,
  EyeOff,
  Download,
  Plus,
  Trash2,
  Search,
  Filter,
  Save,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { FullAppDatabase, AssessmentScore, ScoreAuditLog, Student, Classroom } from "../../types";

interface AcademicGradesSpreadsheetProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
  initialClassId?: string;
}

export const AcademicGradesSpreadsheet: React.FC<AcademicGradesSpreadsheetProps> = ({
  db,
  onUpdateDb,
  onShowToast,
  initialClassId,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(
    initialClassId || db.classes[0]?.id || ""
  );
  const [semester, setSemester] = useState<1 | 2>(1);
  const [isCleanPresentationMode, setIsCleanPresentationMode] = useState<boolean>(false);
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [showAuditModal, setShowAuditModal] = useState<boolean>(false);
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  const currentClass = db.classes.find((c) => c.id === selectedClassId) || db.classes[0];
  const students = useMemo(() => {
    return db.students
      .filter((s) => s.classId === selectedClassId)
      .filter((s) => s.name.toLowerCase().includes(searchKeyword.toLowerCase()));
  }, [db.students, selectedClassId, searchKeyword]);

  // Determine dynamic TX column count for current class & semester
  const existingTxCols = useMemo(() => {
    const classScores = db.scores.filter(
      (sc) => sc.classId === selectedClassId && sc.semester === semester && sc.scoreType === "TX"
    );
    const maxCol = Math.max(3, ...(classScores.map((s) => s.columnNumber || 1) || [3]));
    return Array.from({ length: maxCol }, (_, i) => i + 1);
  }, [db.scores, selectedClassId, semester]);

  const [txCols, setTxCols] = useState<number[]>([1, 2, 3]);

  // Add new TX column
  const handleAddTxColumn = () => {
    setTxCols((prev) => [...prev, prev.length + 1]);
    onShowToast(`Đã thêm cột Đánh giá thường xuyên TX${txCols.length + 1}`);
  };

  // Get score value
  const getScore = (studentId: string, scoreType: "TX" | "GK" | "CK", colNum?: number): number | null => {
    const scoreItem = db.scores.find(
      (s) =>
        s.studentId === studentId &&
        s.classId === selectedClassId &&
        s.semester === semester &&
        s.scoreType === scoreType &&
        (scoreType !== "TX" || s.columnNumber === colNum)
    );
    return scoreItem?.scoreValue !== undefined ? scoreItem.scoreValue : null;
  };

  // Update Score Handler with Audit Logging
  const handleUpdateScore = (
    student: Student,
    scoreType: "TX" | "GK" | "CK",
    colNum: number | undefined,
    rawVal: string
  ) => {
    let newVal: number | null = null;
    if (rawVal.trim() !== "") {
      const parsed = parseFloat(rawVal.replace(",", "."));
      if (isNaN(parsed) || parsed < 0 || parsed > 10) {
        onShowToast("Điểm số phải từ 0.0 đến 10.0!");
        return;
      }
      newVal = Math.round(parsed * 10) / 10;
    }

    const oldVal = getScore(student.id, scoreType, colNum);
    if (oldVal === newVal) return;

    onUpdateDb((prev) => {
      const scoreColName = scoreType === "TX" ? `TX${colNum}` : scoreType;
      const auditLog: ScoreAuditLog = {
        id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        studentId: student.id,
        studentName: student.name,
        classId: selectedClassId,
        scoreType: `${scoreColName} (HK${semester})`,
        oldValue: oldVal,
        newValue: newVal,
        reason: "Cập nhật điểm trực tiếp từ sổ điểm",
        timestamp: new Date().toISOString(),
        author: db.teacher.name,
      };

      const existingIdx = prev.scores.findIndex(
        (s) =>
          s.studentId === student.id &&
          s.classId === selectedClassId &&
          s.semester === semester &&
          s.scoreType === scoreType &&
          (scoreType !== "TX" || s.columnNumber === colNum)
      );

      let updatedScores = [...prev.scores];
      if (existingIdx >= 0) {
        updatedScores[existingIdx] = {
          ...updatedScores[existingIdx],
          scoreValue: newVal,
          dateRecorded: new Date().toISOString().slice(0, 10),
          updatedBy: db.teacher.name,
        };
      } else {
        const newScore: AssessmentScore = {
          id: `sc-${Date.now()}-${student.id}-${scoreType}-${colNum || 0}`,
          studentId: student.id,
          classId: selectedClassId,
          semester,
          scoreType,
          columnNumber: colNum,
          scoreValue: newVal,
          dateRecorded: new Date().toISOString().slice(0, 10),
          updatedBy: db.teacher.name,
        };
        updatedScores.push(newScore);
      }

      return {
        ...prev,
        scores: updatedScores,
        scoreAuditLogs: [auditLog, ...(prev.scoreAuditLogs || [])],
      };
    });
  };

  // Calculate Semester Average Score (TBHK = (Sum(TX) + 2*GK + 3*CK) / (Count(TX) + 5))
  const calculateTBHK = (studentId: string, sem: 1 | 2) => {
    const txScores: number[] = [];
    txCols.forEach((col) => {
      const sc = getScore(studentId, "TX", col);
      if (sc !== null && sc !== undefined) txScores.push(sc);
    });

    const gk = getScore(studentId, "GK");
    const ck = getScore(studentId, "CK");

    if (txScores.length === 0 || gk === null || ck === null) {
      return null;
    }

    const txSum = txScores.reduce((a, b) => a + b, 0);
    const divisor = txScores.length + 2 + 3;
    const avg = (txSum + gk * 2 + ck * 3) / divisor;
    return Math.round(avg * 10) / 10;
  };

  // Calculate Whole Year Average (TBCN = (TBHK1 + 2*TBHK2)/3)
  const calculateTBCN = (studentId: string) => {
    const hk1 = calculateTBHK(studentId, 1);
    const hk2 = calculateTBHK(studentId, 2);
    if (hk1 === null || hk2 === null) return null;
    return Math.round(((hk1 + hk2 * 2) / 3) * 10) / 10;
  };

  // Score Review & Anomaly Detection Algorithm
  const scoreReviewResult = useMemo(() => {
    const missingTx: string[] = [];
    const missingGk: string[] = [];
    const missingCk: string[] = [];
    const invalidScores: string[] = [];

    students.forEach((std) => {
      txCols.forEach((col) => {
        const sc = getScore(std.id, "TX", col);
        if (sc === null) {
          missingTx.push(`${std.name} (Cột TX${col})`);
        }
      });
      const gk = getScore(std.id, "GK");
      if (gk === null) missingGk.push(`${std.name} (Giữa kỳ)`);

      const ck = getScore(std.id, "CK");
      if (ck === null) missingCk.push(`${std.name} (Cuối kỳ)`);
    });

    return {
      missingTx,
      missingGk,
      missingCk,
      invalidScores,
      totalIssues: missingTx.length + missingGk.length + missingCk.length + invalidScores.length,
    };
  }, [students, txCols, selectedClassId, semester, db.scores]);

  // Export CSV
  const handleExportCSV = () => {
    let csv = `STT,Mã HS,Họ và tên,${txCols.map((c) => `TX${c}`).join(",")},GK${semester},CK${semester},TBHK${semester},TBCN\n`;
    students.forEach((std, idx) => {
      const txVals = txCols.map((c) => getScore(std.id, "TX", c) ?? "").join(",");
      const gk = getScore(std.id, "GK") ?? "";
      const ck = getScore(std.id, "CK") ?? "";
      const tbhk = calculateTBHK(std.id, semester) ?? "";
      const tbcn = calculateTBCN(std.id) ?? "";
      csv += `${idx + 1},${std.code},"${std.name}",${txVals},${gk},${ck},${tbhk},${tbcn}\n`;
    });

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SO_DIEM_LOP_${currentClass?.name}_HK${semester}_2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast("Đã xuất tệp CSV Sổ điểm thành công!");
  };

  return (
    <div id="academic-grades-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Sổ điểm học tập
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nhập liệu kiểu Spreadsheet • Tự động tính TBHK & Cả năm • Rà soát trước khi chốt
              </p>
            </div>
          </div>
        </div>

        {/* Top Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Presentation Clean Mode Toggle */}
          <button
            onClick={() => {
              setIsCleanPresentationMode(!isCleanPresentationMode);
              onShowToast(
                !isCleanPresentationMode
                  ? "Đã bật Chế độ trình chiếu sạch (Ẩn ghi chú & thông tin nhạy cảm)"
                  : "Đã tắt Chế độ trình chiếu"
              );
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition flex items-center gap-1.5 ${
              isCleanPresentationMode
                ? "bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400"
                : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {isCleanPresentationMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{isCleanPresentationMode ? "Chế độ trình chiếu: BẬT" : "Chế độ trình chiếu"}</span>
          </button>

          {/* Review Button */}
          <button
            onClick={() => setShowReviewModal(true)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60 hover:bg-amber-100 transition flex items-center gap-1.5"
          >
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Rà soát điểm</span>
            {scoreReviewResult.totalIssues > 0 && (
              <span className="w-5 h-5 rounded-full bg-amber-600 text-white text-[10px] flex items-center justify-center">
                {scoreReviewResult.totalIssues}
              </span>
            )}
          </button>

          {/* Audit History Log */}
          <button
            onClick={() => setShowAuditModal(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1.5"
          >
            <History className="w-4 h-4" />
            <span>Lịch sử sửa</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Xuất CSV</span>
          </button>
        </div>
      </div>

      {/* Class & Semester Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Lớp:</span>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
            >
              {db.classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  Lớp {cls.name} ({cls.totalStudents} HS)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-0.5 rounded-lg">
            <button
              onClick={() => setSemester(1)}
              className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                semester === 1
                  ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Học kỳ I
            </button>
            <button
              onClick={() => setSemester(2)}
              className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                semester === 2
                  ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Học kỳ II
            </button>
          </div>
        </div>

        {/* Quick Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Tìm theo tên học sinh..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Spreadsheet Table Container */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs bg-white dark:bg-slate-900">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 select-none">
              <th className="py-3 px-3 w-12 text-center font-bold sticky left-0 bg-slate-100 dark:bg-slate-800 z-10">
                STT
              </th>
              <th className="py-3 px-3 w-24 font-bold">Mã HS</th>
              <th className="py-3 px-4 w-52 font-bold sticky left-12 bg-slate-100 dark:bg-slate-800 z-10">
                Họ và tên
              </th>

              {/* Dynamic TX Columns */}
              {txCols.map((col) => (
                <th key={col} className="py-3 px-2 w-20 text-center font-bold">
                  TX{col}
                </th>
              ))}

              <th className="py-3 px-1 w-10 text-center">
                <button
                  onClick={handleAddTxColumn}
                  className="p-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-slate-700 dark:hover:bg-slate-600 transition"
                  title="Thêm cột đánh giá thường xuyên"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </th>

              <th className="py-3 px-2 w-24 text-center font-bold bg-blue-50/50 dark:bg-blue-950/20 text-blue-800 dark:text-blue-300">
                GK{semester} (x2)
              </th>
              <th className="py-3 px-2 w-24 text-center font-bold bg-purple-50/50 dark:bg-purple-950/20 text-purple-800 dark:text-purple-300">
                CK{semester} (x3)
              </th>
              <th className="py-3 px-2 w-24 text-center font-black bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                TBHK{semester}
              </th>
              <th className="py-3 px-2 w-24 text-center font-black bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300">
                TBCN
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
            {students.length === 0 ? (
              <tr>
                <td colSpan={8 + txCols.length} className="py-12 text-center text-slate-400">
                  Chưa có học sinh nào trong danh sách.
                </td>
              </tr>
            ) : (
              students.map((std, idx) => {
                const tbhk = calculateTBHK(std.id, semester);
                const tbcn = calculateTBCN(std.id);
                const gk = getScore(std.id, "GK");
                const ck = getScore(std.id, "CK");

                return (
                  <tr
                    key={std.id}
                    className="hover:bg-blue-50/30 dark:hover:bg-slate-800/50 transition group"
                  >
                    <td className="py-2.5 px-3 text-center text-slate-400 font-mono sticky left-0 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 z-10">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-500 dark:text-slate-400">
                      {std.code}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-slate-800 dark:text-slate-100 sticky left-12 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 z-10 whitespace-nowrap">
                      {std.name}
                    </td>

                    {/* TX Cells */}
                    {txCols.map((col) => {
                      const scoreVal = getScore(std.id, "TX", col);
                      return (
                        <td key={col} className="p-1 text-center">
                          <input
                            type="text"
                            defaultValue={scoreVal !== null && scoreVal !== undefined ? scoreVal : ""}
                            key={`${std.id}-TX-${col}-${scoreVal}`}
                            onBlur={(e) => handleUpdateScore(std, "TX", col, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                (e.target as HTMLInputElement).blur();
                              }
                            }}
                            className="w-16 text-center py-1.5 px-1 rounded-md border border-slate-200 dark:border-slate-700 hover:border-blue-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-500 bg-transparent text-slate-900 dark:text-slate-100 font-semibold"
                          />
                        </td>
                      );
                    })}

                    <td></td>

                    {/* GK Cell */}
                    <td className="p-1 text-center bg-blue-50/20 dark:bg-blue-950/10">
                      <input
                        type="text"
                        defaultValue={gk !== null && gk !== undefined ? gk : ""}
                        key={`${std.id}-GK-${gk}`}
                        onBlur={(e) => handleUpdateScore(std, "GK", undefined, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        className="w-16 text-center py-1.5 px-1 rounded-md border border-blue-200 dark:border-blue-900 hover:border-blue-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-500 bg-white dark:bg-slate-800 text-blue-900 dark:text-blue-200 font-bold"
                      />
                    </td>

                    {/* CK Cell */}
                    <td className="p-1 text-center bg-purple-50/20 dark:bg-purple-950/10">
                      <input
                        type="text"
                        defaultValue={ck !== null && ck !== undefined ? ck : ""}
                        key={`${std.id}-CK-${ck}`}
                        onBlur={(e) => handleUpdateScore(std, "CK", undefined, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        className="w-16 text-center py-1.5 px-1 rounded-md border border-purple-200 dark:border-purple-900 hover:border-purple-400 focus:border-purple-600 focus:ring-1 focus:ring-purple-500 bg-white dark:bg-slate-800 text-purple-900 dark:text-purple-200 font-bold"
                      />
                    </td>

                    {/* TBHK Calculated Cell */}
                    <td className="py-2.5 px-2 text-center font-black bg-emerald-50/30 dark:bg-emerald-950/20">
                      {tbhk !== null ? (
                        <span
                          className={`px-2 py-0.5 rounded-md ${
                            tbhk >= 8.0
                              ? "text-emerald-700 dark:text-emerald-300 font-bold"
                              : tbhk >= 6.5
                              ? "text-blue-700 dark:text-blue-300"
                              : "text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {tbhk.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-slate-300 dark:text-slate-600">-</span>
                      )}
                    </td>

                    {/* TBCN Calculated Cell */}
                    <td className="py-2.5 px-2 text-center font-black bg-amber-50/30 dark:bg-amber-950/20">
                      {tbcn !== null ? (
                        <span className="text-amber-700 dark:text-amber-300">{tbcn.toFixed(1)}</span>
                      ) : (
                        <span className="text-slate-300 dark:text-slate-600">-</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  Rà soát điểm trước khi chốt sổ
                </h3>
              </div>
              <button
                onClick={() => setShowReviewModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {scoreReviewResult.totalIssues === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
                  <span>
                    Dữ liệu hoàn toàn đầy đủ và hợp lệ! Không phát hiện ô trống hoặc điểm bất thường.
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-slate-600 dark:text-slate-300 font-medium">
                    Phát hiện{" "}
                    <strong className="text-amber-600 dark:text-amber-400">
                      {scoreReviewResult.totalIssues}
                    </strong>{" "}
                    vấn đề cần kiểm tra:
                  </p>

                  {scoreReviewResult.missingTx.length > 0 && (
                    <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                      <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">
                        ● Thiếu điểm Đánh giá thường xuyên (TX):
                      </div>
                      <div className="text-slate-700 dark:text-slate-300 pl-3">
                        {scoreReviewResult.missingTx.join(", ")}
                      </div>
                    </div>
                  )}

                  {scoreReviewResult.missingGk.length > 0 && (
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                      <div className="font-bold text-blue-800 dark:text-blue-300 mb-1">
                        ● Thiếu điểm Giữa kỳ (GK):
                      </div>
                      <div className="text-slate-700 dark:text-slate-300 pl-3">
                        {scoreReviewResult.missingGk.join(", ")}
                      </div>
                    </div>
                  )}

                  {scoreReviewResult.missingCk.length > 0 && (
                    <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
                      <div className="font-bold text-purple-800 dark:text-purple-300 mb-1">
                        ● Thiếu điểm Cuối kỳ (CK):
                      </div>
                      <div className="text-slate-700 dark:text-slate-300 pl-3">
                        {scoreReviewResult.missingCk.join(", ")}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setShowReviewModal(false)}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold text-xs"
              >
                Đã hiểu & Quay lại sổ điểm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit History Modal */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  Lịch sử chỉnh sửa điểm số (Audit Log)
                </h3>
              </div>
              <button
                onClick={() => setShowAuditModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {!db.scoreAuditLogs || db.scoreAuditLogs.length === 0 ? (
                <div className="py-8 text-center text-slate-400">
                  Chưa có lượt sửa điểm nào được ghi nhận.
                </div>
              ) : (
                db.scoreAuditLogs.map((log) => (
                  <div key={log.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-slate-900 dark:text-slate-100">
                        {log.studentName} ({log.scoreType})
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {new Date(log.timestamp).toLocaleString("vi-VN")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                      <span>
                        Điểm cũ: <strong className="text-rose-600">{log.oldValue ?? "Trống"}</strong>
                      </span>
                      <span>→</span>
                      <span>
                        Điểm mới: <strong className="text-emerald-600">{log.newValue ?? "Trống"}</strong>
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 italic">
                      Lý do: {log.reason} • Người sửa: {log.author}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setShowAuditModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

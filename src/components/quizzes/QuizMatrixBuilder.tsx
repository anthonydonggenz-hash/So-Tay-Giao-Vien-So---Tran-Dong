import React, { useState } from "react";
import {
  Sparkles,
  Download,
  Copy,
  Plus,
  Save,
  CheckCircle2,
  FileQuestion,
  Layers,
  Shuffle,
  Eye,
} from "lucide-react";
import { FullAppDatabase, QuizMatrix } from "../../types";
import { AIService } from "../../services/aiService";
import confetti from "canvas-confetti";

interface QuizMatrixBuilderProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

export const QuizMatrixBuilder: React.FC<QuizMatrixBuilderProps> = ({
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const matricesList = db.assessmentMatrices || db.quizMatrices || [];
  const [selectedMatrixId, setSelectedMatrixId] = useState<string>(matricesList[0]?.id || "");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Form State for Generator
  const [subject, setSubject] = useState(db.teacher.subject || "Toán học");
  const [grade, setGrade] = useState("8");
  const [topic, setTopic] = useState("Chương I: Đa thức & Hằng đẳng thức đáng nhớ");
  const [testType, setTestType] = useState("Kiểm tra Giữa kỳ I (45 phút)");
  const [questionCount, setQuestionCount] = useState("12 trắc nghiệm + 3 tự luận");
  const [distribution, setDistribution] = useState("40% Nhận biết | 30% Thông hiểu | 20% Vận dụng | 10% Vận dụng cao");

  // Active matrix
  const activeMatrix = matricesList.find((m) => m.id === selectedMatrixId) || matricesList[0];
  const [title, setTitle] = useState(activeMatrix?.title || "");
  const [content, setContent] = useState(
    activeMatrix
      ? `${activeMatrix.specifications || ""}\n\n${activeMatrix.questionListMarkdown || ""}\n\n${activeMatrix.answerKeyMarkdown || ""}`
      : ""
  );

  // Generate Matrix with AI
  const handleGenerateMatrix = async () => {
    if (!topic.trim()) {
      onShowToast("Vui lòng nhập chủ đề kiểm tra.");
      return;
    }
    setIsGenerating(true);
    try {
      const generated = await AIService.generateQuizMatrix({
        subject,
        grade,
        topic,
        testType,
        questionCount,
        difficultyDistribution: distribution,
      });

      const matrixTitle = `Ma trận & Đề ${testType} - ${topic}`;
      setTitle(matrixTitle);
      setContent(generated);

      const newMatrix: QuizMatrix = {
        id: `mat-${Date.now()}`,
        title: matrixTitle,
        subject,
        grade,
        type: "midterm",
        specifications: "Khung ma trận 4 mức độ nhận thức (NB 40% - TH 30% - VD 20% - VDC 10%)",
        questionListMarkdown: generated,
        answerKeyMarkdown: "Đáp án và hướng dẫn chấm chi tiết kèm theo",
        tags: ["#MaTranDe", `#Lop${grade}`],
        createdAt: new Date().toISOString(),
      };

      onUpdateDb((prev) => ({
        ...prev,
        assessmentMatrices: [newMatrix, ...(prev.assessmentMatrices || [])],
        quizMatrices: [newMatrix, ...(prev.quizMatrices || [])],
      }));
      setSelectedMatrixId(newMatrix.id);

      try {
        confetti({ particleCount: 40, spread: 60 });
      } catch {}

      onShowToast("Đã tạo và lưu Ma trận đề kiểm tra thành công!");
    } catch {
      onShowToast("Lỗi khi kết nối AI tạo ma trận đề.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Export File
  const handleExportFile = () => {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MA_TRAN_DE_${title.replace(/\s+/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast("Đã xuất tệp ma trận đề!");
  };

  return (
    <div id="quiz-matrix-builder-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-xs">
            <FileQuestion className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Ma trận đề & Đề kiểm tra GDPT 2018
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chuẩn 4 mức độ: Nhận biết • Thông hiểu • Vận dụng • Vận dụng cao • Bảng đặc tả chi tiết
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportFile}
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-xs transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Xuất tệp đề thi</span>
          </button>
        </div>
      </div>

      {/* AI Generator Box */}
      <div className="p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <h3 className="font-bold text-purple-950 dark:text-purple-200 text-sm">
            Công cụ tạo Ma trận & Đề kiểm tra AI
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Môn học
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Khối lớp
            </label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              <option value="6">Lớp 6</option>
              <option value="7">Lớp 7</option>
              <option value="8">Lớp 8</option>
              <option value="9">Lớp 9</option>
              <option value="10">Lớp 10</option>
              <option value="11">Lớp 11</option>
              <option value="12">Lớp 12</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Chủ đề & Giới hạn kiến thức
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="VD: Chương 2: Phân thức đại số..."
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-slate-500">
            Khung tỉ lệ chuẩn: 40% Nhận biết - 30% Thông hiểu - 20% Vận dụng - 10% Vận dụng cao
          </span>
          <button
            onClick={handleGenerateMatrix}
            disabled={isGenerating}
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`} />
            <span>{isGenerating ? "AI đang lập ma trận..." : "TẠO MA TRẬN & ĐỀ THI"}</span>
          </button>
        </div>
      </div>

      {/* Main Two Columns: Matrix List & Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Saved Matrices (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Kho Ma trận đề đã lưu
            </h3>
            <span className="text-xs text-slate-400 font-normal">
              {matricesList.length} bộ
            </span>
          </div>

          <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {matricesList.map((mat) => {
              const isSelected = mat.id === selectedMatrixId;
              const fullText = `${mat.specifications || ""}\n\n${mat.questionListMarkdown || ""}\n\n${mat.answerKeyMarkdown || ""}`;
              return (
                <button
                  key={mat.id}
                  onClick={() => {
                    setSelectedMatrixId(mat.id);
                    setTitle(mat.title);
                    setContent(fullText);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl transition flex flex-col gap-1 ${
                    isSelected
                      ? "bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                    {mat.title}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{mat.subject}</span>
                    <span>•</span>
                    <span>Khối {mat.grade}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Viewer (8 cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold text-base mr-3"
            />
            <button
              onClick={() => {
                navigator.clipboard.writeText(content);
                onShowToast("Đã sao chép nội dung ma trận đề!");
              }}
              className="text-xs text-purple-600 hover:underline flex items-center gap-1 shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Sao chép</span>
            </button>
          </div>

          <textarea
            rows={20}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full font-mono text-xs p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 leading-relaxed focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>
    </div>
  );
};

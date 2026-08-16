import React, { useState } from "react";
import {
  FileText,
  Sparkles,
  Download,
  Copy,
  Plus,
  Save,
  Trash2,
  Share2,
  CheckCircle2,
  Layers,
  BookOpen,
} from "lucide-react";
import { FullAppDatabase, LessonPlan } from "../../types";
import { AIService } from "../../services/aiService";
import confetti from "canvas-confetti";

interface LessonPlanBuilder5512Props {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

export const LessonPlanBuilder5512: React.FC<LessonPlanBuilder5512Props> = ({
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(db.lessonPlans[0]?.id || "");
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);

  // Form State for AI Generation
  const [aiSubject, setAiSubject] = useState(db.teacher.subject || "Toán học");
  const [aiGrade, setAiGrade] = useState("8");
  const [aiLessonTitle, setAiLessonTitle] = useState("Bài 4: Bảy hằng đẳng thức đáng nhớ (Tiết 1)");
  const [aiDuration, setAiDuration] = useState("45 phút (1 tiết)");
  const [aiMethod, setAiMethod] = useState("Dạy học giải quyết vấn đề, Trực quan hóa hình học");

  // Form State for Editor
  const activePlan = db.lessonPlans.find((p) => p.id === selectedPlanId) || db.lessonPlans[0];
  const [title, setTitle] = useState(activePlan?.title || "");
  const [content, setContent] = useState(
    activePlan?.contentMarkdown ||
      (typeof activePlan?.activities === "string"
        ? (activePlan.activities as string)
        : JSON.stringify(activePlan?.activities || "", null, 2))
  );

  const handleSelectPlan = (plan: LessonPlan) => {
    setSelectedPlanId(plan.id);
    setTitle(plan.title);
    setContent(
      plan.contentMarkdown ||
        (typeof plan.activities === "string"
          ? (plan.activities as string)
          : JSON.stringify(plan.activities || "", null, 2))
    );
  };

  // AI Generator Trigger
  const handleGenerateAI = async () => {
    if (!aiLessonTitle.trim()) {
      onShowToast("Vui lòng nhập tên bài học.");
      return;
    }
    setIsGeneratingAI(true);
    try {
      const generated = await AIService.generateLessonPlan({
        subject: aiSubject,
        grade: aiGrade,
        lessonTitle: aiLessonTitle,
        duration: aiDuration,
        teachingMethod: aiMethod,
      });

      setTitle(aiLessonTitle);
      setContent(generated);

      const newPlan: LessonPlan = {
        id: `lp-${Date.now()}`,
        title: aiLessonTitle,
        subject: aiSubject,
        grade: aiGrade,
        curriculumStandard: "GDPT 2018 - CV 5512",
        duration: aiDuration,
        objectives: {
          knowledge: "Nắm vững kiến thức trọng tâm bài học",
          competencies: "Năng lực tự chủ, giải quyết vấn đề",
          qualities: "Chăm chỉ, trung thực, trách nhiệm",
        },
        equipment: {
          teacher: "SGK, Máy chiếu, Kế hoạch bài dạy",
          students: "SGK, Vở ghi, Dụng cụ học tập",
          digitalTools: "Phần mềm trình chiếu, Phiếu học tập",
        },
        activities: {
          warmup: "Khởi động: Tạo tình huống xuất phát",
          knowledge: "Hình thành kiến thức mới",
          practice: "Luyện tập & Thực hành",
          application: "Vận dụng & Mở rộng",
        },
        contentMarkdown: generated,
        versions: [
          {
            version: 1,
            title: aiLessonTitle,
            content: generated,
            createdAt: new Date().toISOString(),
            note: "Phiên bản AI khởi tạo chuẩn CV 5512",
          },
        ],
        currentVersion: 1,
        isFavorite: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: ["#GDPT2018", "#CV5512", `#Lop${aiGrade}`],
      };

      onUpdateDb((prev) => ({
        ...prev,
        lessonPlans: [newPlan, ...(prev.lessonPlans || [])],
      }));
      setSelectedPlanId(newPlan.id);

      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      } catch {}

      onShowToast("Đã tạo và lưu Kế hoạch bài dạy chuẩn CV 5512!");
    } catch {
      onShowToast("Lỗi khi kết nối AI tạo giáo án.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Save manual edits
  const handleSavePlan = () => {
    if (!activePlan) return;
    onUpdateDb((prev) => ({
      ...prev,
      lessonPlans: prev.lessonPlans.map((p) =>
        p.id === activePlan.id
          ? {
              ...p,
              title: title.trim() || p.title,
              activities: content,
              updatedAt: new Date().toISOString(),
            }
          : p
      ),
    }));
    onShowToast("Đã lưu kế hoạch bài dạy thành công!");
  };

  // Export to file
  const handleExportText = () => {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `KHBD_5512_${title.replace(/\s+/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast("Đã xuất tệp giáo án thành công!");
  };

  return (
    <div id="lesson-plan-builder-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Kế hoạch bài dạy chuẩn GDPT 2018 (CV 5512)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chuẩn 4 hoạt động: Khởi động • Hình thành kiến thức • Luyện tập • Vận dụng • Trợ lý AI tích hợp
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleSavePlan}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Lưu bài dạy</span>
          </button>
          <button
            onClick={handleExportText}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-xs transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Xuất tệp</span>
          </button>
        </div>
      </div>

      {/* AI Fast Generation Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50/80 to-indigo-50/80 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-bold text-blue-950 dark:text-blue-200 text-sm">
            Trợ lý AI Soạn Kế hoạch bài dạy theo Công văn 5512
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Môn học
            </label>
            <input
              type="text"
              value={aiSubject}
              onChange={(e) => setAiSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Khối lớp
            </label>
            <select
              value={aiGrade}
              onChange={(e) => setAiGrade(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium"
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
              Tên bài học & Nội dung trọng tâm
            </label>
            <input
              type="text"
              value={aiLessonTitle}
              onChange={(e) => setAiLessonTitle(e.target.value)}
              placeholder="VD: Bài 4: Hình chóp tam giác đều (Tiết 1)..."
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Tự động sinh đủ: Mục tiêu (Kiến thức/Năng lực/Phẩm chất) + Thiết bị dạy học + 4 Hoạt động chuẩn
          </span>
          <button
            onClick={handleGenerateAI}
            disabled={isGeneratingAI}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
          >
            <Sparkles className={`w-4 h-4 ${isGeneratingAI ? "animate-spin" : ""}`} />
            <span>{isGeneratingAI ? "AI đang biên soạn..." : "AI TẠO GIÁO ÁN 5512"}</span>
          </button>
        </div>
      </div>

      {/* Main Two Columns: Lesson Plan List & Markdown / Structured Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: List of Saved Lesson Plans (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Kho Kế hoạch bài dạy
            </h3>
            <span className="text-xs text-slate-400 font-normal">
              {db.lessonPlans.length} bài
            </span>
          </div>

          <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {db.lessonPlans.map((plan) => {
              const isSelected = plan.id === selectedPlanId;
              return (
                <button
                  key={plan.id}
                  onClick={() => handleSelectPlan(plan)}
                  className={`w-full text-left p-3.5 rounded-xl transition flex flex-col gap-1 ${
                    isSelected
                      ? "bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                    {plan.title}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{plan.subject}</span>
                    <span>•</span>
                    <span>Khối {plan.grade}</span>
                    <span>•</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      Chuẩn 5512
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Full Editor & Viewer (8 cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tiêu đề bài học
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold text-base"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nội dung chi tiết Kế hoạch bài dạy (Markdown / Text)
              </label>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(content);
                  onShowToast("Đã sao chép nội dung vào Clipboard!");
                }}
                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép</span>
              </button>
            </div>
            <textarea
              rows={20}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full font-mono text-xs p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 leading-relaxed focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

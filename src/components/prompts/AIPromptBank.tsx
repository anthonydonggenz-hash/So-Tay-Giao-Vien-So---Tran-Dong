import React, { useState } from "react";
import {
  Sparkles,
  Copy,
  Plus,
  Save,
  CheckCircle2,
  Bookmark,
  Star,
  Layers,
  Wand2,
  Trash2,
  FileCode,
  Tag,
  Search,
} from "lucide-react";
import { FullAppDatabase, AIPromptTemplate } from "../../types";
import { AIService } from "../../services/aiService";
import confetti from "canvas-confetti";

interface AIPromptBankProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

export const AIPromptBank: React.FC<AIPromptBankProps> = ({
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const [selectedPromptId, setSelectedPromptId] = useState<string>(db.prompts[0]?.id || "");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [filterTool, setFilterTool] = useState<string>("all");

  // Fast Prompt Builder States
  const [showBuilderModal, setShowBuilderModal] = useState<boolean>(false);
  const [builderGoal, setBuilderGoal] = useState<string>("");
  const [builderSubject, setBuilderSubject] = useState<string>(db.teacher.subject || "Toán");
  const [builderGrade, setBuilderGrade] = useState<string>("8");
  const [builderTargetTool, setBuilderTargetTool] = useState<string>("Gemini");
  const [isBuildingPrompt, setIsBuildingPrompt] = useState<boolean>(false);
  const [generatedPromptResult, setGeneratedPromptResult] = useState<string>("");

  // Variable replacement state for active prompt
  const activePrompt = db.prompts.find((p) => p.id === selectedPromptId) || db.prompts[0];
  const [customVariables, setCustomVariables] = useState<Record<string, string>>({
    "[TÊN_BÀI]": "Hằng đẳng thức đáng nhớ",
    "[MÔN]": db.teacher.subject || "Toán học",
    "[LỚP]": "8",
  });

  const filteredPrompts = db.prompts
    .filter((p) => (filterTool === "all" ? true : p.toolTarget === filterTool))
    .filter((p) => p.title.toLowerCase().includes(searchKeyword.toLowerCase()) || p.purpose.toLowerCase().includes(searchKeyword.toLowerCase()));

  // Replace variables inside prompt text
  const getCompiledPrompt = (templateText: string) => {
    let result = templateText || "";
    Object.entries(customVariables).forEach(([key, val]) => {
      const replacement = String(val || key);
      result = result.split(key).join(replacement);
    });
    return result;
  };

  // Run AI Prompt Builder
  const handleBuildPromptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!builderGoal.trim()) {
      onShowToast("Vui lòng nhập mục tiêu bạn muốn AI thực hiện.");
      return;
    }
    setIsBuildingPrompt(true);
    try {
      const built = await AIService.buildPrompt({
        taskGoal: builderGoal,
        subject: builderSubject,
        grade: builderGrade,
        toolTarget: builderTargetTool,
      });

      setGeneratedPromptResult(built);

      const newPrompt: AIPromptTemplate = {
        id: `prm-${Date.now()}`,
        title: `Prompt: ${builderGoal.slice(0, 40)}`,
        purpose: builderGoal,
        toolTarget: (builderTargetTool as any) || "Gemini",
        promptContent: built,
        variables: ["[TÊN_BÀI]", "[MÔN]", "[LỚP]"],
        rating: 5,
        timesUsed: 1,
        versions: [
          {
            versionNumber: 1,
            content: built,
            savedAt: new Date().toISOString().slice(0, 10),
            rating: 5,
            notes: "Sinh tự động từ Siêu Prompt Builder",
          },
        ],
        isTriedAndEffective: true,
        tags: ["#SiêuPrompt", `#Lop${builderGrade}`],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      onUpdateDb((prev) => ({
        ...prev,
        prompts: [newPrompt, ...(prev.prompts || [])],
      }));
      setSelectedPromptId(newPrompt.id);

      try {
        confetti({ particleCount: 40, spread: 60 });
      } catch {}

      onShowToast("Đã tạo Siêu Prompt tối ưu và lưu vào kho!");
    } catch {
      onShowToast("Lỗi khi kết nối AI tạo Prompt.");
    } finally {
      setIsBuildingPrompt(false);
    }
  };

  // Copy with variables substituted
  const handleCopyCompiledPrompt = () => {
    if (!activePrompt) return;
    const compiled = getCompiledPrompt(activePrompt.promptContent);
    navigator.clipboard.writeText(compiled);

    // Increase usage counter
    onUpdateDb((prev) => ({
      ...prev,
      prompts: prev.prompts.map((p) =>
        p.id === activePrompt.id ? { ...p, timesUsed: (p.timesUsed || 0) + 1 } : p
      ),
    }));

    onShowToast("Đã sao chép Prompt (đã điền biến) vào Clipboard!");
  };

  return (
    <div id="ai-prompt-bank-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Kho Prompt AI Sư Phạm & Siêu Prompt Builder
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lưu trữ prompt đã kiểm chứng thực tế • Thay biến 1 chạm • Tối ưu theo cấu trúc chuyên gia
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowBuilderModal(true)}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
        >
          <Wand2 className="w-4 h-4" />
          <span>Siêu Prompt Builder</span>
        </button>
      </div>

      {/* Main Two Columns: Prompt Index & Prompt Detail Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Filter & Prompt List (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Tìm kiếm prompt..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px] font-semibold">
            {["all", "Gemini", "ChatGPT", "Claude"].map((t) => (
              <button
                key={t}
                onClick={() => setFilterTool(t)}
                className={`py-1 px-2.5 rounded-md transition whitespace-nowrap ${
                  filterTool === t
                    ? "bg-purple-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                {t === "all" ? "Tất cả công cụ" : t}
              </button>
            ))}
          </div>

          <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {filteredPrompts.map((p) => {
              const isSelected = p.id === selectedPromptId;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPromptId(p.id)}
                  className={`w-full text-left p-3.5 rounded-xl transition flex flex-col gap-1 ${
                    isSelected
                      ? "bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                      {p.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 font-bold text-[10px]">
                      {p.toolTarget}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 line-clamp-1">{p.purpose}</div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                    <span>Đã dùng {p.timesUsed || 1} lần</span>
                    <span>•</span>
                    <span className="text-amber-500 font-bold">★ {p.rating || 5}.0</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Prompt Workspace & Variable Fillers (8 cols) */}
        {activePrompt ? (
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">
                    {activePrompt.title}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold text-xs">
                    {activePrompt.toolTarget}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{activePrompt.purpose}</p>
              </div>

              <button
                onClick={handleCopyCompiledPrompt}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition flex items-center gap-2 shrink-0"
              >
                <Copy className="w-4 h-4" />
                <span>SAO CHÉP PROMPT (ĐÃ ĐIỀN BIẾN)</span>
              </button>
            </div>

            {/* Variable Injector */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                <Tag className="w-4 h-4 text-purple-600" />
                <span>Tùy biến nhanh các tham số trong bài dạy:</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    [TÊN_BÀI]
                  </label>
                  <input
                    type="text"
                    value={customVariables["[TÊN_BÀI]"] || ""}
                    onChange={(e) =>
                      setCustomVariables((prev) => ({ ...prev, "[TÊN_BÀI]": e.target.value }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    [MÔN]
                  </label>
                  <input
                    type="text"
                    value={customVariables["[MÔN]"] || ""}
                    onChange={(e) =>
                      setCustomVariables((prev) => ({ ...prev, "[MÔN]": e.target.value }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    [LỚP]
                  </label>
                  <input
                    type="text"
                    value={customVariables["[LỚP]"] || ""}
                    onChange={(e) =>
                      setCustomVariables((prev) => ({ ...prev, "[LỚP]": e.target.value }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            {/* Prompt Preview with Substituted Variables */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nội dung Prompt xuất ra:
              </label>
              <div className="p-4 rounded-xl font-mono text-xs bg-slate-900 text-slate-200 whitespace-pre-wrap leading-relaxed border border-slate-800">
                {getCompiledPrompt(activePrompt.promptContent)}
              </div>
            </div>

            {/* Version History */}
            {activePrompt.versions && activePrompt.versions.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="font-bold text-slate-700 dark:text-slate-300">
                  Lịch sử tinh chỉnh phiên bản:
                </div>
                <div className="space-y-1.5">
                  {activePrompt.versions.map((ver) => (
                    <div
                      key={ver.versionNumber}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]"
                    >
                      <span>
                        <strong>Phiên bản {ver.versionNumber}</strong> ({ver.savedAt}) - {ver.notes}
                      </span>
                      <span className="text-amber-500 font-bold">★ {ver.rating}.0</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="lg:col-span-8 py-16 text-center text-slate-400">
            Chọn một prompt để xem nội dung.
          </div>
        )}
      </div>

      {/* Siêu Prompt Builder Modal */}
      {showBuilderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  Siêu Prompt Builder AI
                </h3>
              </div>
              <button
                onClick={() => setShowBuilderModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBuildPromptSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mục tiêu bạn muốn AI thực hiện (Bằng ngôn ngữ tự nhiên)
                </label>
                <textarea
                  rows={3}
                  value={builderGoal}
                  onChange={(e) => setBuilderGoal(e.target.value)}
                  placeholder="Ví dụ: Tạo 5 câu hỏi tình huống thực tế áp dụng hằng đẳng thức đáng nhớ cho học sinh lớp 8, kèm tiêu chí chấm..."
                  required
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Môn học
                  </label>
                  <input
                    type="text"
                    value={builderSubject}
                    onChange={(e) => setBuilderSubject(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Khối lớp
                  </label>
                  <input
                    type="text"
                    value={builderGrade}
                    onChange={(e) => setBuilderGrade(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mục tiêu AI
                  </label>
                  <select
                    value={builderTargetTool}
                    onChange={(e) => setBuilderTargetTool(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Gemini">Gemini</option>
                    <option value="ChatGPT">ChatGPT</option>
                    <option value="Claude">Claude</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowBuilderModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isBuildingPrompt}
                  className="px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold"
                >
                  {isBuildingPrompt ? "AI đang xây dựng..." : "Xây dựng Siêu Prompt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

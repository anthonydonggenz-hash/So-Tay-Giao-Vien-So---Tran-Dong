import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  BookOpen,
  CheckSquare,
  Award,
  Database,
  Sparkles,
  Users,
  Calendar,
  FileText,
  HelpCircle,
  Settings,
  ArrowRight,
  Clock,
  Shield,
  Lightbulb,
} from "lucide-react";
import { FullAppDatabase } from "../../types";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (module: string, params?: any) => void;
  onStartTeaching: (classId?: string) => void;
  db: FullAppDatabase;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onStartTeaching,
  db,
}) => {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open
          setQuery("");
        }
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Command & Natural Search Index
  const searchResults = useMemo(() => {
    if (!query.trim()) {
      return [
        {
          id: "cmd-teach",
          title: "Bắt đầu tiết dạy ngay (Chế độ đang dạy)",
          category: "Thao tác nhanh",
          icon: Clock,
          action: () => onStartTeaching(),
        },
        {
          id: "cmd-grades",
          title: "Sổ điểm học tập (Spreadsheet)",
          category: "Điều hướng",
          icon: BookOpen,
          action: () => onNavigate("grades"),
        },
        {
          id: "cmd-conduct",
          title: "Sổ điểm ý thức & Phục hồi",
          category: "Điều hướng",
          icon: Award,
          action: () => onNavigate("conduct"),
        },
        {
          id: "cmd-datasafe",
          title: "Két dữ liệu JSON (Sao lưu / Phục hồi)",
          category: "Hệ thống",
          icon: Database,
          action: () => onNavigate("datasafe"),
        },
        {
          id: "cmd-prompts",
          title: "Kho Prompt AI chuyên nghiệp",
          category: "Trợ lý AI",
          icon: Sparkles,
          action: () => onNavigate("prompts"),
        },
      ];
    }

    const q = query.toLowerCase().trim();
    const results: any[] = [];

    // Natural language matching rules
    if (q.includes("dạy") || q.includes("tiết") || q.includes("bắt đầu")) {
      results.push({
        id: "nl-teach",
        title: "Bắt đầu tiết dạy trực tiếp trên lớp",
        category: "Gợi ý tự nhiên",
        icon: Clock,
        action: () => onStartTeaching(),
      });
    }

    if (q.includes("điểm") || q.includes("tx") || q.includes("gk") || q.includes("ck") || q.includes("sổ điểm")) {
      results.push({
        id: "nl-grades",
        title: "Mở Sổ điểm học tập",
        category: "Gợi ý tự nhiên",
        icon: BookOpen,
        action: () => onNavigate("grades"),
      });
    }

    if (q.includes("ý thức") || q.includes("thưởng") || q.includes("phạt") || q.includes("phục hồi")) {
      results.push({
        id: "nl-conduct",
        title: "Mở Sổ điểm ý thức & Nhật ký hành vi",
        category: "Gợi ý tự nhiên",
        icon: Award,
        action: () => onNavigate("conduct"),
      });
    }

    if (q.includes("backup") || q.includes("sao lưu") || q.includes("két") || q.includes("json") || q.includes("phục hồi")) {
      results.push({
        id: "nl-backup",
        title: "Mở Két dữ liệu JSON An Toàn",
        category: "Gợi ý tự nhiên",
        icon: Database,
        action: () => onNavigate("datasafe"),
      });
    }

    if (q.includes("prompt") || q.includes("ai") || q.includes("gemini") || q.includes("soạn")) {
      results.push({
        id: "nl-prompt",
        title: "Mở Kho Prompt AI & AI Prompt Builder",
        category: "Gợi ý tự nhiên",
        icon: Sparkles,
        action: () => onNavigate("prompts"),
      });
    }

    // Match Classes
    db.classes.forEach((cls) => {
      if (cls.name.toLowerCase().includes(q) || cls.grade.toLowerCase().includes(q)) {
        results.push({
          id: `class-${cls.id}`,
          title: `Lớp ${cls.name} (${cls.totalStudents} học sinh ${cls.isHomeroom ? "• Chủ nhiệm" : ""})`,
          category: "Lớp học",
          icon: Users,
          action: () => onNavigate("classes", { classId: cls.id }),
        });
        results.push({
          id: `grade-${cls.id}`,
          title: `Nhập điểm Lớp ${cls.name}`,
          category: "Sổ điểm",
          icon: BookOpen,
          action: () => onNavigate("grades", { classId: cls.id }),
        });
      }
    });

    // Match Students
    db.students.forEach((std) => {
      if (std.name.toLowerCase().includes(q) || std.code.toLowerCase().includes(q)) {
        const cls = db.classes.find((c) => c.id === std.classId);
        results.push({
          id: `std-${std.id}`,
          title: `${std.name} (${cls?.name || ""}) - Hồ sơ 360°`,
          category: "Học sinh",
          icon: Users,
          action: () => onNavigate("student_profile", { studentId: std.id }),
        });
      }
    });

    // Match Tasks
    db.tasks.forEach((tsk) => {
      if (tsk.title.toLowerCase().includes(q)) {
        results.push({
          id: `tsk-${tsk.id}`,
          title: `Việc: ${tsk.title}`,
          category: "Công việc",
          icon: CheckSquare,
          action: () => onNavigate("tasks"),
        });
      }
    });

    // Match Lesson plans
    db.lessonPlans.forEach((lp) => {
      if (lp.title.toLowerCase().includes(q) || lp.subject.toLowerCase().includes(q)) {
        results.push({
          id: `lp-${lp.id}`,
          title: `Giáo án: ${lp.title}`,
          category: "Kế hoạch bài dạy",
          icon: FileText,
          action: () => onNavigate("lessonplans", { planId: lp.id }),
        });
      }
    });

    // Match Ideas & Notes
    db.teachingIdeas.forEach((idea) => {
      if (idea.title.toLowerCase().includes(q)) {
        results.push({
          id: `idea-${idea.id}`,
          title: `Ý tưởng: ${idea.title}`,
          category: "Sổ tay nghề nghiệp",
          icon: Lightbulb,
          action: () => onNavigate("professional"),
        });
      }
    });

    return results.slice(0, 10);
  }, [query, db, onNavigate, onStartTeaching]);

  if (!isOpen) return null;

  return (
    <div
      id="command-palette-backdrop"
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-900/60 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="command-palette-panel"
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/80">
          <Search className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bạn muốn làm gì? (VD: 8A1, nhập điểm, backup, tạo prompt, Nam...)"
            autoFocus
            className="w-full bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none font-medium"
          />
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            ESC
          </span>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-slate-800/60">
          {searchResults.length === 0 ? (
            <div className="py-10 text-center text-slate-400 text-sm">
              Không tìm thấy lệnh hoặc dữ liệu phù hợp với "{query}"
            </div>
          ) : (
            searchResults.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-blue-50/70 dark:hover:bg-blue-950/40 text-left transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-400">{item.category}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              <strong>Ctrl + K</strong>: Mở nhanh
            </span>
            <span>
              <strong>Enter</strong>: Chọn
            </span>
            <span>
              <strong>ESC</strong>: Đóng
            </span>
          </div>
          <span className="font-semibold text-blue-600 dark:text-blue-400">
            TEACHER OS 2026
          </span>
        </div>
      </div>
    </div>
  );
};

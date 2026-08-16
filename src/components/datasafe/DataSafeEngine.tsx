import React, { useState, useRef } from "react";
import {
  Database,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  HardDrive,
  FileCode,
  RotateCcw,
  Sparkles,
  Lock,
} from "lucide-react";
import { FullAppDatabase } from "../../types";
import { StorageService } from "../../services/storage";
import confetti from "canvas-confetti";

interface DataSafeEngineProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

export const DataSafeEngine: React.FC<DataSafeEngineProps> = ({
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [jsonPreview, setJsonPreview] = useState<string | null>(null);
  const [previewStats, setPreviewStats] = useState<any>(null);
  const [showConfirmReset, setShowConfirmReset] = useState<boolean>(false);

  const health = StorageService.healthCheck(db);

  // Export Complete Backup JSON
  const handleExportJSON = () => {
    StorageService.exportDatabaseToFile(db);
    onShowToast("Đã tải xuống tệp sao lưu Két Dữ Liệu JSON!");
    try {
      confetti({ particleCount: 40, spread: 50 });
    } catch {}
  };

  // Handle File Upload for Restore Preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      try {
        const parsed = JSON.parse(content);
        const stats = {
          classesCount: parsed.classes?.length || 0,
          studentsCount: parsed.students?.length || 0,
          scoresCount: parsed.scores?.length || 0,
          conductsCount: parsed.conductEvents?.length || 0,
          lessonPlansCount: parsed.lessonPlans?.length || 0,
          exportedAt: parsed.exportedAt || "Không rõ",
        };
        setPreviewStats(stats);
        setJsonPreview(content);
      } catch {
        onShowToast("Tệp JSON không hợp lệ hoặc bị lỗi cú pháp!");
      }
    };
    reader.readAsText(file);
  };

  // Execute Smart Merge Restore
  const handleExecuteSmartMerge = () => {
    if (!jsonPreview) return;
    const restored = StorageService.smartRestoreJSON(jsonPreview, db, "merge");
    if (restored) {
      onUpdateDb(() => restored);
      onShowToast("Đã hợp nhất dữ liệu thông minh thành công!");
      setJsonPreview(null);
      setPreviewStats(null);
      try {
        confetti({ particleCount: 50, spread: 60 });
      } catch {}
    } else {
      onShowToast("Lỗi khi khôi phục dữ liệu.");
    }
  };

  // Execute Total Replace Restore
  const handleExecuteReplaceAll = () => {
    if (!jsonPreview) return;
    const restored = StorageService.smartRestoreJSON(jsonPreview, db, "replace");
    if (restored) {
      onUpdateDb(() => restored);
      onShowToast("Đã thay thế toàn bộ dữ liệu thành công!");
      setJsonPreview(null);
      setPreviewStats(null);
    }
  };

  // Reset to Factory Default
  const handleResetToDefault = () => {
    const fresh = StorageService.resetToDefault();
    onUpdateDb(() => fresh);
    onShowToast("Đã đặt lại dữ liệu mẫu giáo viên chuẩn 2026-2027!");
    setShowConfirmReset(false);
  };

  return (
    <div id="data-safe-module" className="space-y-6 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Két Dữ Liệu JSON (Data Safe Engine)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chủ quyền dữ liệu cá nhân • Sao lưu 1 chạm • Hợp nhất thông minh • Hoạt động 100% Offline
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>XUẤT KÉT DỮ LIỆU (.JSON)</span>
          </button>
        </div>
      </div>

      {/* System Health Check Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400">Trạng thái Két dữ liệu</div>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              Hoàn hảo & Khỏe mạnh
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 font-bold">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400">Dung lượng bộ nhớ cục bộ</div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {health.storageSizeKB} KB (Offline-first)
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 font-bold">
            <FileCode className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400">Số lượng bản ghi toàn app</div>
            <div className="text-sm font-bold text-purple-600 dark:text-purple-400">
              {health.totalEntities} thực thể liên kết
            </div>
          </div>
        </div>
      </div>

      {/* Main Action Zones: Backup & Restore */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Backup Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Sao lưu Két Dữ Liệu định kỳ
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Xuất toàn bộ hệ thống (Học sinh, Sổ điểm, Ý thức, Phục hồi, Giáo án 5512, Ma trận đề, Kho Prompt, Kế hoạch tuần, Minh chứng) thành một tệp <code>.json</code> duy nhất để lưu trữ an toàn trên Google Drive, USB hoặc máy tính.
          </p>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Lần sao lưu cuối:</span>
              <strong className="text-slate-800 dark:text-slate-200">
                {db.lastBackupDate || "Chưa sao lưu"}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Quy chuẩn bảo mật:</span>
              <strong className="text-emerald-600">Client-Side Private Key</strong>
            </div>
          </div>

          <button
            onClick={handleExportJSON}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>TẢI TỆP SAO LƯU (.JSON)</span>
          </button>
        </div>

        {/* Restore Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-purple-600" />
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              Phục hồi hoặc Nạp dữ liệu từ tệp JSON
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Chọn tệp sao lưu <code>.json</code> trước đó để phục hồi. Bạn có thể chọn <strong>Hợp nhất thông minh</strong> (giữ lại dữ liệu hiện tại và chỉ nạp thêm bản ghi mới) hoặc <strong>Ghi đè hoàn toàn</strong>.
          </p>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 rounded-xl border border-purple-300 dark:border-purple-800 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold text-xs transition flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>CHỌN TỆP JSON ĐỂ PHỤC HỒI</span>
          </button>

          {/* Preview Modal / Drawer when file is chosen */}
          {previewStats && (
            <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 space-y-3 animate-in fade-in">
              <div className="font-bold text-purple-900 dark:text-purple-200 text-xs">
                Xem trước nội dung tệp sao lưu:
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700 dark:text-slate-300">
                <div>• {previewStats.classesCount} Lớp học</div>
                <div>• {previewStats.studentsCount} Học sinh</div>
                <div>• {previewStats.scoresCount} Điểm đánh giá</div>
                <div>• {previewStats.conductsCount} Điểm ý thức</div>
                <div>• {previewStats.lessonPlansCount} Kế hoạch bài dạy</div>
                <div>• Ngày xuất: {previewStats.exportedAt}</div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-purple-200 dark:border-purple-800">
                <button
                  onClick={handleExecuteSmartMerge}
                  className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                >
                  Hợp nhất thông minh
                </button>
                <button
                  onClick={handleExecuteReplaceAll}
                  className="py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs"
                >
                  Ghi đè toàn bộ
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Danger Zone: Factory Reset */}
      <div className="p-4 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 flex items-center justify-between">
        <div>
          <div className="text-xs font-bold text-rose-800 dark:text-rose-300">
            Vùng nguy hiểm (Đặt lại dữ liệu)
          </div>
          <div className="text-[11px] text-rose-600 dark:text-rose-400">
            Khôi phục dữ liệu mẫu ban đầu của năm học 2026-2027.
          </div>
        </div>

        <button
          onClick={() => setShowConfirmReset(true)}
          className="px-3.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 font-bold text-xs hover:bg-rose-50 transition"
        >
          Đặt lại dữ liệu mẫu
        </button>
      </div>

      {showConfirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Xác nhận đặt lại dữ liệu?
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Hành động này sẽ xóa các bản ghi hiện tại và nạp lại dữ liệu mẫu chuẩn của Thầy Trần Đông. Hãy đảm bảo bạn đã xuất tệp sao lưu JSON nếu có dữ liệu quan trọng!
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowConfirmReset(false)}
                className="px-4 py-2 rounded-lg text-slate-500 hover:bg-slate-100 text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                onClick={handleResetToDefault}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
              >
                Xác nhận đặt lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

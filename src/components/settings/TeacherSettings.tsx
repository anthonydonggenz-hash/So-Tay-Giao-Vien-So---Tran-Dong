import React, { useState } from "react";
import {
  Settings,
  User,
  Shield,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  Save,
  HardDrive,
  Cpu,
  Keyboard,
  Info,
} from "lucide-react";
import { FullAppDatabase } from "../../types";

interface TeacherSettingsProps {
  db: FullAppDatabase;
  onUpdateDb: (updater: (prev: FullAppDatabase) => FullAppDatabase) => void;
  onShowToast: (msg: string) => void;
}

export const TeacherSettings: React.FC<TeacherSettingsProps> = ({
  db,
  onUpdateDb,
  onShowToast,
}) => {
  const [name, setName] = useState(db.teacher.name || "Thầy Trần Đông");
  const [school, setSchool] = useState(db.teacher.school || "Trường THCS Chu Văn An");
  const [subject, setSubject] = useState(db.teacher.subject || "Toán học");
  const [academicYear, setAcademicYear] = useState(db.academicYear || "2026-2027");

  // Privacy & Presentation Mode
  const [privacyLock, setPrivacyLock] = useState(false);
  const [pinCode, setPinCode] = useState("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateDb((prev) => ({
      ...prev,
      teacher: {
        ...prev.teacher,
        name: name.trim(),
        school: school.trim(),
        subject: subject.trim(),
      },
      academicYear,
    }));
    onShowToast("Đã lưu thông tin hồ sơ giáo viên!");
  };

  return (
    <div id="teacher-settings-module" className="space-y-6 animate-in fade-in duration-150 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-white shadow-xs">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Cài đặt Hệ Thống & Hồ Sơ Giáo Viên
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Thông tin sư phạm • Bảo mật trình chiếu • Cấu hình AI Gemini
          </p>
        </div>
      </div>

      {/* Teacher Profile Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            Thông tin Sư phạm Giáo viên
          </h3>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Họ và tên Giáo viên
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Trường công tác
              </label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Môn học phụ trách chính
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Năm học hiện tại
              </label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Lưu thay đổi</span>
            </button>
          </div>
        </form>
      </div>

      {/* Presentation Privacy Security Mode */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-emerald-600" />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            Chế độ Bảo vệ Riêng tư khi Trình chiếu (Presentation Mode)
          </h3>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Khi kết nối máy chiếu / Tivi trong lớp học, hệ thống tự động ẩn điểm số nhạy cảm và nhật ký kỷ luật riêng tư của học sinh để đảm bảo tính nhân văn sư phạm theo quy định GDPT 2018.
        </p>

        <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <div className="font-bold text-slate-800 dark:text-slate-200">
              Khóa mã PIN khi không có mặt tại bàn giáo viên
            </div>
            <div className="text-[11px] text-slate-400">
              Nhập mã PIN 4 số để mở khóa sổ điểm và hồ sơ nhạy cảm
            </div>
          </div>
          <input
            type="password"
            maxLength={4}
            placeholder="Mã PIN"
            value={pinCode}
            onChange={(e) => setPinCode(e.target.value)}
            className="w-24 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-center font-mono text-xs font-bold"
          />
        </div>
      </div>

      {/* Keyboard Shortcuts Cheatsheet */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Keyboard className="w-5 h-5 text-purple-600" />
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
            Phím tắt Sư phạm Siêu Tốc
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Trung tâm lệnh nhanh:</span>
            <kbd className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono font-bold text-[11px]">
              Ctrl + K
            </kbd>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Ghi nhận nhanh 5 giây:</span>
            <kbd className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono font-bold text-[11px]">
              Ctrl + J
            </kbd>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Quay số học sinh ngẫu nhiên:</span>
            <kbd className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono font-bold text-[11px]">
              Space
            </kbd>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-300">Bật / Tắt Toàn màn hình:</span>
            <kbd className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono font-bold text-[11px]">
              F11
            </kbd>
          </div>
        </div>
      </div>
    </div>
  );
};

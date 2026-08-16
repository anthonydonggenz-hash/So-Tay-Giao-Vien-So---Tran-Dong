import { FullAppDatabase, SystemSettings, ScoreAuditLog } from "../types";
import { initialDatabase } from "../data/initialData";

const STORAGE_KEY = "teacher_os_2026_db_v3";
const BACKUP_HISTORY_KEY = "teacher_os_2026_backup_history";

export type SaveStatus = "saved" | "saving" | "error";

// Generate simple checksum
function generateChecksum(data: any): string {
  const str = JSON.stringify(data);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `TOS2026-${Math.abs(hash).toString(16).toUpperCase()}`;
}

export function loadDatabase(): FullAppDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveDatabase(initialDatabase);
      return initialDatabase;
    }
    const parsed = JSON.parse(raw) as FullAppDatabase;
    // Schema verification and backward compatibility merge
    if (!parsed.metadata || !parsed.classes || !parsed.students) {
      console.warn("Invalid DB schema found, falling back to initial with merge");
      const merged = { ...initialDatabase, ...parsed };
      saveDatabase(merged);
      return merged;
    }
    return parsed;
  } catch (error) {
    console.error("Failed to load DB from localStorage:", error);
    return initialDatabase;
  }
}

export function saveDatabase(db: FullAppDatabase): boolean {
  try {
    // Update metadata
    db.metadata.updatedAt = new Date().toISOString() as any;
    db.metadata.totalClasses = db.classes?.length || 0;
    db.metadata.totalStudents = db.students?.length || 0;
    db.metadata.checksum = generateChecksum({
      classes: db.classes,
      students: db.students,
      scores: db.scores,
      conduct: db.conductEvents,
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return true;
  } catch (error) {
    console.error("Failed to save DB to localStorage:", error);
    return false;
  }
}

// Log audit changes
export function logAuditChange(db: FullAppDatabase, log: Omit<ScoreAuditLog, "id" | "timestamp">) {
  const auditItem: ScoreAuditLog = {
    ...log,
    id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    timestamp: new Date().toISOString(),
  };
  db.scoreAuditLogs = [auditItem, ...(db.scoreAuditLogs || [])];
}

// Health Check JSON
export interface HealthCheckResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  stats: {
    totalClasses: number;
    totalStudents: number;
    totalScores: number;
    totalConductEvents: number;
    totalLessonPlans: number;
    totalPrompts: number;
  };
}

export function performDatabaseHealthCheck(db: FullAppDatabase): HealthCheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!db.teacher || !db.teacher.name) {
    errors.push("Thiếu thông tin giáo viên chính thức.");
  }
  if (!db.classes || db.classes.length === 0) {
    warnings.push("Chưa có lớp học nào được tạo.");
  }
  if (!db.students || db.students.length === 0) {
    warnings.push("Chưa có học sinh nào trong cơ sở dữ liệu.");
  }

  // Check score bounds (0 to 10)
  db.scores?.forEach((sc) => {
    if (sc.scoreValue !== null && sc.scoreValue !== undefined) {
      if (sc.scoreValue < 0 || sc.scoreValue > 10) {
        errors.push(`Điểm bất thường (${sc.scoreValue}) tại học sinh ${sc.studentId} - ${sc.scoreType}.`);
      }
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalClasses: db.classes?.length || 0,
      totalStudents: db.students?.length || 0,
      totalScores: db.scores?.length || 0,
      totalConductEvents: db.conductEvents?.length || 0,
      totalLessonPlans: db.lessonPlans?.length || 0,
      totalPrompts: db.prompts?.length || 0,
    },
  };
}

// Export JSON file
export function exportDatabaseJSON(db: FullAppDatabase, filename?: string) {
  const health = performDatabaseHealthCheck(db);
  if (!health.isValid) {
    throw new Error(`Dữ liệu không hợp lệ: ${health.errors.join("; ")}`);
  }

  // Update last backup date
  db.settings.lastBackupDate = new Date().toISOString();
  saveDatabase(db);

  // Record to backup history
  try {
    const historyRaw = localStorage.getItem(BACKUP_HISTORY_KEY) || "[]";
    const history = JSON.parse(historyRaw);
    history.unshift({
      date: new Date().toISOString(),
      classesCount: db.classes.length,
      studentsCount: db.students.length,
      checksum: db.metadata.checksum,
    });
    localStorage.setItem(BACKUP_HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
  } catch (e) {
    console.error("Failed to update backup history", e);
  }

  const jsonStr = JSON.stringify(db, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const defaultName = `KET_DU_LIEU_TEACHER_OS_2026_${db.teacher.name.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.json`;
  a.href = url;
  a.download = filename || defaultName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Smart Restore modes: "replace" | "merge" | "duplicate"
export function smartRestoreJSON(
  currentDb: FullAppDatabase,
  incomingDb: FullAppDatabase,
  mode: "replace" | "merge"
): FullAppDatabase {
  if (mode === "replace") {
    // Preserve current theme / privacy preference if desired, but replace data
    saveDatabase(incomingDb);
    return incomingDb;
  }

  // Merge mode
  const merged: FullAppDatabase = {
    ...currentDb,
    classes: mergeArrayById(currentDb.classes, incomingDb.classes),
    students: mergeArrayById(currentDb.students, incomingDb.students),
    schedules: mergeArrayById(currentDb.schedules, incomingDb.schedules),
    scores: mergeArrayById(currentDb.scores, incomingDb.scores),
    conductEvents: mergeArrayById(currentDb.conductEvents, incomingDb.conductEvents),
    recoveryTasks: mergeArrayById(currentDb.recoveryTasks, incomingDb.recoveryTasks),
    lessonSessions: mergeArrayById(currentDb.lessonSessions, incomingDb.lessonSessions),
    lessonPlans: mergeArrayById(currentDb.lessonPlans, incomingDb.lessonPlans),
    documents: mergeArrayById(currentDb.documents, incomingDb.documents),
    prompts: mergeArrayById(currentDb.prompts, incomingDb.prompts),
    teachingIdeas: mergeArrayById(currentDb.teachingIdeas, incomingDb.teachingIdeas),
    professionalNotes: mergeArrayById(currentDb.professionalNotes, incomingDb.professionalNotes),
    professionalCases: mergeArrayById(currentDb.professionalCases, incomingDb.professionalCases),
    pdActivities: mergeArrayById(currentDb.pdActivities, incomingDb.pdActivities),
    evidences: mergeArrayById(currentDb.evidences, incomingDb.evidences),
    tasks: mergeArrayById(currentDb.tasks, incomingDb.tasks),
    inbox: mergeArrayById(currentDb.inbox, incomingDb.inbox),
    reflections: mergeArrayById(currentDb.reflections, incomingDb.reflections),
  };

  saveDatabase(merged);
  return merged;
}

function mergeArrayById<T extends { id: string }>(currentArr: T[] = [], incomingArr: T[] = []): T[] {
  const map = new Map<string, T>();
  currentArr.forEach((item) => map.set(item.id, item));
  incomingArr.forEach((item) => map.set(item.id, item));
  return Array.from(map.values());
}

// Safe Reset (Returns clean initial database)
export function safeResetDatabase(): FullAppDatabase {
  saveDatabase(initialDatabase);
  return initialDatabase;
}

// AI Data Anonymizer: Replace real student names with "Học sinh 01", "Học sinh 02", remove phones
export function anonymizeStudentData(text: string, students: { id: string; name: string }[]): string {
  let anonymized = text;
  students.forEach((std, index) => {
    const alias = `Học sinh ${String(index + 1).padStart(2, "0")}`;
    const nameRegex = new RegExp(std.name, "gi");
    anonymized = anonymized.replace(nameRegex, alias);
  });
  // Strip phone numbers: e.g. 0912345678 or 094-456-2016
  anonymized = anonymized.replace(/(0[3|5|7|8|9][0-9]{8}|0[0-9]{2}-[0-9]{3}-[0-9]{4})/g, "[SĐT ĐÃ ẨN]");
  return anonymized;
}

// Check if backup is overdue
export function isBackupOverdue(settings: any): { overdue: boolean; daysSince: number } {
  if (!settings?.lastBackupDate) return { overdue: true, daysSince: 99 };
  const last = new Date(settings.lastBackupDate).getTime();
  const now = new Date().getTime();
  const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
  return {
    overdue: diffDays >= (settings.backupReminderDays || 7),
    daysSince: diffDays,
  };
}

// Export StorageService namespace object for unified access
export const StorageService = {
  loadDatabase,
  saveDatabase,
  logAuditChange,
  healthCheck: (db: FullAppDatabase) => {
    const raw = localStorage.getItem(STORAGE_KEY) || "";
    const sizeKB = Math.round((raw.length * 2) / 1024);
    const health = performDatabaseHealthCheck(db);
    return {
      isValid: health.isValid,
      errors: health.errors,
      warnings: health.warnings,
      storageSizeKB: sizeKB,
      totalEntities:
        (db.classes?.length || 0) +
        (db.students?.length || 0) +
        (db.scores?.length || 0) +
        (db.conductEvents?.length || 0) +
        (db.lessonPlans?.length || 0),
    };
  },
  exportDatabaseToFile: (db: FullAppDatabase, filename?: string) => exportDatabaseJSON(db, filename),
  smartRestoreJSON: (jsonString: string, currentDb: FullAppDatabase, mode: "replace" | "merge" = "merge"): FullAppDatabase | null => {
    try {
      const parsed = JSON.parse(jsonString) as FullAppDatabase;
      return smartRestoreJSON(currentDb, parsed, mode);
    } catch (e) {
      console.error("Failed to parse and restore JSON", e);
      return null;
    }
  },
  resetToDefault: safeResetDatabase,
  anonymizeData: anonymizeStudentData,
  isBackupOverdue,
};

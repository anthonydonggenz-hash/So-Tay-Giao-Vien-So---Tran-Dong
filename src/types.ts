export type GradeLevel = "preschool" | "primary" | "secondary" | "highschool";

export interface TeacherProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  school: string;
  subject: string;
  title?: string;
  avatarUrl?: string;
  schoolYear: string;
  gradeLevel: GradeLevel;
  pinCode?: string;
  autoLockMinutes?: number;
}

export interface Student {
  id: string;
  classId: string;
  code: string; // Mã học sinh
  name: string;
  gender: "male" | "female";
  birthDate?: string;
  parentPhone?: string;
  parentName?: string;
  address?: string;
  avatar?: string;
  homeroomRole?: "member" | "monitor" | "vice_monitor_study" | "vice_monitor_discipline" | "group_leader";
  groupNumber?: number; // Số tổ
  notes?: string;
  learningNeeds?: string; // Nhu cầu hỗ trợ đặc biệt
  lastObservedDate?: string; // Ngày ghi nhận gần nhất
  unobservedSessionsCount?: number;
  goals?: StudentGoal[];
}

export interface StudentGoal {
  id: string;
  studentId: string;
  title: string;
  targetDate: string;
  status: "in_progress" | "achieved" | "need_adjustment";
  progressPercent: number;
}

export interface Classroom {
  id: string;
  name: string; // VD: 8A1, 9A2
  grade: string; // 8, 9
  schoolYear: string;
  isHomeroom: boolean; // Có phải lớp chủ nhiệm không
  roomNumber?: string;
  totalStudents: number;
  subject?: string;
  groupCount?: number;
  seatingLayouts?: SeatingPlan[];
  activeSeatingId?: string;
}

export interface SeatPosition {
  row: number;
  col: number;
  studentId?: string;
}

export interface SeatingPlan {
  id: string;
  classId: string;
  name: string; // Sơ đồ thường ngày / Sơ đồ kiểm tra / Sơ đồ nhóm
  type: "daily" | "exam" | "group";
  rows: number;
  cols: number;
  seats: SeatPosition[];
  updatedAt: string;
}

export interface ScheduleItem {
  id: string;
  dayOfWeek: number; // 2 -> 7, 8 (Chủ nhật)
  period: number; // Tiết 1 - 5 (sáng), 6 - 10 (chiều)
  classId: string;
  className: string;
  subject: string;
  room?: string;
  lessonPlanId?: string;
  lessonTitle?: string;
}

export interface AttendanceRecord {
  id: string;
  classId: string;
  date: string;
  period?: number;
  studentId: string;
  status: "present" | "excused_absence" | "unexcused_absence" | "late";
  notes?: string;
}

// Sổ điểm học tập
export interface AssessmentScore {
  id: string;
  studentId: string;
  classId: string;
  semester: 1 | 2;
  scoreType: "TX" | "GK" | "CK";
  columnNumber?: number; // TX1, TX2, TX3...
  scoreValue?: number | null; // 0 - 10
  scoreGrade?: "T" | "H" | "C" | "Đ" | "CĐ"; // Cho cấp Tiểu học / Đánh giá nhận xét
  dateRecorded: string;
  note?: string;
  updatedBy?: string;
}

export interface ScoreAuditLog {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  scoreType: string;
  oldValue: number | string | null;
  newValue: number | string | null;
  reason: string;
  timestamp: string;
  author: string;
}

// Điểm ý thức tách biệt
export interface ConductEvent {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  date: string;
  period?: number;
  type: "reward" | "penalty" | "recovery"; // Thưởng | Trừ | Phục hồi
  points: number; // +1, +2, -1, -2, +3...
  category: string; // "Hăng hái phát biểu", "Giúp đỡ bạn", "Không làm bài", "Mất trật tự", "Hoàn thành bù"
  description: string;
  evidenceUrl?: string;
  recoveryTaskId?: string;
  author: string;
  isResolved?: boolean;
}

export interface RecoveryTask {
  id: string;
  studentId: string;
  studentName: string;
  conductEventId: string;
  title: string;
  description: string;
  penaltyPoints: number;
  potentialRecoveryPoints: number;
  dueDate: string;
  status: "pending" | "submitted" | "completed" | "cancelled";
  completedAt?: string;
  teacherComment?: string;
}

export interface LessonSession {
  id: string;
  classId: string;
  className: string;
  subject: string;
  lessonTitle: string;
  periodNumber: number;
  date: string;
  objectives: string[];
  materialsUsed: string[];
  attendanceDone: boolean;
  notes: string;
  // Phản tư sau tiết (30 - 60s)
  reflection?: {
    whatWorked: string; // Điều gì hiệu quả
    whatToImprove: string; // Điều gì cần chỉnh
    studentsToSupport: string[]; // Học sinh cần hỗ trợ tiếp
    newIdeas: string; // Ý tưởng muốn lưu
  };
  status: "planned" | "in_progress" | "completed";
  durationMinutes?: number;
}

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  category: "teaching" | "homeroom" | "admin" | "personal" | "pd";
  dueDate: string;
  priority: "high" | "medium" | "low";
  isCompleted: boolean;
  completedAt?: string;
  relatedClassId?: string;
  tags?: string[];
}

export interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  grade: string;
  curriculumStandard: "GDPT 2018 - CV 5512" | "Custom";
  duration: string; // 1 tiết, 2 tiết
  objectives: {
    knowledge: string;
    competencies: string;
    qualities: string;
  };
  equipment: {
    teacher: string;
    students: string;
    digitalTools: string;
  };
  activities: {
    warmup: string;
    knowledge: string;
    practice: string;
    application: string;
  };
  contentMarkdown: string;
  versions: {
    version: number;
    title: string;
    content: string;
    createdAt: string;
    note: string;
  }[];
  currentVersion: number;
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentMatrix {
  id: string;
  title: string;
  subject: string;
  grade: string;
  type: "regular" | "midterm" | "final";
  specifications: string;
  questionListMarkdown: string;
  answerKeyMarkdown: string;
  createdAt: string;
  tags: string[];
}

export interface DocumentItem {
  id: string;
  title: string;
  type: "worksheet" | "slide" | "syllabus" | "official_doc" | "rubric" | "reference";
  subject: string;
  grade: string;
  lessonName?: string;
  weekNumber?: number;
  semester?: 1 | 2;
  schoolYear: string;
  collectionName?: string; // Bài 1, Bài 2, Ôn giữa kỳ, Chủ nhiệm tháng 9, v.v.
  fileUrl?: string;
  fileSize?: string;
  tags: string[];
  version: number;
  versionsHistory?: { version: number; date: string; note: string }[];
  isFavorite: boolean;
  createdAt: string;
}

export interface LegalDoc {
  id: string;
  docNumber: string; // Số hiệu: 22/2021/TT-BGDĐT, 5512/BGDĐT-GDTrH...
  title: string;
  issuingAuthority: "Bộ GDĐT" | "Sở GDĐT" | "Phòng GDĐT" | "Trường";
  issuedDate: string;
  effectiveDate: string;
  category: "mandatory" | "school_level" | "internal";
  status: "active" | "check_needed" | "replaced";
  lastCheckedDate: string;
  summary: string;
  keyArticles: string;
  fileUrl?: string;
  tags: string[];
}

export interface PromptItem {
  id: string;
  title: string;
  purpose: string;
  toolTarget: "Gemini" | "ChatGPT" | "Claude" | "All";
  promptContent: string;
  variables: string[]; // [TÊN_BÀI], [LỚP]
  rating: number; // 1 - 5 sao
  timesUsed: number;
  versions: {
    versionNumber: number;
    content: string;
    savedAt: string;
    rating: number;
    notes: string;
  }[];
  isTriedAndEffective: boolean; // Thư viện "Đã thử & hiệu quả"
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TeachingIdea {
  id: string;
  title: string;
  subject: string;
  grade: string;
  topic: string;
  description: string;
  implementationMethod: string;
  materialsNeeded: string;
  status: "not_tried" | "tested" | "effective" | "needs_refinement" | "outstanding";
  trialsResult?: string;
  refinementNotes?: string;
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
}

export interface ProfessionalNote {
  id: string;
  title: string;
  content: string;
  category: "pedagogy" | "homeroom" | "student_case" | "meeting" | "idea" | "general";
  isPinned: boolean;
  isFavorite: boolean;
  tags: string[];
  relatedClassId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfessionalCase {
  id: string;
  title: string;
  studentAlias: string;
  context: string;
  actionTaken: string;
  outcome: string;
  lessonLearned: string;
  isEffective: boolean;
  createdAt: string;
  tags: string[];
}

export interface PDActivity {
  id: string; // Hoạt động bồi dưỡng chuyên môn
  title: string;
  organizer: string;
  date: string;
  hoursCount?: number;
  contentSummary: string;
  keyTakeaways: string;
  applicationPlan: string;
  followUpCheck30Days?: {
    dueDate: string;
    isApplied: boolean;
    reflectionNotes: string;
  };
  certificateUrl?: string;
  evidenceId?: string;
  tags: string[];
}

export interface EvidenceItem {
  id: string;
  title: string;
  type: "certificate" | "lesson_plan" | "student_product" | "teaching_aid" | "initiative" | "article" | "video" | "feedback";
  schoolYear: string;
  date: string;
  description: string;
  linkedCompetency: string; // Năng lực chuyên môn, Chuyển đổi số, Phương pháp dạy học, v.v.
  fileUrl?: string;
  thumbnailUrl?: string;
  tags: string[];
}

export interface DigitalCompetencyRadar {
  subjectExpertise: number; // 1 - 5 (Năng lực chuyên môn)
  teachingMethods: number; // 1 - 5 (Phương pháp dạy học)
  assessmentSkill: number; // 1 - 5 (Kiểm tra đánh giá)
  digitalTransformation: number; // 1 - 5 (Chuyển đổi số & AI)
  studentCare: number; // 1 - 5 (Công tác chủ nhiệm & giáo dục)
  selfDevelopment: number; // 1 - 5 (Tự học & Chia sẻ)
  lastUpdated: string;
  goals: string[];
}

export interface HomeroomCoordinationLog {
  id: string;
  classId: string;
  studentId: string;
  studentName: string;
  parentName?: string;
  date: string;
  channel?: "phone" | "zalo" | "in_person" | "meeting" | "message";
  topic?: string;
  agreedActions?: string;
  reviewDate?: string;
  status?: "discussed" | "monitoring" | "resolved";
  outcomeNotes?: string;
  contactMethod?: string;
  summary?: string;
  parentFeedback?: string;
  followUpAction?: string;
  isResolved?: boolean;
}

export interface InboxItem {
  id: string;
  title: string;
  content: string;
  type: "note" | "idea" | "task" | "prompt" | "link" | "file" | "situation";
  linkUrl?: string;
  isProcessed: boolean;
  createdAt: string;
}

export interface ReflectionReview {
  id: string;
  type: "weekly" | "monthly" | "yearly";
  periodName: string; // Tuần 3, Tháng 9/2026, Năm học 2026-2027
  date: string;
  goodPoints: string;
  improvementPoints: string;
  impressiveStudents: string;
  newIdeas: string;
  nextPeriodPriorities: string;
  aiSummaryReport?: string;
}

export interface SystemSettings {
  theme: "light" | "dark" | "system";
  accentColor: string;
  fontSize: "normal" | "large" | "extra_large";
  privacyMode: boolean; // Ẩn tên và điểm khi trình chiếu
  backupReminderDays: number;
  lastBackupDate?: string;
  activeGradeLevel: GradeLevel;
  activeSchoolYear: string;
  enableHomeroomModule: boolean;
  enablePinLock: boolean;
  pinHash?: string;
}

export interface FullAppDatabase {
  metadata: {
    appName: string;
    appVersion: string;
    schemaVersion: string;
    teacherName: string;
    schoolYear: string;
    createdAt: string;
    updatedAt?: string;
    totalClasses: number;
    totalStudents: number;
    checksum: string;
  };
  teacher: TeacherProfile;
  classes: Classroom[];
  students: Student[];
  schedules: ScheduleItem[];
  attendances: AttendanceRecord[];
  scores: AssessmentScore[];
  scoreAuditLogs: ScoreAuditLog[];
  conductEvents: ConductEvent[];
  recoveryTasks: RecoveryTask[];
  lessonSessions: LessonSession[];
  lessonPlans: LessonPlan[];
  assessmentMatrices: AssessmentMatrix[];
  quizMatrices?: AssessmentMatrix[]; // alias
  documents: DocumentItem[];
  legalDocs: LegalDoc[];
  prompts: PromptItem[];
  teachingIdeas: TeachingIdea[];
  professionalNotes: ProfessionalNote[];
  professionalCases: ProfessionalCase[];
  pedagogicalScenarios?: ProfessionalCase[]; // alias
  pdActivities: PDActivity[];
  evidences: EvidenceItem[];
  digitalRadar: DigitalCompetencyRadar;
  homeroomLogs: HomeroomCoordinationLog[];
  parentContactLogs?: HomeroomCoordinationLog[];
  tasks: TaskItem[];
  inbox: InboxItem[];
  reflections: ReflectionReview[];
  settings: SystemSettings;
  academicYear?: string;
  lastBackupDate?: string;
}

// Convenient type aliases
export type Task = TaskItem;
export type AIPromptTemplate = PromptItem;
export type QuizMatrix = AssessmentMatrix;
export type PedagogicalScenario = ProfessionalCase;
export type TeacherEvidence = EvidenceItem;
export type ParentContactLog = HomeroomCoordinationLog;

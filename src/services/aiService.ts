export interface LessonPlanGenParams {
  subject: string;
  grade: string;
  lessonTitle: string;
  duration?: string;
  targetCompetencies?: string;
  teachingMethod?: string;
  context?: string;
}

export interface QuizMatrixGenParams {
  subject: string;
  grade: string;
  topic: string;
  testType?: string;
  questionCount?: string;
  difficultyDistribution?: string;
}

export interface FeedbackGenParams {
  studentAlias: string;
  subject?: string;
  academicLevel?: string;
  conductNotes?: string;
  strengths?: string;
  improvements?: string;
  feedbackType?: string;
}

export interface ReflectionSummaryParams {
  reflectionsText: string;
  periodName?: string;
}

export interface PromptBuilderParams {
  taskGoal: string;
  subject?: string;
  grade?: string;
  toolTarget?: string;
  targetAudience?: string;
  styleTone?: string;
}

export interface ParentMessageParams {
  purpose: string;
  studentAlias?: string;
  contextDetail?: string;
  tone?: string;
}

export const AIService = {
  async generateLessonPlan(params: LessonPlanGenParams): Promise<string> {
    try {
      const res = await fetch("/api/gemini/generate-lesson-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      return data.text || "Không có nội dung trả về.";
    } catch {
      // Offline fallback template
      return `# KẾ HOẠCH BÀI DẠY (GDPT 2018 - CV 5512)
## MÔN: ${params.subject || "Toán học"} - KHỐI ${params.grade || "8"}
### BÀI: ${params.lessonTitle || "Bài học mới"}

---
### I. MỤC TIÊU
1. **Kiến thức**: Học sinh làm chủ các khái niệm trọng tâm của bài ${params.lessonTitle}.
2. **Năng lực đặc thù**: Phát triển năng lực tư duy, mô hình hóa và giải quyết vấn đề toán học.
3. **Phẩm chất**: Trung thực, chăm chỉ và trách nhiệm trong học tập.

---
### II. TIẾN TRÌNH DẠY HỌC (4 HOẠT ĐỘNG CHUẨN)
- **Hoạt động 1: Khởi động (5 phút)**: Tình huống dẫn nhập thực tiễn kích thích trí tò mò.
- **Hoạt động 2: Hình thành kiến thức (15 phút)**: Khám phá định lý và quy tắc qua phiếu học tập.
- **Hoạt động 3: Luyện tập (17 phút)**: Trạm bài tập phân hóa theo 3 mức độ.
- **Hoạt động 4: Vận dụng (8 phút)**: Bài toán liên hệ thực tiễn và hướng dẫn tự học.`;
    }
  },

  async generateQuizMatrix(params: QuizMatrixGenParams): Promise<string> {
    try {
      const res = await fetch("/api/gemini/generate-quiz-matrix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      return data.text || "Không có nội dung trả về.";
    } catch {
      return `### MA TRẬN ĐỀ VÀ BẢNG ĐẶC TẢ ${params.subject.toUpperCase()} ${params.grade}
**Chủ đề:** ${params.topic}
**Khung tỉ lệ:** 40% Nhận biết | 30% Thông hiểu | 20% Vận dụng | 10% Vận dụng cao

### ĐỀ KIỂM TRA MẪU
**Câu 1 (Nhận biết):** Phát biểu định lý và tính chất cơ bản.
**Câu 2 (Thông hiểu):** Rút gọn biểu thức và giải thích các bước tính.
**Câu 3 (Vận dụng):** Bài toán thực tế áp dụng công thức.
**Câu 4 (Vận dụng cao):** Tìm giá trị tối ưu của biểu thức.`;
    }
  },

  async generateStudentFeedback(params: FeedbackGenParams): Promise<string> {
    try {
      const res = await fetch("/api/gemini/generate-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      return data.text || "Không có nội dung trả về.";
    } catch {
      return `### GỢI Ý NHẬN XÉT SƯ PHẠM (CHUẨN 3 PHẦN):
1. **Phương án Học bạ điện tử (Ngắn gọn):**
   ${params.studentAlias} có nhiều cố gắng trong học tập môn ${params.subject || "Toán"}, tiếp thu bài tốt. Em cần tiếp tục phát huy tính cẩn thận khi làm bài để đạt kết quả cao hơn.

2. **Phương án Gửi Phụ huynh (Động viên & Chi tiết):**
   Em ${params.studentAlias} thể hiện tinh thần học tập rất đáng khen ngợi. Em nắm chắc kiến thức cơ bản và hăng hái tham gia hoạt động nhóm. Thầy cô mong em dành thêm thời gian rèn luyện các bài tập nâng cao tại nhà để ngày càng tự tin và tiến bộ vượt bậc.`;
    }
  },

  async summarizeReflection(params: ReflectionSummaryParams): Promise<string> {
    try {
      const res = await fetch("/api/gemini/reflection-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      return data.text || "Không có nội dung trả về.";
    } catch {
      return `### TỔNG HỢP PHẢN TƯ NGHỀ NGHIỆP (${params.periodName || "Giai đoạn vừa qua"})
1. **3 Điểm mạnh nổi bật:**
   - Ứng dụng phương pháp trực quan hóa giúp học sinh hào hứng tiếp thu bài mới.
   - Quản lý thời gian trên lớp hiệu quả, tích cực khen thưởng hành vi tốt.
   - Xử lý tình huống sư phạm nhân văn, hỗ trợ kịp thời học sinh gặp khó khăn.
2. **3 Vấn đề cần cải thiện:**
   - Cần tăng cường cơ hội phát biểu cho học sinh ít tương tác.
   - Rà soát các ô điểm còn thiếu trước hạn chốt sổ.
   - Thường xuyên sao lưu dữ liệu cá nhân vào Két dữ liệu JSON.
3. **3 Gợi ý hành động:**
   - Sử dụng Bộ đếm thời gian cho hoạt động nhóm 3 phút.
   - Lập kế hoạch kèm cặp 1-1 cho các học sinh đang cần hỗ trợ.
   - Chuẩn bị sẵn bộ học liệu phân hóa cho các tiết tới.`;
    }
  },

  async buildPrompt(params: PromptBuilderParams): Promise<string> {
    try {
      const res = await fetch("/api/gemini/prompt-builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      return data.text || "Không có nội dung trả về.";
    } catch {
      return `### SIÊU PROMPT TỐI ƯU CHO ${params.toolTarget || "GEMINI"}
**Mục tiêu:** ${params.taskGoal}

\`\`\`markdown
Bạn là chuyên gia sư phạm hàng đầu về môn [MÔN_HỌC] khối [LỚP].
Hãy giúp tôi thực hiện nhiệm vụ: ${params.taskGoal}.
Yêu cầu:
1. Nội dung bám sát chương trình GDPT 2018.
2. Phù hợp tâm lý lứa tuổi học sinh THCS/THPT.
3. Cung cấp câu hỏi mở, hoạt động trực quan và thang tiêu chí đánh giá rõ ràng.
\`\`\`

**Hướng dẫn:** Thay thế các biến trong dấu ngoặc vuông và paste trực tiếp vào cửa sổ AI.`;
    }
  },

  async generateParentMessage(params: ParentMessageParams): Promise<string> {
    try {
      const res = await fetch("/api/gemini/parent-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      return data.text || "Không có nội dung trả về.";
    } catch {
      return `**Mẫu tin nhắn nhanh qua Zalo/SMS:**
Kính gửi Phụ huynh em ${params.studentAlias || "học sinh"}, thầy xin thông báo về tình hình học tập gần đây của em: ${params.contextDetail || "em có nhiều tiến bộ"}. Cảm ơn Quý Phụ huynh đã luôn đồng hành cùng nhà trường!`;
    }
  },

  async askAssistant(message: string): Promise<string> {
    try {
      const res = await fetch("/api/gemini/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      return data.text || "Không có phản hồi.";
    } catch {
      return "Xin chào Thầy/Cô! Tôi là Trợ lý Sư phạm Thầy Trần Đông. Tôi có thể hỗ trợ Thầy/Cô soạn giáo án theo CV 5512, tạo ma trận đề kiểm tra, viết nhận xét không dán nhãn, hoặc gỡ rối tình huống sư phạm.";
    }
  },
};

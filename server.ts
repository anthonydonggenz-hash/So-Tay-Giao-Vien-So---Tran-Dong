import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Lazy initialize Gemini API client with required header
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set in environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "Sổ Tay Giáo Viên Số - Teacher OS 2026",
    hasApiKey: !!process.env.GEMINI_API_KEY,
  });
});

// 1. AI Lesson Plan Builder (Kế hoạch bài dạy GDPT 2018 / 5512)
app.post("/api/gemini/generate-lesson-plan", async (req, res) => {
  try {
    const { subject, grade, lessonTitle, duration, targetCompetencies, teachingMethod, context } = req.body;
    const ai = getAI();

    const prompt = `Bạn là chuyên gia sư phạm và cố vấn giáo dục hàng đầu Việt Nam cho chương trình GDPT 2018 (Công văn 5512/BGDĐT).
Hãy soạn thảo Kế hoạch bài dạy (Giáo án) chi tiết, hiện đại, phát triển phẩm chất và năng lực cho:
- Môn học: ${subject || "Toán"}
- Lớp: ${grade || "8"}
- Tên bài dạy: ${lessonTitle || "Bài học mới"}
- Thời lượng: ${duration || "1 tiết (45 phút)"}
- Định hướng năng lực/phẩm chất: ${targetCompetencies || "Tự chủ, giải quyết vấn đề, sáng tạo"}
- Phương pháp trọng tâm: ${teachingMethod || "Dạy học khám phá, làm việc nhóm, ứng dụng công nghệ"}
${context ? `- Bối cảnh bổ sung: ${context}` : ""}

Cấu trúc yêu cầu:
I. MỤC TIÊU (Về kiến thức, Năng lực chung, Năng lực đặc thù, Phẩm chất)
II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU (Giáo viên, Học sinh, Ứng dụng số/AI)
III. TIẾN TRÌNH DẠY HỌC (Chuỗi 4 hoạt động: 1. Khởi động / Mở đầu -> 2. Hình thành kiến thức mới -> 3. Luyện tập -> 4. Vận dụng / Mở rộng). Mỗi hoạt động nêu rõ: Mục tiêu, Nội dung, Sản phẩm, Tổ chức thực hiện.
IV. HƯỚNG DẪN TỰ HỌC & ĐÁNH GIÁ (Câu hỏi phản tư, phiếu học tập mẫu).

Hãy trình bày bằng Markdown chuyên nghiệp, rõ ràng, gãy gọn, thiết thực, giáo viên có thể dùng ngay.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error generating lesson plan:", error);
    res.status(500).json({ error: error.message || "Failed to generate lesson plan." });
  }
});

// 2. AI Quiz & Matrix Builder (Ma trận đề, bảng đặc tả, câu hỏi theo 4 mức độ)
app.post("/api/gemini/generate-quiz-matrix", async (req, res) => {
  try {
    const { subject, grade, topic, testType, questionCount, difficultyDistribution } = req.body;
    const ai = getAI();

    const prompt = `Bạn là chuyên gia khảo thí và đánh giá giáo dục.
Hãy lập MA TRẬN ĐỀ VÀ BỘ CÂU HỎI KIỂM TRA cho:
- Môn học: ${subject || "Khoa học tự nhiên"}
- Khối lớp: ${grade || "8"}
- Chủ đề/Bài: ${topic || "Kiểm tra định kỳ"}
- Hình thức: ${testType || "Trắc nghiệm kết hợp Tự luận"}
- Số câu: ${questionCount || "10 câu"}
- Tỉ lệ mức độ: ${difficultyDistribution || "40% Nhận biết, 30% Thông hiểu, 20% Vận dụng, 10% Vận dụng cao"}

Yêu cầu đầu ra:
1. Bảng ma trận và đặc tả yêu cầu cần đạt.
2. Đề kiểm tra hoàn chỉnh (có đề bài rõ ràng, phân loại mức độ từng câu).
3. Hướng dẫn chấm & Đáp án chi tiết, thang điểm.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error generating quiz matrix:", error);
    res.status(500).json({ error: error.message || "Failed to generate quiz matrix." });
  }
});

// 3. AI Smart Student Feedback (Theo nguyên tắc: [Điểm mạnh] + [Minh chứng] + [Bước tiếp theo], tuyệt đối không dán nhãn tiêu cực)
app.post("/api/gemini/generate-feedback", async (req, res) => {
  try {
    const { studentAlias, subject, academicLevel, conductNotes, strengths, improvements, feedbackType } = req.body;
    const ai = getAI();

    const prompt = `Bạn là giáo viên có tâm huyết và chuyên môn sư phạm xuất sắc.
Hãy viết các gợi ý nhận xét đánh giá học sinh theo chuẩn mực sư phạm hiện đại:
- Tên định danh an toàn: ${studentAlias || "Học sinh"}
- Môn học / Lĩnh vực: ${subject || "Toán"}
- Mức độ hiện tại: ${academicLevel || "Đang tiến bộ"}
- Điểm mạnh nổi bật: ${strengths || "Chăm chỉ, tích cực phát biểu"}
- Điểm cần rèn luyện thêm: ${improvements || "Cần cẩn thận hơn khi tính toán"}
- Ghi chú ý thức: ${conductNotes || "Ngoan, hợp tác tốt"}
- Loại nhận xét: ${feedbackType || "Nhận xét học bạ / sổ liên lạc"}

QUY TẮC BẮT BUỘC:
1. Tuyệt đối KHÔNG dùng từ ngữ dán nhãn tiêu cực (như "yếu", "kém", "lười", "đứng cuối").
2. Sử dụng cấu trúc 3 phần: [Điểm mạnh / Điểm nổi bật] + [Minh chứng hành vi cụ thể] + [Gợi ý / Bước tiếp theo để phát triển].
3. Hãy đưa ra 3 phương án nhận xét:
   - Phương án 1: Ngắn gọn (cho học bạ điện tử 1-2 câu).
   - Phương án 2: Chi tiết & động viên (gửi phụ huynh).
   - Phương án 3: Sư phạm chuyên sâu & hướng dẫn rèn luyện.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error generating feedback:", error);
    res.status(500).json({ error: error.message || "Failed to generate student feedback." });
  }
});

// 4. AI Reflection & Weekly Review Summarizer (3 điểm mạnh, 3 vấn đề lặp lại, 3 gợi ý)
app.post("/api/gemini/reflection-summary", async (req, res) => {
  try {
    const { reflectionsText, periodName } = req.body;
    const ai = getAI();

    const prompt = `Dưới đây là các ghi chú phản tư / nhật ký giảng dạy của giáo viên trong ${periodName || "giai đoạn vừa qua"}:
"""
${reflectionsText}
"""

Dựa trên dữ liệu phản tư trên, hãy phân tích và tổng hợp thành bản báo cáo phát triển nghề nghiệp cá nhân gồm:
1. 3 ĐIỂM MẠNH & HOẠT ĐỘNG HIỆU QUẢ NHẤT (Nêu rõ nguyên nhân thành công).
2. 3 VẤN ĐỀ / TÌNH HUỐNG LẶP LẠI CẦN CẢI THIỆN (Phân tích bối cảnh sư phạm).
3. 3 GỢI Ý HÀNH ĐỘNG CỤ THỂ CHO TUẦN/THÁNG TỚI (Phương pháp, công cụ hoặc cách quản lý lớp).

Giữ giọng điệu khách quan, thấu hiểu, mang tính động viên và nâng cao chất lượng dạy học.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error summarizing reflection:", error);
    res.status(500).json({ error: error.message || "Failed to summarize reflection." });
  }
});

// 5. AI Prompt Builder for Teachers
app.post("/api/gemini/prompt-builder", async (req, res) => {
  try {
    const { taskGoal, subject, grade, toolTarget, targetAudience, styleTone } = req.body;
    const ai = getAI();

    const prompt = `Bạn là chuyên gia Kỹ nghệ Lệnh (Prompt Engineering) chuyên sâu cho giáo dục Việt Nam.
Hãy thiết kế một Siêu Prompt hoàn chỉnh, có cấu trúc chặt chẽ, tối ưu cho công cụ AI (${toolTarget || "Gemini/ChatGPT"}), giúp giáo viên thực hiện công việc sau:
- Mục tiêu: ${taskGoal || "Soạn bài giảng tương tác"}
- Môn: ${subject || "Ngữ văn"}
- Khối lớp: ${grade || "9"}
- Đối tượng thụ hưởng: ${targetAudience || "Học sinh THCS"}
- Phong cách / Giọng điệu: ${styleTone || "Truyền cảm hứng, sư phạm chuẩn mực"}

Yêu cầu xuất ra:
1. Tên Prompt ngắn gọn & Mục đích.
2. NỘI DUNG SIÊU PROMPT (Đặt trong khối code block để giáo viên dễ copy 1 chạm, có sẵn các biến placeholder như [TÊN_BÀI], [MỤC_TIÊU], [DỮ_LIỆU_ĐẦU_VÀO]).
3. Hướng dẫn cách dùng và các biến cần thay thế.
4. Mẹo tinh chỉnh khi câu trả lời chưa ưng ý.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error building prompt:", error);
    res.status(500).json({ error: error.message || "Failed to build prompt." });
  }
});

// 6. AI Parent Communication Messages
app.post("/api/gemini/parent-message", async (req, res) => {
  try {
    const { purpose, studentAlias, contextDetail, tone } = req.body;
    const ai = getAI();

    const prompt = `Hãy soạn thảo mẫu tin nhắn gửi phụ huynh học sinh:
- Mục đích: ${purpose || "Khen ngợi sự tiến bộ vượt bậc"}
- Tên học sinh (ẩn danh/mẫu): ${studentAlias || "em"}
- Bối cảnh chi tiết: ${contextDetail || "Gần đây rất tích cực làm bài tập và hỗ trợ bạn bè trong nhóm"}
- Giọng điệu: ${tone || "Thân thiện, trân trọng, gắn kết nhà trường - gia đình"}

Yêu cầu:
1. Mẫu ngắn (cho Zalo / SMS nhanh).
2. Mẫu trang trọng (cho thư điện tử hoặc thông báo lớp).
3. Lời mở đầu và kết thúc chu đáo từ Thầy/Cô giáo.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error generating parent message:", error);
    res.status(500).json({ error: error.message || "Failed to generate message." });
  }
});

// 7. General Educational AI Assistant / Chat
app.post("/api/gemini/assistant", async (req, res) => {
  try {
    const { message, history } = req.body;
    const ai = getAI();

    const chat = ai.chats.create({
      model: "gemini-3.7-flash",
      config: {
        systemInstruction: `Bạn là "Trợ lý Sư phạm Thầy Trần Đông - Teacher OS 2026", cố vấn chuyên môn đắc lực của giáo viên Việt Nam.
Bạn am hiểu sâu sắc chương trình GDPT 2018, các thông tư 22/2021, 58, 27, công văn 5512, kỹ năng sư phạm, chuyển đổi số, tâm lý học đường và quản lý lớp học.
Lời khuyên luôn thực tế, gãy gọn, nhân văn, tôn trọng dữ liệu và tôn vinh người thầy.`,
      },
    });

    const response = await chat.sendMessage({ message });
    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in AI assistant:", error);
    res.status(500).json({ error: error.message || "Failed to respond." });
  }
});

// Vite Middleware for development & Static Serving for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Teacher OS 2026 Server running on http://localhost:${PORT}`);
  });
}

startServer();

export interface FeedbackTemplateCategory {
  category: string;
  items: {
    title: string;
    template: string;
    strengths: string;
    evidence: string;
    nextStep: string;
  }[];
}

export const feedbackTemplates: FeedbackTemplateCategory[] = [
  {
    category: "Học tập & Tư duy Logic (Toán / Khoa học)",
    items: [
      {
        title: "Tư duy logic & giải quyết vấn đề tốt",
        template: "Em có tư duy logic sắc bén, thường xuyên tìm ra cách giải độc đáo và chính xác. Khuyến khích em tiếp tục thử sức với các bài toán mở rộng và hướng dẫn các bạn trong nhóm.",
        strengths: "Tư duy logic tốt, lập luận chặt chẽ",
        evidence: "Giải quyết nhanh các bài toán vận dụng cao",
        nextStep: "Thử sức với các đề thi học sinh giỏi và dự án STEM",
      },
      {
        title: "Có tiến bộ vượt bậc về tính toán",
        template: "Em có nhiều nỗ lực và tiến bộ rõ rệt trong kỹ năng tính toán và biến đổi đại số. Em cần tiếp tục duy trì thói quen đọc kỹ đề bài và kiểm tra lại kết quả trước khi nộp.",
        strengths: "Tiến bộ nhanh, thái độ học tập kiên trì",
        evidence: "Điểm kiểm tra cải thiện đáng kể",
        nextStep: "Tập thói quen nháp cẩn thận và kiểm tra lại kết quả",
      },
      {
        title: "Đang hình thành kỹ năng và cần rèn tính cẩn thận",
        template: "Em nắm được phương pháp giải cơ bản nhưng đôi khi còn vội vàng trong các bước tính trung gian. Em nên dành thêm 2 phút rà soát lại các phép toán đổi dấu để đạt kết quả tối đa.",
        strengths: "Nắm vững lý thuyết cơ bản",
        evidence: "Thực hiện đúng hướng giải nhưng có sơ suất nhỏ ở phép tính",
        nextStep: "Trình bày từng bước rõ ràng, không nhảy cóc",
      },
      {
        title: "Cần thêm cơ hội luyện tập kiến thức nền tảng",
        template: "Em có tinh thần học hỏi và lắng nghe thầy cô. Em cần thêm cơ hội luyện tập các dạng bài củng cố mức độ 1-2 mỗi ngày để xây dựng sự tự tin vững chắc.",
        strengths: "Lắng nghe, tiếp thu tốt khi được hướng dẫn",
        evidence: "Hoàn thành tốt khi có phiếu bài tập gợi ý từng bước",
        nextStep: "Làm đều đặn phiếu củng cố 15 phút mỗi tối",
      },
    ],
  },
  {
    category: "Thái độ, Kỷ luật & Ý thức Học đường",
    items: [
      {
        title: "Gương mẫu, trách nhiệm và tích cực",
        template: "Em luôn là tấm gương sáng về tính tự giác, đi học đúng giờ, chuẩn bị bài chu đáo và luôn nhiệt tình giúp đỡ bạn bè trong các hoạt động học tập.",
        strengths: "Gương mẫu, có tinh thần trách nhiệm cao",
        evidence: "Tham gia 100% các hoạt động lớp, quản lý tổ hiệu quả",
        nextStep: "Phát huy vai trò truyền cảm hứng học tập cho tập thể",
      },
      {
        title: "Nhiệt tình phát biểu, xây dựng bài",
        template: "Em rất hăng hái tham gia đóng góp ý kiến trong giờ học, tạo không khí học tập sôi nổi cho cả lớp. Khuyến khích em tiếp tục chia sẻ các góc nhìn sáng tạo.",
        strengths: "Tự tin, hăng hái, đóng góp tích cực",
        evidence: "Thường xuyên xung phong lên bảng giải bài khó",
        nextStep: "Đồng hành và hỗ trợ thêm các bạn còn rụt rè",
      },
      {
        title: "Có chuyển biến tích cực sau khi được hỗ trợ",
        template: "Em đã thể hiện sự trưởng thành và tinh thần khắc phục đáng khen ngợi khi hoàn thành đầy đủ các nhiệm vụ được giao bù. Thầy cô ghi nhận sự cố gắng của em.",
        strengths: "Biết lắng nghe, có ý thức sửa chữa và tiến bộ",
        evidence: "Hoàn thành xuất sắc nhiệm vụ phục hồi",
        nextStep: "Duy trì phong độ và chủ động ghi chép bài đầy đủ",
      },
    ],
  },
  {
    category: "Làm việc nhóm & Giao tiếp (Chương trình GDPT 2018)",
    items: [
      {
        title: "Kỹ năng hợp tác và làm việc nhóm xuất sắc",
        template: "Em biết lắng nghe ý kiến của các thành viên, phân công công việc khoa học và dẫn dắt nhóm hoàn thành sản phẩm học tập đúng thời hạn.",
        strengths: "Khả năng lãnh đạo, gắn kết tập thể",
        evidence: "Nhóm luôn đạt điểm tối đa trong các bài thuyết trình",
        nextStep: "Chia sẻ kinh nghiệm làm việc nhóm cho các tổ khác",
      },
      {
        title: "Thuyết trình tự tin, mạch lạc",
        template: "Em có khả năng diễn đạt lưu loát, tự tin trình bày sản phẩm học tập trước lớp và trả lời phản biện một cách thuyết phục.",
        strengths: "Giao tiếp tự tin, ngôn từ trong sáng",
        evidence: "Báo cáo dự án ấn tượng, tương tác tốt với người nghe",
        nextStep: "Ứng dụng thêm công cụ trực quan và sơ đồ tư duy",
      },
    ],
  },
];

export interface ParentMessageTemplate {
  id: string;
  category: "khen_ngoi" | "nhac_nho" | "thong_bao" | "moi_hop" | "kiem_tra";
  title: string;
  shortVersion: string; // SMS / Zalo
  formalVersion: string; // Email / Thư
}

export const parentMessageTemplates: ParentMessageTemplate[] = [
  {
    id: "msg-1",
    category: "khen_ngoi",
    title: "Khen ngợi sự tiến bộ vượt bậc của học sinh",
    shortVersion: "Kính gửi Phụ huynh em [TÊN_HS], tuần này em [TÊN_HS] đã có sự tiến bộ rất đáng mừng môn Toán: hăng hái phát biểu và đạt kết quả kiểm tra tốt. Thầy khen ngợi tinh thần học tập của em và cảm ơn sự đồng hành của gia đình!",
    formalVersion: "Kính gửi Quý Phụ huynh em [TÊN_HS],\n\nTôi là [TÊN_GV], Giáo viên [CHỦ_NHIỆM/BỘ_MÔN] của em [TÊN_HS].\nTôi xin trân trọng thông báo và biểu dương sự nỗ lực vượt bậc của em trong thời gian vừa qua. Em đã rất tích cực trong giờ học, tự giác làm bài và có bước tiến rõ nét về năng lực giải quyết vấn đề.\n\nNhà trường và thầy cô rất trân trọng sự phối hợp chặt chẽ của Quý Gia đình trong việc động viên con em học tập. Chúc em tiếp tục giữ vững phong độ và gặt hái thêm nhiều thành tích tốt đẹp!\n\nTrân trọng,\n[TÊN_GV] - SĐT: [SĐT_GV]",
  },
  {
    id: "msg-2",
    category: "nhac_nho",
    title: "Nhắc nhở nhẹ nhàng và đề nghị gia đình phối hợp",
    shortVersion: "Kính gửi Phụ huynh em [TÊN_HS], hôm nay em chưa hoàn thành bài tập củng cố tại nhà. Thầy đã hướng dẫn lại trên lớp và giao phiếu rèn luyện bù. Nhờ phụ huynh nhắc em dành 20 phút tối nay để hoàn thành nhé. Cảm ơn gia đình!",
    formalVersion: "Kính gửi Quý Phụ huynh em [TÊN_HS],\n\nTôi xin phép trao đổi ngắn về tình hình học tập gần đây của em [TÊN_HS].\nTrong các tiết học vừa qua, em có dấu hiệu chưa tập trung tối đa và còn thiếu một số bài tập rèn luyện kỹ năng cơ bản. Thầy đã gặp riêng để động viên và hỗ trợ em giải tỏa các vướng mắc trong bài học.\n\nĐể giúp em theo kịp tiến độ chương trình, kính mong Quý Phụ huynh quan tâm, nhắc nhở con dành khoảng 20-30 phút ôn lại bài học và hoàn thành phiếu bài tập thầy đã giao. Thầy luôn sẵn sàng giải đáp thêm khi em cần.\n\nTrân trọng cảm ơn sự phối hợp của Quý Phụ huynh!\n[TÊN_GV] - SĐT: [SĐT_GV]",
  },
  {
    id: "msg-3",
    category: "thong_bao",
    title: "Thông báo lịch kiểm tra định kỳ và dặn dò ôn tập",
    shortVersion: "Kính gửi Phụ huynh lớp [TÊN_LỚP], vào thứ [THỨ] ngày [NGÀY], lớp sẽ có bài kiểm tra giữa kỳ môn Toán. Thầy đã gửi đề cương ôn tập trọng tâm. Nhờ phụ huynh động viên các con giữ gìn sức khỏe và ôn bài chu đáo. Chúc các con làm bài thật tốt!",
    formalVersion: "Kính gửi Quý Phụ huynh học sinh lớp [TÊN_LỚP],\n\nNhà trường xin gửi tới Quý Phụ huynh kế hoạch kiểm tra giữa học kỳ I năm học 2026-2027 đối với môn Toán như sau:\n- Thời gian kiểm tra: Tiết [TIẾT], Ngày [NGÀY]\n- Nội dung trọng tâm: Các chương I và II theo chương trình GDPT 2018\n- Hình thức: 70% Trắc nghiệm khách quan + 30% Tự luận\n\nThầy cô đã phát phiếu hướng dẫn ôn tập và ma trận đề chi tiết cho các em. Kính đề nghị Quý Phụ huynh tạo điều kiện thuận lợi về thời gian và không gian học tập tại nhà để các em đạt kết quả cao nhất.\n\nTrân trọng,\n[TÊN_GV]",
  },
  {
    id: "msg-4",
    category: "moi_hop",
    title: "Thư mời họp phụ huynh học sinh đầu năm / giữa kỳ",
    shortVersion: "Kính mời Quý Phụ huynh lớp [TÊN_LỚP] tham dự buổi Họp Phụ huynh vào lúc [GIỜ] ngày [NGÀY] tại phòng [PHÒNG]. Sự hiện diện của Quý vị là niềm vinh hạnh và nguồn động viên lớn cho các con!",
    formalVersion: "GIẤY MỜI HỌP PHỤ HUYNH HỌC SINH\n\nKính gửi: Quý Phụ huynh em [TÊN_HS] - Lớp [TÊN_LỚP]\n\nBan Giám hiệu nhà trường và Giáo viên Chủ nhiệm trân trọng kính mời Quý Phụ huynh đến tham dự buổi Họp Phụ huynh học sinh:\n- Thời gian: [GIỜ] ngày [NGÀY]\n- Địa điểm: Phòng học lớp [TÊN_LỚP], Dãy nhà [DÃY]\n- Nội dung chính:\n  1. Báo cáo tình hình học tập và rèn luyện của lớp.\n  2. Thảo luận phương hướng phối hợp giáo dục giữa gia đình và nhà trường trong năm học 2026-2027.\n  3. Trao đổi riêng về định hướng phát triển của từng học sinh.\n\nRất mong Quý Phụ huynh sắp xếp thời gian tham dự đông đủ và đúng giờ để buổi họp đạt kết quả tốt đẹp nhất.\n\nTrân trọng kính mời,\nGiáo viên Chủ nhiệm: [TÊN_GV]",
  },
];

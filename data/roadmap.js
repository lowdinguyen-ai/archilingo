window.ArchLang = window.ArchLang || {};

window.ArchLang.ROADMAP = [
  {
    phase: 1,
    badge: "Giai đoạn 1 · Tuần 1–2",
    title: "Phá băng Pinyin, Bộ gõ & Sinh tồn tin nhắn",
    subtitle: "Làm chủ 4 thanh điệu, cài bộ gõ Pinyin, tự giới thiệu bản thân chuẩn KTS và thuộc 20 câu trả lời tin nhắn công việc.",
    color: "#C94A32",
    weeks: [
      {
        id: "w1",
        week: "Tuần 1",
        title: "4 Thanh điệu, Bẫy phát âm & Tự giới thiệu",
        targetTab: "pinyin",
        tasks: [
          { id: "t1_1", text: "Nghe & đọc phân biệt 4 thanh điệu (ngang, lên, xuống-lên, xuống mạnh)", linkTab: "pinyin" },
          { id: "t1_2", text: "Luyện 4 nhóm âm dễ nhầm cho người Việt (j/q/x, zh/ch/sh/r, z/c/s, bật hơi)", linkTab: "pinyin" },
          { id: "t1_3", text: "Cài bộ gõ Chinese (Simplified) Pinyin trên máy tính & điện thoại", linkTab: "roadmap" },
          { id: "t1_4", text: "Tạo & đọc trôi chảy bài Tự giới thiệu bản thân Kiến trúc sư (3–6 câu)", linkTab: "intro" }
        ]
      },
      {
        id: "w2",
        week: "Tuần 2",
        title: "20 Câu chat sống còn & Làm quen gõ Pinyin",
        targetTab: "typing",
        tasks: [
          { id: "t2_1", text: "Thuộc nhóm từ vựng Tin nhắn sống còn (收到, 好的, 没问题, 稍等...)", linkTab: "vocab", filter: "chat" },
          { id: "t2_2", text: "Tập gõ 15 câu trả lời nhanh bằng bộ gõ Pinyin tích hợp", linkTab: "typing" },
          { id: "t2_3", text: "Hoàn thành Kịch bản chat #1: Tự giới thiệu & Nhận dự án mới", linkTab: "chat" }
        ]
      }
    ]
  },
  {
    phase: 2,
    badge: "Giai đoạn 2 · Tuần 3–6",
    title: "Mở khóa Mặt chữ, Bộ thủ & Từ vựng Kiến trúc",
    subtitle: "Nhận diện mặt chữ bằng tư duy thị giác (bộ thủ), làm chủ 120+ thuật ngữ bản vẽ, không gian, vật liệu & chỉnh sửa.",
    color: "#2B5B84",
    weeks: [
      {
        id: "w3",
        week: "Tuần 3–4",
        title: "20 Bộ thủ Kiến trúc & Thuật ngữ Bản vẽ",
        targetTab: "vocab",
        tasks: [
          { id: "t3_1", text: "Học 20 bộ thủ thị giác (木, 土, 石, 广, 宀, 门, 讠...) để nhìn chữ thấy cấu trúc", linkTab: "vocab", sub: "radicals" },
          { id: "t3_2", text: "Thuộc trọn bộ từ vựng Bản vẽ & Hồ sơ (平面图, 立面图, 剖面图, 效果图...)", linkTab: "vocab", filter: "drawings" },
          { id: "t3_3", text: "Đạt 80% trở lên ở bài Quiz Nhìn chữ Hán chọn nghĩa Anh–Việt", linkTab: "quiz" }
        ]
      },
      {
        id: "w4",
        week: "Tuần 5–6",
        title: "Không gian, Vật liệu & Chỉnh sửa phương án",
        targetTab: "vocab",
        tasks: [
          { id: "t4_1", text: "Thuộc từ vựng Không gian & Vật liệu (空间, 采光, 木材, 石材, 玻璃...)", linkTab: "vocab", filter: "materials" },
          { id: "t4_2", text: "Thuộc từ vựng Chỉnh sửa & Review (修改, 调整, 方案, 尺寸, 比例...)", linkTab: "vocab", filter: "feedback" },
          { id: "t4_3", text: "Luyện gõ câu chỉnh sửa bản vẽ không cần nhìn gợi ý Pinyin", linkTab: "typing" }
        ]
      }
    ]
  },
  {
    phase: 3,
    badge: "Giai đoạn 3 · Tuần 7–12",
    title: "Phản xạ Nghe – Nói – Nhắn tin Công việc Thực chiến",
    subtitle: "Shadowing tốc độ bản xứ, xử lý trọn vẹn các cuộc hội thoại review bản vẽ, báo tiến độ và phối hợp thi công.",
    color: "#2E7D5B",
    weeks: [
      {
        id: "w5",
        week: "Tuần 7–9",
        title: "Shadowing & Đọc theo chuẩn khẩu hình",
        targetTab: "shadowing",
        tasks: [
          { id: "t5_1", text: "Luyện Shadowing toàn bộ mẫu câu Review bản vẽ & Báo tiến độ (tốc độ 0.85x → 1.0x)", linkTab: "shadowing" },
          { id: "t5_2", text: "Bật Micro luyện đọc theo đạt từ 75% độ khớp trở lên ở 15 câu công việc", linkTab: "shadowing" },
          { id: "t5_3", text: "Hoàn thành Kịch bản chat #2 (Góp ý sửa mặt bằng) & #3 (Gửi file & Deadline)", linkTab: "chat" }
        ]
      },
      {
        id: "w6",
        week: "Tuần 10–12",
        title: "Thành thạo Gõ tự do & Phối hợp dự án song ngữ",
        targetTab: "chat",
        tasks: [
          { id: "t6_1", text: "Chuyển sang chế độ Bộ gõ thật (Native IME) để gõ bài Nghe chép chính tả", linkTab: "typing" },
          { id: "t6_2", text: "Hoàn thành Kịch bản chat #4: Phối hợp Kỹ sư Kết cấu & Thi công ở chế độ Gõ", linkTab: "chat" },
          { id: "t6_3", text: "Ôn tập Flashcard đạt tối thiểu 80 từ đã thuộc vững cả Trung – Anh – Việt", linkTab: "quiz" }
        ]
      }
    ]
  }
];

window.ArchLang.DAILY_ROUTINE = [
  {
    id: "daily_listen",
    mins: "10 phút",
    title: "Nghe & Đọc theo (Shadowing)",
    desc: "Mở 5 câu công việc, nghe chậm 0.75x rồi đọc to theo micro để quen thanh điệu.",
    tab: "shadowing"
  },
  {
    id: "daily_type",
    mins: "10 phút",
    title: "Gõ Pinyin & Chọn mặt chữ",
    desc: "Gõ lại 5–8 từ/câu bằng bộ gõ Pinyin tích hợp — gõ nhiều não tự thuộc mặt chữ.",
    tab: "typing"
  },
  {
    id: "daily_chat",
    mins: "10 phút",
    title: "Trả lời tin nhắn & Ôn Flashcard",
    desc: "Chơi 1 tình huống chat khách hàng/sếp và lật 10 thẻ từ vựng chưa thuộc.",
    tab: "chat"
  }
];

window.ArchLang.IME_GUIDE = [
  {
    os: "Windows 10 / 11",
    steps: [
      "Mở Settings → Time & language → Language & region → Add a language.",
      "Tìm và cài đặt: Chinese (Simplified, China) — 中文(中华人民共和国).",
      "Bấm tổ hợp phím Windows + Space (hoặc Alt + Shift) để chuyển nhanh Việt / Anh / Trung.",
      "Gõ Pinyin không dấu (VD: jianzhu) → bấm phím số 1–5 hoặc Space để chọn chữ 建筑."
    ]
  },
  {
    os: "iPhone / iPad (iOS)",
    steps: [
      "Vào Cài đặt (Settings) → Cài đặt chung → Bàn phím → Bàn phím → Thêm bàn phím mới.",
      "Chọn Tiếng Trung (Giản thể) → Pinyin - QWERTY.",
      "Khi nhắn tin, bấm biểu tượng quả địa cầu 🌐 để chuyển sang gõ tiếng Trung."
    ]
  },
  {
    os: "Android (Gboard)",
    steps: [
      "Mở Cài đặt bàn phím Gboard → Ngôn ngữ → Thêm bàn phím.",
      "Tìm Tiếng Trung (Giản thể) → chọn kiểu bàn phím Bính âm (Pinyin) QWERTY.",
      "Chạm giữ phím Space hoặc biểu tượng 🌐 để đổi giữa Việt – Anh – Trung."
    ]
  },
  {
    os: "macOS (MacBook)",
    steps: [
      "Mở System Settings → Keyboard → Text Input (Edit) → bấm dấu +.",
      "Chọn Chinese, Simplified → Pinyin - Simplified → Add.",
      "Dùng phím 🌐 (Fn) hoặc Control + Space để chuyển ngôn ngữ."
    ]
  }
];

window.ArchLang = window.ArchLang || {};

window.ArchLang.TONES = [
  {
    num: 1,
    name: "Thanh 1 (Âm bình)",
    mark: "ā",
    contour: "55 · Cao & phẳng",
    color: "var(--tone-1)",
    vnTip: "Đọc cao và kéo dài đều như ngân một nốt cao trong tiếng Việt, không lên không xuống.",
    svgPath: "M 12 16 L 88 16",
    examples: [
      { hanzi: "师", pinyin: "shī", meaning: "Sư / Thầy (建筑师: KTS)" },
      { hanzi: "空", pinyin: "kōng", meaning: "Không (空间: Không gian)" },
      { hanzi: "施", pinyin: "shī", meaning: "Thi (施工: Thi công)" },
      { hanzi: "妈", pinyin: "mā", meaning: "Mẹ (ví dụ kinh điển)" }
    ]
  },
  {
    num: 2,
    name: "Thanh 2 (Dương bình)",
    mark: "á",
    contour: "35 · Đi lên dứt khoát",
    color: "var(--tone-2)",
    vnTip: "Gần giống dấu sắc (´) trong tiếng Việt, lên giọng tự nhiên như khi hỏi 'Hả?'.",
    svgPath: "M 12 40 Q 48 34 88 16",
    examples: [
      { hanzi: "图", pinyin: "tú", meaning: "Đồ / Bản vẽ (图纸)" },
      { hanzi: "材", pinyin: "cái", meaning: "Tài / Vật liệu (材料)" },
      { hanzi: "墙", pinyin: "qiáng", meaning: "Tường (墙体)" },
      { hanzi: "麻", pinyin: "má", meaning: "Phiền (麻烦: Làm phiền)" }
    ]
  },
  {
    num: 3,
    name: "Thanh 3 (Thượng thanh)",
    mark: "ǎ",
    contour: "214 · Trầm xuống rồi móc nhẹ",
    color: "var(--tone-3)",
    vnTip: "Giống dấu hỏi (?) tiếng Việt nhưng trầm hơn. Trong giao tiếp nhanh thường chỉ đọc nửa trầm phía dưới.",
    svgPath: "M 12 36 Q 40 54 56 46 Q 74 36 88 24",
    examples: [
      { hanzi: "好", pinyin: "hǎo", meaning: "Tốt / OK (好的)" },
      { hanzi: "改", pinyin: "gǎi", meaning: "Sửa (修改: Chỉnh sửa)" },
      { hanzi: "整", pinyin: "zhěng", meaning: "Chỉnh (调整: Điều chỉnh)" },
      { hanzi: "马", pinyin: "mǎ", meaning: "Ngựa (马上: Ngay lập tức)" }
    ]
  },
  {
    num: 4,
    name: "Thanh 4 (Khứ thanh)",
    mark: "à",
    contour: "51 · Rơi mạnh, dứt khoát",
    color: "var(--tone-4)",
    vnTip: "Xuống giọng thật nhanh và dứt khoát từ cao xuống thấp, mạnh và gọn (hơi giống giọng quát nhẹ).",
    svgPath: "M 12 16 L 88 52",
    examples: [
      { hanzi: "建", pinyin: "jiàn", meaning: "Kiến (建筑: Kiến trúc)" },
      { hanzi: "设", pinyin: "shè", meaning: "Thiết (设计: Thiết kế)" },
      { hanzi: "面", pinyin: "miàn", meaning: "Diện / Mặt (平面图)" },
      { hanzi: "骂", pinyin: "mà", meaning: "Mắng (ví dụ kinh điển)" }
    ]
  }
];

window.ArchLang.PINYIN_TRAPS = [
  {
    group: "Nhóm mặt lưỡi: j · q · x",
    desc: "Đầu lưỡi hạ xuống chạm mặt sau răng dưới, miệng kéo ngang như mỉm cười. Rất hay xuất hiện trong từ Kiến trúc!",
    pairs: [
      { symbol: "j", approx: "giống 'ch' nhẹ, không bật hơi", sampleHanzi: "建", samplePy: "jiàn", sampleWord: "建筑 (kiến trúc)" },
      { symbol: "q", approx: "giống 'ch' nhưng BẬT HƠI mạnh", sampleHanzi: "墙", samplePy: "qiáng", sampleWord: "墙体 (tường)" },
      { symbol: "x", approx: "giống 'x' nhẹ, cười ngang", sampleHanzi: "修", samplePy: "xiū", sampleWord: "修改 (chỉnh sửa)" }
    ]
  },
  {
    group: "Nhóm uốn lưỡi: zh · ch · sh · r",
    desc: "Cong đầu lưỡi lên chạm vòm miệng trên (giống 'tr/s' miền Nam nhưng rõ hơn).",
    pairs: [
      { symbol: "zh", approx: "giống 'tr' không bật hơi", sampleHanzi: "筑", samplePy: "zhù", sampleWord: "建筑 (kiến trúc)" },
      { symbol: "ch", approx: "giống 'tr' + BẬT HƠI mạnh", sampleHanzi: "尺", samplePy: "chǐ", sampleWord: "尺寸 (kích thước)" },
      { symbol: "sh", approx: "giống 's' uốn lưỡi mạnh", sampleHanzi: "设", samplePy: "shè", sampleWord: "设计 (thiết kế)" },
      { symbol: "r", approx: "uốn lưỡi rung nhẹ (giống 'r' Anh)", sampleHanzi: "认", samplePy: "rèn", sampleWord: "确认 (xác nhận)" }
    ]
  },
  {
    group: "Nhóm đầu lưỡi thẳng: z · c · s",
    desc: "Lưỡi thẳng, chạm mặt sau răng trên. KHÔNG uốn lưỡi.",
    pairs: [
      { symbol: "z", approx: "giống 'ch/d' xì nhẹ, không bật hơi", sampleHanzi: "在", samplePy: "zài", sampleWord: "在画图 (đang vẽ)" },
      { symbol: "c", approx: "giống 'x/tx' + BẬT HƠI mạnh", sampleHanzi: "材", samplePy: "cái", sampleWord: "材料 (vật liệu)" },
      { symbol: "s", approx: "giống 'x' thẳng lưỡi", sampleHanzi: "色", samplePy: "sè", sampleWord: "颜色 (màu sắc)" }
    ]
  },
  {
    group: "Cặp Không bật hơi ↔ Bật hơi: b/p · d/t · g/k",
    desc: "Đặt tờ giấy trước miệng: âm b, d, g giấy đứng yên; âm p, t, k hơi thổi bay tờ giấy!",
    pairs: [
      { symbol: "b / p", approx: "b ≈ p nhẹ | p ≈ ph bật hơi", sampleHanzi: "平", samplePy: "píng", sampleWord: "比例 bǐlì ↔ 平面 píngmiàn" },
      { symbol: "d / t", approx: "d ≈ t nhẹ | t ≈ th bật hơi", sampleHanzi: "图", samplePy: "tú", sampleWord: "大 dà ↔ 图 tú" },
      { symbol: "g / k", approx: "g ≈ c/k nhẹ | k ≈ kh bật hơi", sampleHanzi: "空", samplePy: "kōng", sampleWord: "改 gǎi ↔ 空间 kōngjiān" }
    ]
  },
  {
    group: "Vận mẫu tròn môi: ü (v khi gõ phím!)",
    desc: "Chu môi đọc chữ 'u' nhưng bên trong lưỡi giữ vị trí chữ 'i'. MẸO GÕ PHÍM: Gõ phím 'v' thay cho 'ü' (VD: 绿 gõ 'lv').",
    pairs: [
      { symbol: "ü (gõ v)", approx: "môi tròn 'u' + âm 'i'", sampleHanzi: "绿", samplePy: "lǜ", sampleWord: "绿化 lǜhuà (cây xanh)" },
      { symbol: "ju/qu/xu", approx: "viết là u nhưng ĐỌC LÀ ü!", sampleHanzi: "区", samplePy: "qū", sampleWord: "区域 qūyù (khu vực)" },
      { symbol: "yu / yuan", approx: "y + ü (không có âm u thường)", sampleHanzi: "院", samplePy: "yuàn", sampleWord: "设计院 (viện thiết kế)" }
    ]
  }
];

window.ArchLang.INTRO_ROLES = [
  { id: "arch", zh: "建筑师", py: "jiànzhùshī", en: "Architect", vi: "Kiến trúc sư" },
  { id: "interior", zh: "室内设计师", py: "shìnèi shèjìshī", en: "Interior Designer", vi: "Nhà thiết kế nội thất" },
  { id: "landscape", zh: "景观设计师", py: "jǐngguān shèjìshī", en: "Landscape Architect", vi: "Kiến trúc sư cảnh quan" },
  { id: "bim", zh: "BIM工程师", py: "BIM gōngchéngshī", en: "BIM Engineer", vi: "Kỹ sư BIM" },
  { id: "viz", zh: "效果图设计师", py: "xiàoguǒtú shèjìshī", en: "3D Visualization Artist", vi: "Chuyên viên diễn họa 3D" },
  { id: "urban", zh: "城市规划师", py: "chéngshì guīhuàshī", en: "Urban Planner", vi: "Kiến trúc sư quy hoạch" }
];

window.ArchLang.INTRO_CITIES = [
  { zh: "越南", py: "Yuènán", en: "Vietnam", vi: "Việt Nam" },
  { zh: "河内", py: "Hénèi", en: "Hanoi", vi: "Hà Nội" },
  { zh: "胡志明市", py: "Húzhìmíng shì", en: "Ho Chi Minh City", vi: "TP. Hồ Chí Minh" },
  { zh: "岘港", py: "Xiàngǎng", en: "Da Nang", vi: "Đà Nẵng" }
];

window.ArchLang.INTRO_SOFTWARE = [
  "AutoCAD", "Revit", "Rhino", "SketchUp", "3ds Max", "Photoshop", "Lumion", "Enscape"
];

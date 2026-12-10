export type GuideCategoryId = "dang-kiem" | "quang-hoc" | "giu-zin" | "an-toan-jdm";

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface GuideFaqItem {
  question: string;
  answer: string;
}

export interface TechnicalGuide {
  slug: string;
  title: string;
  subtitle: string;
  jpTag: string;
  category: GuideCategoryId;
  categoryLabel: string;
  readMinutes: number;
  publishedAt: string;
  updatedAt: string;
  author: string;
  heroImage: string;
  excerpt: string;
  highlights: string[];
  sections: GuideSection[];
  faq: GuideFaqItem[];
  recommendedProductIds: string[];
  suggestedSimulatorMode?: "3000k" | "4300k" | "6000k";
}

export const GUIDE_CATEGORIES: Array<{ id: "all" | GuideCategoryId; label: string }> = [
  { id: "all", label: "Tất Cả Cẩm Nang" },
  { id: "dang-kiem", label: "Đăng Kiểm 2026" },
  { id: "quang-hoc", label: "Quang Học & Nhiệt Màu" },
  { id: "giu-zin", label: "Lắp Giắc Zin" },
  { id: "an-toan-jdm", label: "Phanh & An Toàn Đêm" },
];

export const TECHNICAL_GUIDES: TechnicalGuide[] = [
  {
    slug: "quy-dinh-dang-kiem-do-den-2026",
    title: "Quy Định Đăng Kiểm Độ Đèn Ô Tô 2026: 4 Nguyên Tắc Lên Bi-LED Qua Trạm Nhẹ Nhàng",
    subtitle: "Hiểu đúng tiêu chuẩn cường độ sáng, mặt cắt Cos Z-Step và kỹ thuật cắm giắc zin không cắt dây.",
    jpTag: "車検基準・光軸調整",
    category: "dang-kiem",
    categoryLabel: "Đăng Kiểm 2026",
    readMinutes: 6,
    publishedAt: "2026-11-28",
    updatedAt: "2026-12-10",
    author: "Kỹ Sư Quang Học Akari Lab",
    heroImage: "/images/build-civic-night.jpg",
    excerpt:
      "Lên Bi-LED có bị từ chối đăng kiểm không? Hướng dẫn đầy đủ các hạng mục được phép nâng cấp đèn chiếu sáng, tiêu chí đường cắt chống chói và cách canh tâm đèn chuẩn máy đo.",
    highlights: [
      "Giữ nguyên kết cấu chóa và không đục khoét dây điện zin của xe",
      "Đường cắt Cos (Low Beam) phải sắc nét, lệch phải chuẩn Z-Step tránh chói xe ngược chiều",
      "Ưu tiên nhiệt màu 4300K – 5500K – 6000K, tránh đèn xanh tím hoặc nhấp nháy sai màu",
      "Bắt buộc canh chỉnh góc nghiêng đèn bằng bảng canh Laser trước khi đi đăng kiểm",
    ],
    sections: [
      {
        heading: "1. Những hạng mục nâng cấp đèn được chấp nhận khi đăng kiểm",
        paragraphs: [
          "Theo quy chuẩn kiểm định phương tiện hiện hành, xe thay thế cụm đèn hoặc bóng tăng sáng vẫn đạt yêu cầu nếu đáp ứng đồng thời hai điều kiện: không làm thay đổi hình dáng tổng thể cụm đèn ngoài và đảm bảo các thông số quang học trên máy đo (cường độ sáng tối thiểu ≥ 10.000 cd, tâm chùm sáng đúng vùng quy định).",
          "Các dòng Bi-LED 3.0 inch lắp bằng pat chuyên dụng theo từng mẫu xe (Toyota, Honda, Mazda, Ford, Hyundai) hoặc Bi-LED Mini H4 chân xoáy giúp giữ nguyên khung chóa và về zin dễ dàng bất cứ lúc nào.",
        ],
        bullets: [
          "Cường độ ánh sáng đủ mạnh nhưng tập trung đúng mặt đường, không tán xạ lên mắt tài xế đối diện.",
          "Ánh sáng trắng hoặc vàng nhạt đồng nhất ở cả hai bên trái/phải.",
          "Hệ thống công tắc bật/tắt Cos – Pha hoạt động tách bạch, đèn báo pha trên taplo sáng bình thường.",
        ],
      },
      {
        heading: "2. Tại sao mặt cắt Cos Z-Step quan trọng hơn công suất Watt?",
        paragraphs: [
          "Nhiều chủ xe chọn mua bóng công suất cao nhưng gắn vào chóa phản xạ halogen cũ khiến ánh sáng bị loe rộng, vừa giảm tầm nhìn dưới mưa vừa bị đánh trượt đăng kiểm vì lỗi chói lóa (Glare).",
          "Bi-LED Projector có thấu kính hội tụ và màn trập kim loại cắt phần tia sáng thừa phía trên đường chân trời. Nhờ đó, phần đường phía trước sáng gấp 4–5 lần bóng zin nhưng từ tầm gương chiếu hậu xe đối diện trở lên hoàn toàn dịu mắt.",
        ],
        table: {
          headers: ["Tiêu chí kiểm tra", "Bóng LED rẻ không thấu kính", "Bi-LED Projector / Mini H4 chuẩn JDM"],
          rows: [
            ["Mặt cắt Cos (Cutoff)", "Mờ nhòe, hắt sáng lên cao", "Đường cắt Z-Step phẳng sắc nét"],
            ["Độ bám đường mưa đêm", "Dễ bị lóa sương mù trước kính", "Tập trung xuống mặt nhựa ướt"],
            ["Khả năng qua máy đo đăng kiểm", "Rủi ro lệch tâm cao", "Đạt chuẩn khi canh đúng độ cao"],
            ["Thi công dây điện", "Thường chích nối thủ công", "Cắm giắc Plug & Play + cầu chì riêng"],
          ],
        },
        tip: "Mẹo từ thợ đêm Akari: Nếu xe đang dùng chóa H4 (Vios, Xpander, City, Accent) và bạn muốn tuyệt đối không khui mặt kính đèn, hãy chọn Bi-LED Mini H4 Yokocho Mini-Z — lắp xong trong 15 phút vẫn có mặt cắt sắc lẹm.",
      },
      {
        heading: "3. Checklist 3 bước trước khi đưa xe vào trạm đăng kiểm",
        paragraphs: [
          "Trước lịch đăng kiểm 1–2 ngày, bạn nên kiểm tra nhanh độ cân bằng của hai bên đèn trên mặt phẳng cách tường 7–10 mét hoặc ghé trực tiếp xưởng Akari Yokocho để kỹ thuật viên cân chỉnh miễn phí bằng thước Laser.",
        ],
        bullets: [
          "Tắt chế độ đèn trang trí phụ (như đèn gầm đỏ/RGB) bằng công tắc ngắt riêng khi lưu thông ban ngày và khi vào dây chuyền kiểm định.",
          "Vệ sinh mặt kính mica đèn pha sạch ố vàng để tia sáng không bị tán xạ khi qua máy đo.",
          "Kiểm tra ốc chỉnh cao/thấp: tâm sáng Cos ở khoảng cách 10m phải thấp hơn chiều cao tâm đèn trên xe khoảng 10–15 cm.",
        ],
      },
    ],
    faq: [
      {
        question: "Lắp Bi-Gầm 3000K phá sương có ảnh hưởng đăng kiểm không?",
        answer:
          "Đèn sương mù (Bi-Gầm) nằm đúng vị trí hốc cản dưới zin, ánh sáng vàng 3000K hoặc trắng 6000K có đường cắt thấp sát mặt đường và lắp bằng pat zin hoàn toàn phù hợp tiêu chuẩn vận hành an toàn.",
      },
      {
        question: "Akari Yokocho có hỗ trợ cân chỉnh lại góc đèn miễn phí không?",
        answer:
          "Mọi khách hàng có đơn hàng hoặc phiếu bảo hành điện tử tại Akari Yokocho đều được đặt lịch cân chỉnh góc chiếu Laser miễn phí tại xưởng Quận 7 (TP.HCM) hoặc Cầu Giấy (Hà Nội).",
      },
    ],
    recommendedProductIds: ["akari-biled-yami-v9", "yokocho-miniz-h4", "kuro-fog-kitsune-f30"],
    suggestedSimulatorMode: "4300k",
  },
  {
    slug: "chon-nhiet-mau-3000k-4300k-6000k",
    title: "3000K vs 4300K vs 6000K: Chọn Nhiệt Màu Nào Cho Cao Tốc Mưa Đêm & Đèo Sương Mù?",
    subtitle: "Giải mã vật lý tán xạ ánh sáng dưới mưa đêm để không chọn nhầm nhiệt màu gây mỏi mắt.",
    jpTag: "色温度・雨夜視界",
    category: "quang-hoc",
    categoryLabel: "Quang Học & Nhiệt Màu",
    readMinutes: 5,
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-10",
    author: "Akari Optics Team",
    heroImage: "/images/build-ranger-rain.jpg",
    excerpt:
      "Trắng 6000K nhìn cực sang nhưng đi mưa lớn lại dễ bị chìm ánh sáng? Cùng phân tích bảng so sánh thực chiến 3000K, 4300K và 6000K và công thức phối 2 tầng ánh sáng chuẩn JDM.",
    highlights: [
      "3000K (Vàng đậm): Bước sóng dài xuyên sương mù và mưa rào cực tốt cho Bi-Gầm",
      "4300K – 5500K (Vàng nắng / Trắng ấm): Cân bằng nhất cho đèn Pha-Cos chính đi đa địa hình",
      "6000K (Trắng lạnh): Cắt nét vạch kẻ đường khô và biển báo phản quang trên cao tốc",
      "Công thức vàng của giới chơi xe đêm: Bi-LED chính 5500K/6000K + Bi-Gầm 3000K đổi 3 màu",
    ],
    sections: [
      {
        heading: "1. Vì sao cùng 1 công suất nhưng 3000K xuyên mưa tốt hơn 6000K?",
        paragraphs: [
          "Ánh sáng có nhiệt màu càng cao (6000K trở lên) chứa tỷ lệ bước sóng xanh lam càng lớn. Khi gặp hạt nước mưa hoặc màn sương dày trên đèo Bảo Lộc, Tam Đảo, ánh sáng xanh bị tán xạ ngược lại mắt người lái (hiện tượng tán xạ Rayleigh), tạo ra bức tường trắng mờ trước kính lái.",
          "Ngược lại, ánh sáng vàng 3000K và vàng nắng 4300K có bước sóng dài hơn, ít bị giọt nước phân tán nên bám chặt xuống mặt đường nhựa ướt đen, giúp tài xế nhận diện ổ gà và mép đường sớm hơn 1.5–2 giây.",
        ],
        table: {
          headers: ["Nhiệt màu", "Sắc ánh sáng", "Đi phố khô & cao tốc", "Mưa rào & sương mù", "Khuyến nghị lắp đặt"],
          rows: [
            ["3000K", "Vàng đậm phá sương", "Trung bình", "Xuất sắc (9.5/10)", "Bi-Gầm cản dưới"],
            ["4300K", "Vàng nắng ấm mắt", "Rất tốt (9/10)", "Rất tốt (9/10)", "Pha/Cos chính đi tỉnh"],
            ["5500K", "Trắng tự nhiên ban ngày", "Xuất sắc (9.5/10)", "Tốt (8/10)", "Bi-LED đa dụng phố + tỉnh"],
            ["6000K", "Trắng lạnh JDM sắc nét", "Xuất sắc (10/10)", "Khá (7/10)", "Bi-LED chính kết hợp Bi-Gầm 3000K"],
          ],
        },
      },
      {
        heading: "2. Công thức phối đèn 2 tầng 'Phố Đêm Không Điểm Mù'",
        paragraphs: [
          "Thay vì ép một cặp đèn phải gánh mọi điều kiện thời tiết, cấu hình tối ưu nhất mà 80% khách hàng Civic, Mazda 3, Fortuner và Ranger tại Akari Yokocho lựa chọn là chia 2 tầng ánh sáng độc lập:",
        ],
        bullets: [
          "Tầng trên (Đèn chính): Lắp Bi-LED Akari Yami V9 ở dải 5500K hoặc 6000K để có đường cắt sắc bén và tầm chiếu pha Laser cực xa trên cao tốc.",
          "Tầng dưới (Hốc gầm): Lắp Bi-Gầm Kitsune F30 3 nhiệt màu (3000K / 4300K / 6000K). Trời khô bật 6000K đồng bộ màu sang trọng; gặp mưa lớn chỉ cần nháy công tắc chuyển ngay xuống 3000K vàng phá sương.",
        ],
        tip: "Bạn có thể thử trực tiếp sự khác biệt giữa 3000K, 4300K và 6000K ngay trên Phòng Thử Tia Sáng Mưa Đêm ở trang chủ trước khi quyết định.",
      },
    ],
    faq: [
      {
        question: "Bi-Gầm 3 nhiệt màu đổi màu bằng cách nào?",
        answer:
          "Kitsune F30 dùng chip LED đa nhân tích hợp sẵn trong thấu kính: bạn chỉ cần tắt/bật nhanh công tắc đèn gầm zin trên cần vô lăng để chuyển vòng tròn 3000K → 4300K → 6000K, không cần chế thêm nút ngoài.",
      },
      {
        question: "Đi phố 80% thời gian thì nên chọn 5500K hay 6000K cho Bi-LED chính?",
        answer:
          "Nếu xe bạn đã có Bi-Gầm 3000K thì 6000K nhìn cực sắc và hiện đại. Nếu chỉ nâng cấp duy nhất cặp đèn chính và hay đi tỉnh ban đêm, 4300K hoặc 5500K sẽ đỡ mỏi mắt hơn nhiều khi chạy đường dài.",
      },
    ],
    recommendedProductIds: ["kuro-fog-kitsune-f30", "akari-biled-yami-v9", "shinigami-led-bulb-h11"],
    suggestedSimulatorMode: "3000k",
  },
  {
    slug: "nang-cap-den-giu-choa-zin-h4-h11",
    title: "Nâng Cấp Đèn Tăng Sáng Giữ Chóa Zin: So Sánh Bóng LED Osram vs Bi-LED Mini H4",
    subtitle: "Dành cho chủ xe Vios, Xpander, Accent, City muốn sáng gấp 3–4 lần mà không cần khui đèn.",
    jpTag: "純正ヘッドライト維持",
    category: "giu-zin",
    categoryLabel: "Lắp Giắc Zin",
    readMinutes: 5,
    publishedAt: "2026-12-04",
    updatedAt: "2026-12-10",
    author: "Kỹ Thuật Viên Trưởng Kaito",
    heroImage: "/images/miniz-h4-bulb.jpg",
    excerpt:
      "Xe mới lấy hãng ngại khui mặt kính đèn sợ mất bảo hành hoặc hấp hơi nước? Đọc ngay bài so sánh chi tiết giữa thay bóng LED Shinigami và lắp Bi-LED Mini-Z H4.",
    highlights: [
      "Cả hai giải pháp đều cắm giắc zin 100%, không cắt dây, tự tháo lắp trong 10–15 phút",
      "Bóng LED Shinigami phù hợp xe đã có sẵn bi cầu halogen (Camry, Mazda 3, Civic, Tucson)",
      "Bi-LED Mini-Z H4 là lựa chọn số 1 cho xe dùng chóa phản xạ H4 (Vios, Xpander, City, Accent)",
      "Giữ kín chụp cao su chống bụi nguyên bản — tuyệt đối không hấp hơi nước",
    ],
    sections: [
      {
        heading: "1. Phân biệt 2 loại đèn nguyên bản trên xe phổ thông Việt Nam",
        paragraphs: [
          "Trước khi mua bóng tăng sáng, điều quan trọng nhất là nhìn vào cụm đèn xe bạn xem bên trong là chóa phản xạ (nhìn thấy trực tiếp bóng đèn và gương cầu lõm) hay đã có sẵn thấu kính bi cầu (Projector).",
          "Xe đã có sẵn thấu kính bi cầu halogen (như Mazda 3 đời cũ, Hyundai Tucson, Toyota Camry/Fortuner bản có bi) chỉ cần thay cặp bóng LED chuẩn tâm tim Shinigami H11/9005 là mặt cắt đã đẹp sẵn mà chi phí chỉ hơn 1.6 triệu.",
          "Ngược lại, xe dùng chóa phản xạ H4 (Toyota Vios, Mitsubishi Xpander, Honda City, Hyundai Accent bản tiêu chuẩn) nếu lắp bóng LED thường dễ bị tán xạ. Lúc này Bi-LED Mini H4 tích hợp sẵn thấu kính lồi ngay trên thân bóng sẽ tạo đường cắt Cos sắc nét ngang ngửa độ bi lớn.",
        ],
        table: {
          headers: ["Hạng mục", "Bóng LED Shinigami (H11/H7/9005)", "Bi-LED Mini-Z H4 (Có thấu kính)"],
          rows: [
            ["Mức giá tham khảo", "1.650.000 ₫ / cặp", "2.450.000 ₫ / cặp"],
            ["Thời gian lắp đặt", "10 phút Plug & Play", "15 phút Plug & Play"],
            ["Xe phù hợp nhất", "Xe đã có bi halogen / đèn pha rời", "Xe chóa phản xạ H4 (Vios, Xpander...)"],
            ["Độ sắc mặt cắt Cos", "Phụ thuộc chóa/bi nguyên bản", "Tự tạo mặt cắt Z-Step độc lập"],
            ["Bảo hành điện tử", "24 tháng 1 đổi 1", "24 tháng 1 đổi 1"],
          ],
        },
      },
      {
        heading: "2. Lưu ý lắp đặt tại nhà để đạt độ sáng tối đa",
        paragraphs: [
          "Khi tự thay bóng tại nhà, 90% lỗi ánh sáng bị lệch đến từ việc xoay sai góc chip LED hoặc đóng chưa khít chụp cao su chống bụi sau chóa.",
        ],
        bullets: [
          "Với bóng LED Shinigami: đặt hai mặt chip LED hướng ngang 3 giờ và 9 giờ để dải sáng trải đều sang hai bên lề đường.",
          "Với Bi-LED Mini-Z H4: kiểm tra chữ 'TOP' hướng thẳng lên trên và xoay vòng khóa chỉnh đường cắt nằm ngang song song mặt đường.",
          "Kết hợp thêm cặp còi sò đôi PIAA chống nước (cắm giắc chia zin) để tăng độ an toàn khi vượt xe trong mưa.",
        ],
      },
    ],
    faq: [
      {
        question: "Tự lắp ở tỉnh xa có được hướng dẫn video call không?",
        answer:
          "Có. Sau khi nhận hàng, kỹ thuật viên Akari Yokocho hỗ trợ gọi Zalo video 1-1 hướng dẫn xoay đúng tâm tim đèn và canh góc chiếu chuẩn ngay tại gara nhà bạn.",
      },
    ],
    recommendedProductIds: ["yokocho-miniz-h4", "shinigami-led-bulb-h11", "piaa-horn-kabuki"],
    suggestedSimulatorMode: "4300k",
  },
  {
    slug: "combo-an-toan-dem-phanh-4-piston-va-den-hau-oled",
    title: "Combo Chạy Đêm Toàn Diện: Phanh 4-Piston Chịu Nhiệt, Đèn Hậu Khói OLED & Còi Chống Nước",
    subtitle: "Độ đèn sáng thôi chưa đủ — hoàn thiện khả năng dừng khẩn cấp và tín hiệu cảnh báo phía sau.",
    jpTag: "夜間安全・制動力強化",
    category: "an-toan-jdm",
    categoryLabel: "Phanh & An Toàn Đêm",
    readMinutes: 5,
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-10",
    author: "Tokyo Garage Division",
    heroImage: "/images/build-mazda3-tokyo.jpg",
    excerpt:
      "Khi ánh sáng phía trước giúp bạn chạy tự tin hơn ở 100 km/h trên cao tốc đêm, hệ thống phanh 4-piston, đèn hậu OLED xuyên mưa và còi sò 112dB chính là lớp bảo vệ còn lại.",
    highlights: [
      "Cùm phanh 4-piston đối xứng giảm hiện tượng mất phanh nhiệt (Brake Fade) khi đổ đèo",
      "Đèn hậu LED khói Oni Sequential xuyên mưa tốt, xi-nhan chạy đuổi tăng nhận diện chuyển làn",
      "Còi sò đôi PIAA 400/500Hz miệng úp chống nước lụt — không bị rè sau cơn mưa lớn",
      "Đèn gầm đỏ huyết Yokocho IP67 tăng điểm nhấn Tokyo Midnight với công tắc ngắt riêng",
    ],
    sections: [
      {
        heading: "1. Vì sao nâng cấp phanh 4-piston nên đi cùng gói ánh sáng cao tốc?",
        paragraphs: [
          "Cùm phanh zin 1-piston trên nhiều dòng sedan và CUV Nhật có lực ép không đều giữa hai mặt má phanh khi phanh gấp liên tục từ 100 km/h xuống 40 km/h hoặc khi đổ đèo dài.",
          "Cùm phanh nhôm rèn 7075 4-piston đối xứng phân bổ lực kẹp đều cả hai phía đĩa xẻ rãnh thoát khí, kết hợp dây dầu thép bện giúp chân phanh chắc gọn, tuyến tính và chịu nhiệt tới 850°C.",
        ],
        bullets: [
          "Lắp vừa đẹp trên mâm 17 inch trở lên chuẩn PCD 5x114.3 (Honda Civic, Mazda 3, Toyota Camry).",
          "Sử dụng má phanh gốm ít bụi đen, giữ bộ mâm luôn sạch sẽ.",
          "Gia công pat CNC theo đúng mã moay-ơ xe, không độ chế cắt hàn.",
        ],
      },
      {
        heading: "2. Tín hiệu phía sau và âm thanh cảnh báo trong đêm mưa",
        paragraphs: [
          "Trong mưa lớn, xe chạy sau thường khó phân biệt đèn phanh sợi đốt mờ yếu. Cụm đèn hậu OLED khói Oni Sequential có tốc độ sáng tức thời 0.01 giây cùng dải xi-nhan chạy đuổi giúp xe sau phản xạ phanh sớm hơn tới 6–8 mét ở tốc độ cao tốc.",
          "Đi kèm là cặp còi sò đôi PIAA Bass Horn 400/500Hz chuẩn Nhật có màng lọc chống nước mưa bắn khoang máy, mang lại âm thanh trầm ấm, dứt khoát và sang trọng.",
        ],
        tip: "Gợi ý tiết kiệm: Bạn có thể vào trang Bộ Phối Xe Đêm (/build-xe) ghép 3–4 hạng mục cùng lúc để tự động kích hoạt giảm giá Combo 5%–10% và miễn phí công lắp đặt.",
      },
    ],
    faq: [
      {
        question: "Cùm phanh 4-piston hàng Đặt Nhật mất bao lâu thì về tới xưởng?",
        answer:
          "Thời gian đặt đúng mã pat CNC theo xe khoảng 7 ngày làm việc. Bạn có thể bấm 'Báo Tôi Khi Có Hàng' trực tiếp trong trang chi tiết sản phẩm để xưởng giữ suất và nhắn Zalo ngay khi về kho.",
      },
    ],
    recommendedProductIds: [
      "tokyogarage-caliper-4pot",
      "yokocho-tail-oni-seq",
      "piaa-horn-kabuki",
      "yokocho-underbody-amber",
    ],
    suggestedSimulatorMode: "6000k",
  },
];

export function getGuideBySlug(slug: string): TechnicalGuide | undefined {
  return TECHNICAL_GUIDES.find((guide) => guide.slug === slug);
}

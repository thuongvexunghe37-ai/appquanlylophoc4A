import { Student, ParentMessage, TuitionBill } from "./types";

export const initialStudents: Student[] = [
  {
    id: "ST-001",
    name: "Nguyễn Khánh An",
    gender: "Nữ",
    ageMonths: 48, // 4 tuổi
    heightCm: 101.5,
    weightKg: 15.2,
    allergyHistory: "Không dị ứng",
    status: "Đang học",
    avatar: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=150&h=150",
    parentName: "Nguyễn Văn Hùng",
    parentPhone: "0901 234 567"
  },
  {
    id: "ST-002",
    name: "Trần Đăng Bình",
    gender: "Nam",
    ageMonths: 36, // 3 tuổi
    heightCm: 94.2,
    weightKg: 13.8,
    allergyHistory: "Dị ứng hải sản (tôm, cua)",
    status: "Đang học",
    avatar: "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&q=80&w=150&h=150",
    parentName: "Phạm Hồng Ngọc",
    parentPhone: "0912 345 678"
  },
  {
    id: "ST-003",
    name: "Phạm Phương Linh",
    gender: "Nữ",
    ageMonths: 52,
    heightCm: 104.8,
    weightKg: 14.5, // Hơi nhẹ cân
    allergyHistory: "Dị ứng mật ong",
    status: "Đang học",
    avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=150&h=150",
    parentName: "Phạm Quốc Bảo",
    parentPhone: "0987 654 321"
  },
  {
    id: "ST-004",
    name: "Lê Gia Dương",
    gender: "Nam",
    ageMonths: 60, // 5 tuổi
    heightCm: 112.1,
    weightKg: 22.8, // Hơi hướng thừa cân
    allergyHistory: "Dị ứng bột mì, bơ sữa",
    status: "Nghỉ có phép",
    avatar: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&q=80&w=150&h=150",
    parentName: "Lê Anh Tuấn",
    parentPhone: "0934 567 890"
  },
  {
    id: "ST-005",
    name: "Phan Đỗ Hoàng Vy",
    gender: "Nữ",
    ageMonths: 42,
    heightCm: 98.6,
    weightKg: 14.9,
    allergyHistory: "Không dị ứng",
    status: "Đang học",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150",
    parentName: "Đỗ Thùy Trang",
    parentPhone: "0965 432 109"
  }
];

export const initialMessages: ParentMessage[] = [
  {
    id: "MSG-001",
    sender: "Phạm Hồng Ngọc",
    childName: "Trần Đăng Bình",
    content: "Chào cô giáo, chiều nay nhà trường có tổ chức tiệc buffet ngọt. Nhờ các cô lưu ý tránh tuyệt đối chả giò tôm cua hoặc bất cứ thứ gì dính tới hải sản vì bé Bình có tiền sử dị ứng cực kỳ nặng ạ.",
    date: "2026-06-23T07:15:00-07:00"
  },
  {
    id: "MSG-002",
    sender: "Lê Anh Tuấn",
    childName: "Lê Gia Dương",
    content: "Bé Dương sáng nay ngủ dậy có triệu chứng ho khan nhẹ và nghẹt mũi, tôi có dặn thuốc riêng bỏ vào cặp cho bé uống lúc 11h. Nhờ cô giám sát hộ, nếu cháu mệt mỏi hay nóng đầu thì nhờ cô gọi báo tôi đón sớm.",
    date: "2026-06-23T08:02:00-07:00"
  },
  {
    id: "MSG-003",
    sender: "Nguyễn Văn Hùng",
    childName: "Nguyễn Khánh An",
    content: "Học phí tháng này nhà trường tăng thêm 15% quỹ dã ngoại nhưng gia đình thấy các bé rất ít được đi cơ sở thực tế chủ đề thiên nhiên. Nhà trường xem xét có kế hoạch dã ngoại cụ thể hơn không.",
    date: "2026-06-23T06:45:00-07:00"
  }
];

export const initialTuitionBills: TuitionBill[] = [
  {
    id: "BILL-001",
    studentId: "ST-001",
    studentName: "Nguyễn Khánh An",
    baseFee: 3500000,
    mealFee: 1200000,
    extracurricularFee: 600000,
    discount: 200000,
    status: "Đã thanh toán",
    dueDate: "2026-06-30"
  },
  {
    id: "BILL-002",
    studentId: "ST-002",
    studentName: "Trần Đăng Bình",
    baseFee: 3500000,
    mealFee: 1100000,
    extracurricularFee: 400000,
    discount: 0,
    status: "Chưa thanh toán",
    dueDate: "2026-06-30"
  },
  {
    id: "BILL-003",
    studentId: "ST-003",
    studentName: "Phạm Phương Linh",
    baseFee: 3500000,
    mealFee: 1200000,
    extracurricularFee: 800000,
    discount: 500000,
    status: "Đã thanh toán",
    dueDate: "2026-06-30"
  },
  {
    id: "BILL-004",
    studentId: "ST-004",
    studentName: "Lê Gia Dương",
    baseFee: 3500000,
    mealFee: 800000,
    extracurricularFee: 300000,
    discount: 0,
    status: "Chưa thanh toán",
    dueDate: "2026-06-30"
  }
];

export const predefinedThemes = [
  { theme: "Bé Khám Phá Rừng Xanh", ageGroup: "3-4 tuổi", key: "rung_xanh" },
  { theme: "Thế Giới Cỏ Cây Hoa Lá", ageGroup: "4-5 tuổi", key: "co_cay" },
  { theme: "Nước và Những Điều Kỳ Diệu", ageGroup: "5-6 tuổi", key: "nuoc" },
  { theme: "Sinh Vật Biển Vui Nhộn", ageGroup: "4-5 tuổi", key: "bien" },
  { theme: "Nghề Nghiệp Của Bố Mẹ", ageGroup: "3-4 tuổi", key: "nghe_nghiep" }
];

export const sampleVoiceMemos = [
  "Bé Phương Linh cần dặn là uống sê-rô ho 10ml sau giờ ngủ trưa, nhờ bé Linh uống thêm nước ấm.",
  "Hội ý giáo viên hôm nay: Cần chuẩn bị phấn vẽ ngoài sân và các khối gỗ nhỏ lắp ráp theo chủ đề phương tiện giao thông tuần sau cho lớp 4-5 tuổi.",
  "Phụ huynh bé Đăng Bình báo chiều nay đón muộn lúc 18h do mẹ bận việc đột xuất cơ quan."
];

export interface Student {
  id: string;
  name: string;
  gender: "Nam" | "Nữ";
  ageMonths: number;
  heightCm: number;
  weightKg: number;
  allergyHistory: string;
  status: "Đang học" | "Nghỉ có phép" | "Vắng mặt";
  avatar: string;
  parentName: string;
  parentPhone: string;
}

export interface AIParsedSpeech {
  category: "dan_thuoc" | "nhan_xet" | "lich_trinh";
  categoryLabel: string;
  summary: string;
  actionableItems: string[];
  confidence: number;
  rawText: string;
}

export interface AISentimentReport {
  overallCsat: number;
  sentimentSummary: string;
  alertIndicator: "GREEN" | "YELLOW" | "RED";
  alertReason: string;
  insights: {
    topic: string;
    rating: string;
    feedback: string;
  }[];
  suggestedEmpathyReplies: {
    targetUser: string;
    promptUsage: string;
  }[];
}

export interface AILessonPlan {
  theme: string;
  ageGroup: string;
  stories: {
    title: string;
    type: string;
    description: string;
  }[];
  poems: {
    title: string;
    type: string;
    description: string;
  }[];
  games: {
    title: string;
    type: string;
    description: string;
  }[];
  nationalStandards: string;
}

export interface StudentBMIRereport {
  bmi: string;
  bmiCategory: string;
  nationalStandardCheck: string;
  nutritionalAdvice: string;
  allergyWatchChecklist: string[];
  epidemicAlert: string;
}

export interface ParentMessage {
  id: string;
  sender: string;
  childName: string;
  content: string;
  date: string;
  replySent?: string;
}

export interface TuitionBill {
  id: string;
  studentId: string;
  studentName: string;
  baseFee: number;
  mealFee: number;
  extracurricularFee: number;
  discount: number;
  status: "Đã thanh toán" | "Chưa thanh toán";
  dueDate: string;
}

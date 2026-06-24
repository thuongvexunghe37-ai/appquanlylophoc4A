import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize GoogleGenAI SDK safely
// We must set the User-Agent header to 'aistudio-build' in httpOptions for telemetry.
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("⚠️ Warning: GEMINI_API_KEY environment variable is not defined. AI features will fallback to dummy responses.");
}

// Helper to sanitize markdown responses or parse JSON responses safely
function extractJsonFromMarkdown(text: string): any {
  try {
    let cleanText = text.trim();
    if (cleanText.startsWith("```json")) {
      cleanText = cleanText.substring(7);
    }
    if (cleanText.endsWith("```")) {
      cleanText = cleanText.substring(0, cleanText.length - 3);
    }
    return JSON.parse(cleanText.trim());
  } catch (err) {
    console.error("Failed to parse JSON from response:", text, err);
    throw new Error("Invalid format received from AI model");
  }
}

// 1. Lesson Plan Generator Endpoint
app.post("/api/gemini/suggest-lesson-plan", async (req, res) => {
  const { theme, ageGroup } = req.body;
  if (!theme || !ageGroup) {
    return res.status(400).json({ error: "Missing theme or ageGroup" });
  }

  if (!ai) {
    // Fallback if no API key
    return res.json({
      context: `Gợi ý học liệu cho chủ đề "${theme}" - Độ tuổi ${ageGroup}`,
      recommendation: {
        theme,
        ageGroup,
        stories: [
          { title: "Câu chuyện chủ đề hoạ lá", type: "Truyện kể", description: "Câu chuyện dân gian kể về thiên nhiên và sự phát triển của cây cối." }
        ],
        poems: [
          { title: "Bài thơ mầm non tươi xanh", type: "Thơ", description: "Bài thơ ngắn dễ thuộc lòng giúp trẻ phát triển ngôn ngữ." }
        ],
        games: [
          { title: "Trò chơi tìm kiếm màu lá", type: "Hoạt động vận động", description: "Phát triển tư duy phân loại màu sắc và vận động nhẹ nhàng ngoài trời." }
        ],
        nationalStandards: "Đáp ứng chuẩn phát triển nhận thức và thẩm mỹ liên quan đến chủ đề thiên nhiên mầm non quốc gia."
      },
      advice: "Giáo viên nên tổ chức hoạt động ngoài trời kết hợp quan sát hiện vật trực quan."
    });
  }

  try {
    const prompt = `Hãy thiết kế các học liệu giáo dục mầm non chi tiết phù hợp với Khung chuẩn phát triển trẻ em mầm non Việt Nam.
Chủ đề tuần: "${theme}"
Độ tuổi của trẻ: "${ageGroup}"

Vui lòng trả về kết quả dưới định dạng JSON có cấu trúc chính xác sau:
{
  "theme": "Chủ đề",
  "ageGroup": "Độ tuổi",
  "stories": [
    { "title": "Tên truyện mầm non gợi ý", "type": "Truyện kể / Truyện ngụ ngôn", "description": "Tóm tắt ngắn gọn cốt truyện và ý nghĩa giáo dục" }
  ],
  "poems": [
    { "title": "Tên bài thơ mầm non phù hợp", "type": "Thơ / Đồng dao", "description": "Ý nghĩa bài thơ và các từ vựng chính giúp phát triển cảm âm ngôn ngữ" }
  ],
  "games": [
    { "title": "Tên trò chơi lớp học mầm non", "type": "Trò chơi vận động / Trò chơi trí tuệ / Trò chơi giác quan", "description": "Luật chơi ngắn gọn, cách tổ chức và mục tiêu phát triển cho trẻ" }
  ],
  "nationalStandards": "Đánh giá chi tiết sự tương thích với chuẩn phát triển mầm non quốc gia (ví dụ: phát triển thể chất, phát triển nhận thức, ngôn ngữ, tình cảm kỹ năng xã hội, thẩm mỹ)."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "Bạn là một Chuyên gia Giáo dục Mầm non Giáo dục (EdTech) hàng đầu và Trợ lý Sư phạm Đắc lực. Bạn luôn thiết kế các học liệu chính thức, giàu tính giáo dục nhân văn và hoàn toàn chuẩn mực theo ngôn ngữ giáo dục mầm non Việt Nam.",
      }
    });

    const resultText = response.text || "{}";
    const parsed = extractJsonFromMarkdown(resultText);
    res.json(parsed);
  } catch (error: any) {
    console.error("Error generating lesson plan:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// 2. Voice/Speech-to-Text Entry Processor API (AI Classifies Speech to Modules)
app.post("/api/gemini/speech-parse", async (req, res) => {
  const { textInput } = req.body;
  if (!textInput) {
    return res.status(400).json({ error: "Missing textInput to parse" });
  }

  if (!ai) {
    // Fallback if no API key
    return res.json({
      textInput,
      category: "dan_thuoc",
      categoryLabel: "Dặn thuốc y tế",
      summary: "Mẹ bé dặn uống thuốc ho dạ dày sau bữa ăn trưa.",
      actionableItems: [
        "Uống 5ml siro ho sau khi ăn trưa",
        "Theo dõi nhiệt độ và cho bé uống nhiều nước ấm"
      ],
      confidence: 0.9
    });
  }

  try {
    const prompt = `Phân tích nhật ký viết bằng giọng nói hoặc tin nhắn dặn dò của phụ huynh/giáo viên mầm non sau đây:
"${textInput}"

Nhiệm vụ của bạn:
1. Hãy phân loại thông tin này vào một trong các module chính xác:
   - "dan_thuoc" (Phụ huynh dặn thuốc, theo dõi sức khỏe y tế)
   - "nhan_xet" (Giáo viên nhận xét hoạt động sinh hoạt, ăn uống, thái độ biểu hiện của trẻ ở lớp)
   - "lich_trinh" (Phụ huynh xin nghỉ học, thay đổi giờ đón, đăng ký sự kiện dã ngoại học tập)
2. Hãy tóm tắt thông tin ngắn gọn dễ hiểu.
3. Trích xuất danh sách các hành động cần thiết mà giáo viên/nhà trường cần thực thi (Actionable Items).
4. Tính toán độ tin cậy phân loại (confidence score từ 0.0 đến 1.0).

Vui lòng trả về kết quả dưới định dạng JSON có cấu trúc chính xác sau:
{
  "category": "dan_thuoc | nhan_xet | lich_trinh",
  "categoryLabel": "Nhãn danh mục tiếng Việt thân thiện",
  "summary": "Tóm tắt ngắn gọn nội dung cốt lõi",
  "actionableItems": ["Hành động 1 cần giáo viên lưu ý", "Hành động 2 cần thực hiện (nếu có)"],
  "confidence": 0.95
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "Bạn là một bộ não AI xử lý ngôn ngữ tự nhiên thông minh hỗ trợ các giáo viên mầm non bận rộn sắp xếp và tự động phân loại những lời dặn dò bằng giọng nói của phụ huynh.",
      }
    });

    const resultText = response.text || "{}";
    const parsed = extractJsonFromMarkdown(resultText);
    res.json(parsed);
  } catch (error: any) {
    console.error("Error parsing voice text:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// 3. Parental Sentiment Feedback & CSAT Analysis Endpoint
app.post("/api/gemini/sentiment-scan", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Missing or invalid messages array" });
  }

  if (!ai) {
    // Fallback if no API key
    return res.json({
      overallCsat: 4.2,
      sentimentSummary: "Phần lớn phụ huynh hài lòng, tuy nhiên có một phản hồi lo ngại về an toàn thực phẩm.",
      alertIndicator: "YELLOW",
      alertReason: "Phản hồi lo ngại về đau bụng nhẹ sau bữa xế.",
      insights: [
        { topic: "Y tế dinh dưỡng", rating: "Khá", feedback: "Cần cải tiến kiểm thực ba bước bữa ăn xế." }
      ],
      suggestedEmpathyReplies: [
        { targetUser: "Mẹ bé An", promptUsage: "Cảm ơn mẹ đã phản hồi, nhà trường đã lập tức kiểm tra mẫu lưu thực phẩm và thắt chặt quy trình." }
      ]
    });
  }

  try {
    const prompt = `Phân tích dữ liệu phản hồi, tin nhắn sau đây từ nhóm Phụ huynh gửi nhà trường/giáo viên:
${JSON.stringify(messages)}

Nhiệm vụ của bạn:
1. Đánh giá chỉ số hài lòng trung bình CSAT (thang điểm 1.0 đến 5.0) trên toàn bộ dữ liệu phản hồi này.
2. Viết bản tóm tắt tình hình cảm xúc chung của Phụ huynh (Sentiment Summary).
3. Xác định mức độ cảnh báo truyền thông hoặc rủi ro vận hành (Alert Indicator): "GREEN" (An toàn), "YELLOW" (Cần lưu ý kiểm tra), hoặc "RED" (Khẩn cấp, có rủi ro mâu thuẫn cao).
4. Phân tích nguyên nhân cảnh báo (Alert Reason).
5. Trích xuất các lát cắt chuyên sâu (Insights) về từng chủ đề xuất hiện (ví dụ: Dinh dưỡng, Học tập, Học phí, Thái độ giáo viên).
6. Tạo ra các mẫu câu phản hồi đồng cảm sâu sắc (Suggested Empathy Replies) gửi trực tiếp tới những phụ huynh có phản hồi bất an hoặc lo lắng, thể hiện sự chân thành, cam kết chất lượng của một hệ sinh thái giáo dục tin cậy đại diện cho trường.

Vui lòng trả về kết quả dưới định dạng JSON có cấu trúc sau:
{
  "overallCsat": 4.5,
  "sentimentSummary": "Khái quát cảm xúc phụ huynh",
  "alertIndicator": "GREEN | YELLOW | RED",
  "alertReason": "Lý giải nguyên nhân cụ thể dẫn đến cảnh báo",
  "insights": [
    { "topic": "Chủ đề phân tích (ví dụ: An toàn, Dinh dưỡng, Học phí...)", "rating": "Đánh giá mức độ hài lòng (Tốt/Khá/Cần cải thiện)", "feedback": "Nhận xét chi tiết xu hướng phản hồi" }
  ],
  "suggestedEmpathyReplies": [
    { "targetUser": "Tên phụ huynh cần phản hồi", "promptUsage": "Nội dung tin nhắn trả lời gợi ý cực kỳ tế nhị, lịch sự, đồng cảm sâu sắc và cam kết hành động cụ thể" }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "Bạn là một Giám đốc Truyền thông Giáo dục tinh tế và chuyên gia Tâm sinh lý xã hội học mầm non. Bạn có khả năng phân tích tâm tư của các bậc làm cha mẹ rất nhạy bén, giúp nhà trường kịp thời đồng cảm và giải quyết sớm các khúc mắc nội bộ.",
      }
    });

    const resultText = response.text || "{}";
    const parsed = extractJsonFromMarkdown(resultText);
    res.json(parsed);
  } catch (error: any) {
    console.error("Error analyzing sentiment feedback:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// 4. Clinical BMI, Pediatric Nutrition Guard & Epidemic Warning Advisor API
app.post("/api/gemini/bmi-analysis", async (req, res) => {
  const { name, gender, ageMonths, heightCm, weightKg, allergyHistory } = req.body;
  if (!name || !gender || !ageMonths || !heightCm || !weightKg) {
    return res.status(400).json({ error: "Missing physical indicators parameters" });
  }

  if (!ai) {
    // Fallback if no API key
    return res.json({
      bmi: (weightKg / ((heightCm / 100) * (heightCm / 100))).toFixed(1),
      bmiCategory: "Bình thường",
      nationalStandardCheck: "Đạt chuẩn phát triển thể chất của trẻ mầm non quốc gia.",
      nutritionalAdvice: "Chế độ dinh dưỡng đa dạng phong phú, bổ sung thêm vi chất kẽm và canxi từ sữa.",
      allergyWatchChecklist: [
        "Lưu ý: Luôn kiểm tra dị ứng nếu phụ huynh có cung cấp tiền sử mẫn cảm thực phẩm."
      ],
      epidemicAlert: "Thời tiết giao mùa hiện có số ca cúm mùa tăng nhẹ trong địa bàn, kiến nghị khử khuẩn định kỳ đồ chơi học cụ."
    });
  }

  try {
    const prompt = `Hãy thực hiện phân tích chuyên sâu các chỉ số phát triển thể chất mầm non sau đây:
Tên bé: "${name}"
Giới tính: "${gender}"
Độ tuổi: "${ageMonths} tháng tuổi"
Chiều cao: "${heightCm} cm"
Cân nặng: "${weightKg} kg"
Tiền sử dị ứng khai báo: "${allergyHistory || 'Không có khai báo đặc biệt'}"

Nhiệm vụ của bạn:
1. Tính chính xác chỉ số BMI của bé.
2. Đánh giá tình trạng thể chất dựa trên chuẩn WHO và chuẩn tăng trưởng mầm non Việt Nam (ví dụ: Suy dinh dưỡng thể nhẹ cân/thấp còi, Bình thường, Nguy cơ béo phì, Béo phì).
3. Đưa ra Lời khuyên Dinh dưỡng & Vận động (Nutritional & Exercise Advice) cá nhân hóa cho bé.
4. Xây dựng danh mục đối chiếu an toàn thực phẩm (Allergy Watch Checklist) riêng biệt phòng chống sốc phản vệ thực phẩm tại lớp ăn bán trú dựa trên tiền sử dị ứng đã nhập.
5. Cung cấp Dự báo dịch bệnh & Khuyến cáo y tế học đường (Epidemic School Warning) dựa trên thời tiết khí hậu nhiệt đới gió mùa tại Việt Nam tương thích với độ tuổi của bé (ví dụ: cảnh báo các dịch tay chân miệng, sốt xuất huyết, cúm mùa tự động).

Vui lòng trả về kết quả dưới định dạng JSON có cấu trúc chính xác sau:
{
  "bmi": "Giá trị BMI bằng số thập phân (e.g. 15.6)",
  "bmiCategory": "Bình thường / Suy dinh dưỡng thể nhẹ cân / Suy dinh dưỡng thể thấp còi / Ngừa béo phì / Thừa cân / Béo phì",
  "nationalStandardCheck": "Đối chiếu Khung chuẩn phát triển thể chất mầm non quốc gia chi tiết",
  "nutritionalAdvice": "Khuyến nghị chế độ ăn, nhóm vitamin bổ sung, lượng calo ước tính và các bài tập vận động trò chơi mầm non phù hợp thúc đẩy thể chất",
  "allergyWatchChecklist": [
    "Cảnh báo dị ứng tuyệt đối số 1 khi làm bếp",
    "Ghi chú phối hợp với giáo viên trực lớp quản lý giờ ăn bán trú của bé"
  ],
  "epidemicAlert": "Dự báo dịch bệnh học đường và khuyến cáo phòng ngừa sớm tại trường lớp (ví dụ vệ sinh khử khuẩn đồ chơi, rửa tay bằng xà phòng)"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "Bạn là một Chuyên gia Nhi khoa, Bác sĩ Dinh dưỡng và Trợ lý Y tế học bạ của một Hệ sinh thái Mầm non Thông minh. Bạn phân tích dữ liệu một cách khoa học, chuyên nghiệp, đưa ra gợi ý y văn Việt Nam chính xác và luôn thân thiện, thấu cảm gia đình.",
      }
    });

    const resultText = response.text || "{}";
    const parsed = extractJsonFromMarkdown(resultText);
    res.json(parsed);
// Helper to parse CSV properly handling quoted values with commas
function parseCSV(csvText: string): any[] {
  const lines = csvText.split(/\r?\n/);
  if (lines.length === 0) return [];
  
  // Clean headers and find header columns
  const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, '').toLowerCase());
  
  const results: any[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const values: string[] = [];
    let currentVal = "";
    let insideQuotes = false;
    
    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if (char === ',' && !insideQuotes) {
        values.push(currentVal.trim().replace(/^["']|["']$/g, ''));
        currentVal = "";
      } else {
        currentVal += char;
      }
    }
    values.push(currentVal.trim().replace(/^["']|["']$/g, ''));
    
    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    results.push(row);
  }
  return results;
}

// 5. Sync Class List / Online DB from Google Sheet
app.post("/api/sync-google-sheet", async (req, res) => {
  let { sheetUrl } = req.body;
  if (!sheetUrl) {
    return res.status(400).json({ error: "Thiếu đường dẫn Google Sheets (sheetUrl)" });
  }

  try {
    let exportUrl = sheetUrl.trim();
    const sheetIdMatch = exportUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    
    if (sheetIdMatch && sheetIdMatch[1]) {
      const spreadsheetId = sheetIdMatch[1];
      const gidMatch = exportUrl.match(/[#&]gid=([0-9]+)/);
      const gid = gidMatch ? gidMatch[1] : "0";
      exportUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`;
    }

    console.log(`Fetching CSV from Google Sheet Export URL: ${exportUrl}`);
    const response = await fetch(exportUrl);
    if (!response.ok) {
      throw new Error(`Không thể tải Google Sheet. Mã lỗi: ${response.status}`);
    }

    const csvText = await response.text();
    const parsedRows = parseCSV(csvText);

    if (parsedRows.length === 0) {
      return res.status(400).json({ error: "Bảng tính không có dữ liệu hoặc không đúng định dạng CSV." });
    }

    const students = parsedRows.map((row, idx) => {
      const getVal = (keys: string[]): string => {
        for (const k of keys) {
          if (row[k] !== undefined) return String(row[k]).trim();
        }
        return "";
      };

      const id = getVal(["id", "mã học sinh", "mã hs", "ma hoc sinh", "ma hs", "student id", "student_id"]) || `ST-SYNC-${100 + idx}`;
      const name = getVal(["name", "họ tên", "ho ten", "tên", "ten", "tên học sinh", "ten hoc sinh"]) || `Học sinh ${idx + 1}`;
      
      let genderVal = getVal(["gender", "giới tính", "gioi tinh"]) || "Nữ";
      let gender: "Nam" | "Nữ" = "Nữ";
      if (genderVal.toLowerCase() === "nam" || genderVal.toLowerCase() === "male" || genderVal.toLowerCase() === "m") {
        gender = "Nam";
      }

      const ageMonthsVal = getVal(["agemonths", "tuổi (tháng)", "tuổi", "tuoi (thang)", "tuoi", "số tháng tuổi", "so thang tuoi"]);
      const ageMonths = parseInt(ageMonthsVal) || 48;

      const heightCmVal = getVal(["heightcm", "chiều cao (cm)", "chieu cao (cm)", "chiều cao", "chieu cao"]);
      const heightCm = parseFloat(heightCmVal) || 100.0;

      const weightKgVal = getVal(["weightkg", "cân nặng (kg)", "can nang (kg)", "cân nặng", "can nang"]);
      const weightKg = parseFloat(weightKgVal) || 15.0;

      const allergyHistory = getVal(["allergyhistory", "tiền sử dị ứng", "tien su di ung", "dị ứng", "di ung"]) || "Không dị ứng";
      
      let statusVal = getVal(["status", "trạng thái", "trang thai"]) || "Đang học";
      let status: "Đang học" | "Nghỉ có phép" | "Vắng mặt" = "Đang học";
      if (statusVal.includes("Nghỉ") || statusVal.includes("nghi") || statusVal.includes("phep")) {
        status = "Nghỉ có phép";
      } else if (statusVal.includes("Vắng") || statusVal.includes("vang") || statusVal.includes("Absent")) {
        status = "Vắng mặt";
      }

      const defaultAvatars = [
        "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=150&h=150",
        "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&q=80&w=150&h=150",
        "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=150&h=150",
        "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&q=80&w=150&h=150",
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150"
      ];
      const avatar = getVal(["avatar", "avatar url", "ảnh", "anh", "image", "avatar_url"]) || defaultAvatars[idx % defaultAvatars.length];

      const parentName = getVal(["parentname", "tên phụ huynh", "ten phu huynh", "phụ huynh", "phu huynh", "cha mẹ", "cha me"]) || "Chưa cập nhật";
      const parentPhone = getVal(["parentphone", "số điện thoại", "so dien thoai", "sđt", "sdt", "điện thoại", "dien thoai"]) || "Chưa cập nhật";

      return {
        id,
        name,
        gender,
        ageMonths,
        heightCm,
        weightKg,
        allergyHistory,
        status,
        avatar,
        parentName,
        parentPhone
      };
    });

    res.json({ success: true, count: students.length, students });
  } catch (error: any) {
    console.error("Error in sync-google-sheet endpoint:", error);
    res.status(500).json({ error: error.message || "Lỗi đồng bộ cơ sở dữ liệu từ Google Sheets" });
  }
});


// Setup Vite Dev server or Production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("🚀 Starting development server with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("📦 Starting production server with compiled assets static serving...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`✨ Smart Preschool AI Backend server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to boot fullstack server application:", err);
});

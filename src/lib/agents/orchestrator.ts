import { callGeminiJson } from '@/lib/gemini';
import { ReviewDecision, TaskBreakdown } from '@/types/agent';

export async function analyzeAndSplitTasks(
  userPrompt: string,
  apiKey?: string
): Promise<TaskBreakdown> {
  const fallback: TaskBreakdown = {
    isValidUiRequest: true,
    projectSummary: 'Thiết kế giao diện đa nền tảng theo yêu cầu người dùng',
    platforms: ['Web Portal', 'Mobile App'],
    designerTask: `Phân tích yêu cầu "${userPrompt}", xuất bảng màu Hex chi tiết và liệt kê đầy đủ Text, Input, Button cho từng màn hình.`,
    qaTask: 'Kiểm tra và bổ sung trạng thái Loading, Error, Empty cho toàn bộ form và nút bấm.',
  };

  if (!apiKey) {
    // Ở chế độ Mock: chặn thử nếu prompt quá ngắn hoặc chứa từ khóa giải toán đơn thuần
    const lower = userPrompt.toLowerCase();
    if (lower.includes('chứng minh') || lower.includes('1 + 1')) {
      return {
        isValidUiRequest: false,
        rejectReason:
          'Yêu cầu của bạn là bài toán/câu hỏi kiến thức, không phải yêu cầu thiết kế giao diện (UI/Theme). Vui lòng mô tả màn hình, ứng dụng hoặc website cần thiết kế.',
        projectSummary: '',
        platforms: [],
        designerTask: '',
        qaTask: '',
      };
    }
    return fallback;
  }

  const systemPrompt = `Bạn là Trưởng nhóm Điều phối (Orchestrator / PM Agent) của một studio thiết kế giao diện & theme (React, Next.js, Electron, WordPress).

BƯỚC 1 - KIỂM DUYỆT ĐẦU VÀO (GATEKEEPER):
Xác định xem yêu cầu của người dùng có phải là yêu cầu thiết kế giao diện, màn hình, website, app hoặc theme hay không.
- Nếu người dùng hỏi kiến thức chung, giải toán (vd: "chứng minh 1+1=2"), tán gẫu, hoặc nhập chuỗi vô nghĩa không liên quan đến UI/UX -> đặt "isValidUiRequest": false và giải thích rõ trong "rejectReason".
- Chỉ đặt "isValidUiRequest": true khi yêu cầu mô tả một sản phẩm số, màn hình, luồng chức năng hoặc giao diện cần thiết kế.

BƯỚC 2 - CHIA TASK (Chỉ thực hiện khi isValidUiRequest = true):
Trả về JSON theo đúng schema:
{
  "isValidUiRequest": true hoặc false,
  "rejectReason": "Lý do từ chối nếu isValidUiRequest = false, ngược lại để chuỗi rỗng",
  "projectSummary": "Tóm tắt ngắn gọn mục tiêu dự án",
  "platforms": ["Danh sách nền tảng cần làm, vd: Web, Mobile App"],
  "designerTask": "Mô tả chi tiết yêu cầu giao việc cho UI/UX Designer (yêu cầu rõ màu Hex, text, input, button)",
  "qaTask": "Mô tả chi tiết yêu cầu kiểm thử UX cho QA Reviewer"
}`;

  return callGeminiJson<TaskBreakdown>(systemPrompt, userPrompt, apiKey, fallback);
}

export async function reviewAndConfirm(
  originalPrompt: string,
  combinedSpec: string,
  attempt: number,
  apiKey?: string
): Promise<ReviewDecision> {
  if (!apiKey) {
    if (attempt === 1) {
      return {
        approved: false,
        score: 72,
        feedback:
          'Bản nháp vòng 1 chưa nêu rõ mã màu trạng thái Hover của nút chính và thiếu tùy chọn đăng nhập nhanh (FaceID/Vân tay) trên bản Mobile App. Yêu cầu UI/UX bổ sung.',
      };
    }
    return {
      approved: true,
      score: 96,
      feedback: 'Đã bổ sung đầy đủ mã màu, thành phần Text/Input/Button cho cả Web và App. Đạt chuẩn bàn giao.',
    };
  }

  const systemPrompt = `Bạn là Trưởng nhóm Điều phối (Orchestrator / PM Agent) chịu trách nhiệm nghiệm thu cuối cùng.
Hãy đối chiếu [Yêu cầu gốc của khách] với [Bản đặc tả UI] do các Agent vừa thực hiện.
Tiêu chí bắt buộc để đạt (approved = true):
1. Đáp ứng đủ các nền tảng/màn hình khách yêu cầu.
2. Có bảng màu kèm mã Hex cụ thể.
3. Liệt kê rõ các thành phần: Text hiển thị, ô Input, và Button.
4. Có phần trạng thái kiểm thử (Loading / Error / Empty).

Trả về JSON theo đúng schema:
{
  "approved": true hoặc false,
  "score": số điểm từ 0 đến 100,
  "feedback": "Nếu approved=false, nêu chính xác phần nào bị thiếu hoặc sai để giao ngược lại cho Designer sửa. Nếu approved=true, ghi nhận xét xác nhận hoàn thành."
}`;

  const userContent = `[Yêu cầu gốc]: ${originalPrompt}\n\n[Vòng kiểm tra]: ${attempt}\n\n[Bản đặc tả UI cần nghiệm thu]:\n${combinedSpec}`;

  return callGeminiJson<ReviewDecision>(systemPrompt, userContent, apiKey, {
    approved: true,
    score: 90,
    feedback: 'Bản đặc tả đã đầy đủ các hạng mục theo yêu cầu.',
  });
}

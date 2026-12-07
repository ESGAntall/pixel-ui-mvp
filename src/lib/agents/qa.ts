import { callGeminiText } from '@/lib/gemini';

export async function runQaTask(
  designSpec: string,
  qaTask: string,
  apiKey?: string
): Promise<string> {
  if (!apiKey) {
    return `## 4. TRẠNG THÁI KIỂM THỬ UX (QA CHECKLIST)
- **Loading State:** Khóa toàn bộ ô Input, đổi nút \`Đăng nhập\` sang trạng thái Disabled kèm Spinner trắng.
- **Error State:** Viền Input lỗi đổi sang \`#EF4444\`, hiển thị thông báo đỏ bên dưới (*"Mã nhân viên hoặc mật khẩu không chính xác"*).
- **Empty State:** Nút hành động chính giảm opacity xuống 50% cho đến khi người dùng nhập đủ trường bắt buộc.`;
  }

  const systemPrompt = `Bạn là UI/UX QA Reviewer.
Dựa trên bản đặc tả UI bên dưới, CHỈ viết thêm mục "## TRẠNG THÁI KIỂM THỬ UX (LOADING / ERROR / EMPTY)" tương ứng với đúng các input và button có trong thiết kế.
Quy tắc bắt buộc:
- KHÔNG lặp lại phần đặc tả giao diện đã có.
- KHÔNG viết lời dẫn mở đầu hay kết thúc, xuất thẳng tiêu đề "## TRẠNG THÁI KIỂM THỬ UX (LOADING / ERROR / EMPTY)".`;

  return callGeminiText(
    systemPrompt,
    `Nhiệm vụ QA: ${qaTask}\n\nBản đặc tả UI:\n${designSpec}`,
    apiKey
  );
}

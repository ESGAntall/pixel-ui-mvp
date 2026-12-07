import { callGeminiText } from '@/lib/gemini';
import { PageSpecPlan } from '@/types/agent';
import { composeAgentSystemPrompt } from './profiles';

export interface QaPageTaskParams {
  pagePlan: PageSpecPlan;
  designSpec: string;
  qaTask: string;
  apiKey?: string;
}

export async function runQaPageTask(params: QaPageTaskParams): Promise<string> {
  const { pagePlan, designSpec, qaTask, apiKey } = params;

  if (!apiKey) {
    const primaryElements =
      pagePlan.keyElements.slice(0, 2).join(', ') || 'các thành phần chính';

    return `## 4. Trạng thái kiểm thử UX (QA Checklist) — ${pagePlan.title}
- **Loading State:** Khi gửi thao tác hoặc tải dữ liệu trên \`${pagePlan.route}\` (${pagePlan.platform}), khóa toàn bộ ô Input và nút hành động chính (hiển thị Spinner trắng trên nền \`#2563EB\` hoặc Skeleton placeholder cho ${primaryElements}).
- **Error State & Validation:** Các trường nhập liệu sai định dạng hoặc trống bắt buộc đổi viền sang \`#EF4444\`, hiện thông báo lỗi cụ thể ngay bên dưới trường đó; nếu lỗi mạng hiển thị Banner cảnh báo kèm nút **Thử lại**.
- **Empty State:** Khi chưa nhập đủ dữ liệu bắt buộc hoặc danh sách trên trang trống, nút hành động chính giảm opacity còn 50% (Disabled) và hiển thị thông điệp hướng dẫn người dùng bắt đầu thao tác.
- **Edge Cases & Responsive:** Ngăn double-submit khi nhấn liên tiếp Button chính; đảm bảo thứ tự Tab bàn phím và kích thước vùng chạm tối thiểu 44x44px trên ${pagePlan.platform}.`;
  }

  const systemPrompt = composeAgentSystemPrompt(
    'qa',
    `Dựa trên bản đặc tả UI của DUY NHẤT trang "${pagePlan.title}" (${pagePlan.filename}) bên dưới, CHỈ viết thêm mục:
"## 4. Trạng thái kiểm thử UX (QA Checklist)"

Yêu cầu chi tiết:
- Bao gồm đủ 4 nhóm: Loading State, Error State & Validation, Empty State, Edge Cases / Responsive.
- Chỉ tham chiếu đúng các ô Input, Button và luồng có trong bản đặc tả của trang "${pagePlan.title}".
- KHÔNG lặp lại phần đặc tả giao diện đã có, KHÔNG viết lời mở đầu hay kết thúc.`
  );

  return callGeminiText(
    systemPrompt,
    `Nhiệm vụ QA: ${qaTask}\nTrang kiểm thử: ${pagePlan.title} (${pagePlan.filename} | ${pagePlan.platform})\n\nBản đặc tả UI của trang:\n${designSpec}`,
    apiKey
  );
}

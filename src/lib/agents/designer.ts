import { callGeminiText } from '@/lib/gemini';

function buildMockSpec(prompt: string, isRevision: boolean): string {
  const revisionBlock = isRevision
    ? `\n  - \`Icon Button (Bổ sung theo yêu cầu Điều phối):\` Vuông 48x48px, viền \`#2563EB\`, icon **FaceID / Vân tay** cạnh nút Đăng nhập.`
    : '';

  const hoverToken = isRevision ? `\n- **Primary Hover:** \`#1D4ED8\` (Đã bổ sung)` : '';

  return `# ĐẶC TẢ GIAO DIỆN (UI SPECIFICATION)
**Yêu cầu gốc:** "${prompt}"

## 1. HỆ THỐNG MÀU SẮC (COLOR TOKENS)
- **Primary Brand:** \`#2563EB\` (Xanh dương đậm - Nút hành động chính)${hoverToken}
- **Background Web:** \`#F8FAFC\` | **Card:** \`#FFFFFF\`
- **Background App:** \`#FFFFFF\`
- **Text Primary:** \`#0F172A\` | **Text Secondary:** \`#64748B\`
- **Input Border:** \`#CBD5E1\` | **Error:** \`#EF4444\` | **Success:** \`#10B981\`

## 2. MÀN HÌNH WEB PORTAL (DESKTOP)
- **Text hiển thị:**
  - Heading (24px Bold): \`Đăng nhập Hệ thống Chấm công\`
  - Subtitle (14px): \`Quản lý ca làm việc, bảng công và đơn từ tập trung\`
  - Link (13px, màu \`#2563EB\`): \`Quên mật khẩu?\`
- **Ô Input:**
  - \`Input 1:\` Label **"Email công ty hoặc Mã nhân viên"** | Placeholder: \`vd: nv0123@company.vn\`
  - \`Input 2:\` Label **"Mật khẩu"** | Placeholder: \`••••••••\` (Có nút ẩn/hiện mật khẩu)
- **Button:**
  - \`Primary Button (Nền #2563EB, chữ #FFFFFF, cao 44px):\` **"Đăng nhập vào hệ thống"**
  - \`Secondary Button (Nền #FFFFFF, viền #CBD5E1):\` **"Đăng nhập với Microsoft / Google"**

## 3. MÀN HÌNH MOBILE APP (iOS / ANDROID)
- **Text hiển thị:**
  - Heading (20px Bold): \`Xin chào, bắt đầu ngày làm việc!\`
  - Badge trạng thái (Nền \`#ECFDF5\`, chữ \`#10B981\`): \`● Đã kết nối Wi-Fi Văn phòng\`
- **Ô Input:**
  - \`Input 1:\` Placeholder **"Số điện thoại hoặc Mã NV"**
  - \`Input 2:\` Placeholder **"Mật khẩu"**
- **Button:**
  - \`Primary Button (Nền #2563EB, chữ #FFFFFF, cao 48px):\` **"Đăng nhập"**${revisionBlock}
  - \`Ghost Button:\` **"Đổi mã công ty (Workspace ID)"**`;
}

export async function runDesignerTask(
  originalPrompt: string,
  designerTask: string,
  revisionFeedback?: string,
  previousDraft?: string,
  apiKey?: string
): Promise<string> {
  if (!apiKey) {
    return buildMockSpec(originalPrompt, Boolean(revisionFeedback));
  }

  const systemPrompt = `Bạn là Senior UI/UX Designer.
Hãy xuất bản đặc tả giao diện chi tiết bằng tiếng Việt (Markdown).
Quy tắc bắt buộc:
- Đi thẳng vào nội dung chính, KHÔNG viết lời mở đầu hay kết thúc.
- Liệt kê rõ từng nền tảng (Web / App):
  1. Bảng màu kèm mã Hex cụ thể (nền, chữ, nút chính, nút hover, viền, báo lỗi).
  2. Chi tiết từng màn hình:
     - Các đoạn Text hiển thị (Heading, Subtitle, Label, Link).
     - Các ô Input (Tên trường, Placeholder, kiểu dữ liệu).
     - Các Button (Nhãn nút, màu nền, màu chữ, vị trí/kích thước).
- Không viết code HTML/React.`;

  const userContent = revisionFeedback
    ? `Nhiệm vụ được giao: ${designerTask}

[BẢN NHÁP TRƯỚC ĐÓ]:
${previousDraft}

[YÊU CẦU CHỈNH SỬA TỪ TRƯỞNG NHÓM ĐIỀU PHỐI]:
${revisionFeedback}

Hãy cập nhật lại toàn bộ bản đặc tả để khắc phục triệt để các điểm trên.`
    : `Yêu cầu gốc: ${originalPrompt}\n\nNhiệm vụ được giao: ${designerTask}`;

  return callGeminiText(systemPrompt, userContent, apiKey);
}

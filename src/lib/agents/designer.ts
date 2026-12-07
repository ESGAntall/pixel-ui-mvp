import { callGeminiText } from '@/lib/gemini';
import { PageSpecPlan } from '@/types/agent';
import { composeAgentSystemPrompt } from './profiles';

export interface DesignerPageTaskParams {
  originalPrompt: string;
  pagePlan: PageSpecPlan;
  allPages: PageSpecPlan[];
  sharedDesignSystem: string;
  designerTask: string;
  consensusBrief: string;
  revisionFeedback?: string;
  previousDraft?: string;
  apiKey?: string;
}

function buildMockPageSpec(
  pagePlan: PageSpecPlan,
  allPages: PageSpecPlan[],
  originalPrompt: string,
  isRevision: boolean
): string {
  const isMobile = /mobile|ios|android|app/i.test(pagePlan.platform);
  const siblings = allPages.filter((p) => p.id !== pagePlan.id);

  const navLines =
    siblings.length > 0
      ? siblings
          .map((s) => `  - Liên kết tới **${s.title}** (\`${s.route}\` → file \`${s.filename}\`)`)
          .join('\n')
      : '  - Không có trang phụ khác (luồng đơn trang độc lập).';

  const elementLines = pagePlan.keyElements
    .map((el, i) => `  - \`Thành phần ${i + 1}:\` **${el}**`)
    .join('\n');

  const revisionTokenLine = isRevision
    ? `\n- **Primary Hover:** \`#1D4ED8\` (Đã bổ sung theo nghiệm thu)`
    : '';

  const revisionActionLine = isRevision
    ? `\n  - \`Quick Action / Secondary Button (Bổ sung nghiệm thu):\` Cao ${isMobile ? '48px' : '42px'}, viền \`#2563EB\`, chữ \`#2563EB\` — ${
        isMobile ? '**Đăng nhập nhanh (FaceID / Vân tay)**' : '**Quay lại / Thao tác nhanh**'
      }`
    : '';

  const isAuthPage = /login|register|forgot|đăng nhập|đăng ký|mật khẩu/i.test(
    `${pagePlan.id} ${pagePlan.title}`
  );

  const inputSection = isAuthPage
    ? `  - \`Input 1:\` Label **"Email / Mã tài khoản"** | Type: \`text\` | Placeholder: \`vd: user@company.vn\`
  - \`Input 2:\` Label **"Mật khẩu"** | Type: \`password\` | Placeholder: \`••••••••\` (Kèm nút icon ẩn/hiện mật khẩu)`
    : `  - \`Input 1:\` Label **"Tìm kiếm / Từ khóa chính"** | Type: \`search\` | Placeholder: \`Nhập nội dung tìm kiếm trên ${pagePlan.title}...\`
  - \`Input 2:\` Label **"Trường nhập liệu / Bộ lọc dữ liệu"** | Type: \`text / select\` | Placeholder: \`Chọn hoặc nhập giá trị tương ứng\``;

  return `# ${pagePlan.title}

- **File:** \`${pagePlan.filename}\`
- **Platform:** ${pagePlan.platform}
- **Route:** \`${pagePlan.route}\`
- **Mục tiêu:** ${pagePlan.purpose}
- **Ngữ cảnh dự án:** "${originalPrompt}"

## 1. Hệ thống màu sắc (Color Tokens)
- **Primary Brand:** \`#2563EB\` (Nút hành động chính)${revisionTokenLine}
- **Background:** \`${isMobile ? '#FFFFFF' : '#F8FAFC'}\` | **Card / Surface:** \`#FFFFFF\`
- **Text Primary:** \`#0F172A\` | **Text Secondary:** \`#64748B\`
- **Input Border:** \`#CBD5E1\` | **Error:** \`#EF4444\` | **Success:** \`#10B981\`

## 2. Bố cục & Phân cấp (Layout & Hierarchy)
- **Khung hiển thị (${pagePlan.platform}):** ${
    isMobile
      ? 'Bố cục 1 cột dọc (padding 16px, khoảng cách khối 12px), ưu tiên vùng chạm ngón cái ở 1/3 dưới màn hình.'
      : 'Bố cục Desktop 2 cột / Grid 12 cột cân đối (max-width 1200px, khoảng cách khối 24px), ưu tiên vùng thông tin chính ở trung tâm.'
  }
- **Các khối chức năng chính trên trang:**
${elementLines}

## 3. Thành phần giao diện (Text / Input / Button / Navigation)
- **Text hiển thị:**
  - Heading (${isMobile ? '20px Bold' : '24px Bold'}, màu \`#0F172A\`): \`${pagePlan.title}\`
  - Subtitle (14px Regular, màu \`#64748B\`): \`${pagePlan.purpose}\`
  - Badge / Nhãn trạng thái (Nền \`#ECFDF5\`, chữ \`#10B981\`): \`● Sẵn sàng thao tác\`
- **Ô Input:**
${inputSection}
- **Button:**
  - \`Primary Button (Nền #2563EB, chữ #FFFFFF, cao ${isMobile ? '48px' : '44px'}):\` **"Xác nhận / Thực hiện chính"**${revisionActionLine}
  - \`Secondary Button (Nền #FFFFFF, viền #CBD5E1, chữ #0F172A):\` **"Hủy / Làm mới"**
- **Navigation (Điều hướng sang trang khác):**
${navLines}`;
}

export async function runDesignerPageTask(
  params: DesignerPageTaskParams
): Promise<string> {
  const {
    originalPrompt,
    pagePlan,
    allPages,
    sharedDesignSystem,
    designerTask,
    consensusBrief,
    revisionFeedback,
    previousDraft,
    apiKey,
  } = params;

  if (!apiKey) {
    return buildMockPageSpec(
      pagePlan,
      allPages,
      originalPrompt,
      Boolean(revisionFeedback)
    );
  }

  const siblings = allPages.filter((p) => p.id !== pagePlan.id);
  const siblingSummary =
    siblings.length > 0
      ? siblings
          .map((s) => `- ${s.title} | Route: ${s.route} | File riêng: ${s.filename}`)
          .join('\n')
      : '- Không có trang anh em (dự án chỉ có 1 trang này).';

  const systemPrompt = composeAgentSystemPrompt(
    'designer',
    `Bạn đang viết file Markdown ĐỘC LẬP cho DUY NHẤT 1 trang: "${pagePlan.title}" (File: ${pagePlan.filename}, Platform: ${pagePlan.platform}, Route: ${pagePlan.route}).

CẤU TRÚC MARKDOWN BẮT BUỘC ([DES-R1]):
# ${pagePlan.title}

- **File:** \`${pagePlan.filename}\`
- **Platform:** ${pagePlan.platform}
- **Route:** \`${pagePlan.route}\`
- **Mục tiêu:** ${pagePlan.purpose}

## 1. Hệ thống màu sắc (Color Tokens)
(Liệt kê mã Hex 6 ký tự đầy đủ: Primary, Primary Hover, Background, Surface, Text Primary, Text Secondary, Border, Error, Success)

## 2. Bố cục & Phân cấp (Layout & Hierarchy)
(Mô tả bố cục responsive và các vùng chức năng của RIÊNG trang này)

## 3. Thành phần giao diện (Text / Input / Button / Navigation)
(Liệt kê chi tiết Text hiển thị, từng ô Input với label/type/placeholder, từng Button với nhãn/màu nền/hover/kích thước, và liên kết Navigation sang route khác nếu có)

LƯU Ý PHẠM VI ([DES-R2], [DES-R3]):
- TUYỆT ĐỐI KHÔNG viết đặc tả của các trang anh em vào file này.
- KHÔNG xuất mục QA Checklist (QA Reviewer sẽ bổ sung ở bước sau).
- KHÔNG viết code HTML/CSS/React hay lời mở đầu/kết thúc.`
  );

  const baseContext = `Yêu cầu gốc: ${originalPrompt}
Hướng dẫn điều phối: ${designerTask}

[TRANG MỤC TIÊU DUY NHẤT CẦN VIẾT SPEC]:
- ID: ${pagePlan.id}
- File: ${pagePlan.filename}
- Title: ${pagePlan.title}
- Platform: ${pagePlan.platform}
- Route: ${pagePlan.route}
- Purpose: ${pagePlan.purpose}
- Thành phần cốt lõi: ${pagePlan.keyElements.join(', ')}

[CÁC TRANG ANH EM — CHỈ DÙNG ĐỂ THAM CHIẾU NAVIGATION, TUYỆT ĐỐI KHÔNG VIẾT SPEC VÀO FILE NÀY]:
${siblingSummary}

[SHARED DESIGN SYSTEM]:
${sharedDesignSystem}

[KẾT LUẬN THỐNG NHẤT SAU CUỘC HỌP TEAM]:
${consensusBrief}`;

  const userContent = revisionFeedback
    ? `${baseContext}

[BẢN NHÁP TRƯỚC ĐÓ CỦA FILE ${pagePlan.filename}]:
${previousDraft || '(Chưa có)'}

[YÊU CẦU CHỈNH SỬA TỪ TRƯỞNG NHÓM ĐIỀU PHỐI]:
${revisionFeedback}

Hãy cập nhật lại toàn bộ đặc tả của RIÊNG file ${pagePlan.filename} để khắc phục triệt để các điểm trên.`
    : baseContext;

  return callGeminiText(systemPrompt, userContent, apiKey);
}

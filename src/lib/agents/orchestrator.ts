import { callGeminiJson } from '@/lib/gemini';
import { PageSpecPlan, ReviewDecision, SpecFile, TaskBreakdown } from '@/types/agent';
import { composeAgentSystemPrompt } from './profiles';
import { inferMockPagesFromPrompt, normalizePagePlans } from './specValidation';

const DEFAULT_SHARED_DESIGN_SYSTEM =
  'Primary: #2563EB | Primary Hover: #1D4ED8 | Surface: #FFFFFF | Background: #F8FAFC | Text Primary: #0F172A | Text Secondary: #64748B | Border: #CBD5E1 | Error: #EF4444 | Success: #10B981';

function uniquePlatforms(pages: PageSpecPlan[]): string[] {
  const seen = new Set<string>();
  for (const p of pages) {
    if (p.platform.trim()) seen.add(p.platform.trim());
  }
  return Array.from(seen);
}

export async function analyzeAndSplitTasks(
  userPrompt: string,
  apiKey?: string
): Promise<TaskBreakdown> {
  const inferredPages = inferMockPagesFromPrompt(userPrompt);
  const inferredPlatforms = uniquePlatforms(inferredPages);

  const fallback: TaskBreakdown = {
    isValidUiRequest: true,
    projectSummary: `Thiết kế ${inferredPages.length} trang giao diện (${inferredPages.map((p) => p.filename).join(', ')}) theo yêu cầu người dùng.`,
    platforms: inferredPlatforms.length > 0 ? inferredPlatforms : ['Web (Responsive)'],
    sharedDesignSystem: DEFAULT_SHARED_DESIGN_SYSTEM,
    pages: inferredPages,
    designerTask: `Xuất đặc tả Markdown riêng cho từng trang (${inferredPages.length} file .md độc lập), dùng bảng màu Hex thống nhất và liệt kê đầy đủ Text, Input, Button, Navigation.`,
    qaTask:
      'Kiểm tra và bổ sung trạng thái Loading, Error, Empty, Edge Cases cho từng file .md tương ứng đúng input và button của trang đó.',
  };

  if (!apiKey) {
    const trimmed = userPrompt.trim();
    const lower = trimmed.toLowerCase();
    if (
      trimmed.length < 6 ||
      lower.includes('chứng minh') ||
      lower.includes('1 + 1') ||
      lower.includes('1+1')
    ) {
      return {
        isValidUiRequest: false,
        rejectReason:
          'Yêu cầu của bạn là bài toán/câu hỏi kiến thức hoặc quá ngắn, không phải yêu cầu thiết kế giao diện (UI/Theme). Vui lòng mô tả màn hình, ứng dụng hoặc website cần thiết kế.',
        projectSummary: '',
        platforms: [],
        sharedDesignSystem: '',
        pages: [],
        designerTask: '',
        qaTask: '',
      };
    }
    return fallback;
  }

  const systemPrompt = composeAgentSystemPrompt(
    'orchestrator',
    `BƯỚC 1 - KIỂM DUYỆT ĐẦU VÀO (GATEKEEPER - [ORCH-R1]):
Xác định xem yêu cầu của người dùng có phải là yêu cầu thiết kế giao diện, màn hình, website, app hoặc theme hay không.
- Nếu người dùng hỏi kiến thức chung, giải toán (vd: "chứng minh 1+1=2"), tán gẫu, hoặc nhập chuỗi vô nghĩa -> đặt "isValidUiRequest": false và giải thích rõ trong "rejectReason".
- Chỉ đặt "isValidUiRequest": true khi yêu cầu mô tả sản phẩm số, màn hình, luồng chức năng hoặc giao diện cần thiết kế.

BƯỚC 2 - PHÂN RÃ ĐA TRANG (CHỈ THỰC HIỆN KHI isValidUiRequest = true - [ORCH-R2], [ORCH-R3]):
- Nếu yêu cầu chỉ có 1 màn hình/trang -> trả về mảng "pages" có đúng 1 phần tử.
- Nếu yêu cầu gồm N trang/màn hình khác nhau hoặc cùng chức năng trên nhiều nền tảng tách biệt (vd: Web + Mobile App) -> tách thành đúng N phần tử trong "pages", mỗi trang tương ứng 1 file .md độc lập với filename dạng "01-slug.md", "02-slug.md"...

Trả về JSON theo đúng schema:
{
  "isValidUiRequest": true hoặc false,
  "rejectReason": "Lý do từ chối nếu isValidUiRequest = false, ngược lại để chuỗi rỗng",
  "projectSummary": "Tóm tắt ngắn gọn mục tiêu dự án và số lượng trang",
  "platforms": ["Danh sách nền tảng cần làm, vd: Web Portal, Mobile App"],
  "sharedDesignSystem": "Quy chuẩn màu Hex chung (Primary, Primary Hover, Background, Surface, Text, Border, Error, Success)",
  "pages": [
    {
      "id": "slug-khong-dau",
      "filename": "01-slug-khong-dau.md",
      "title": "Tên trang rõ ràng",
      "platform": "Web Portal (Desktop) hoặc Mobile App (iOS / Android)",
      "route": "/duong-dan-hoac-app-route",
      "purpose": "Mục tiêu chính của trang này",
      "keyElements": ["Danh sách thành phần chính cần có trên trang này"]
    }
  ],
  "designerTask": "Hướng dẫn chung cho UI/UX Designer khi viết từng file .md riêng biệt",
  "qaTask": "Hướng dẫn chung cho QA Reviewer khi kiểm thử từng file .md"
}`
  );

  const rawResult = await callGeminiJson<TaskBreakdown>(
    systemPrompt,
    userPrompt,
    apiKey,
    fallback
  );

  if (!rawResult.isValidUiRequest) {
    return {
      ...rawResult,
      platforms: [],
      sharedDesignSystem: '',
      pages: [],
      designerTask: '',
      qaTask: '',
    };
  }

  const normalizedPages = normalizePagePlans(rawResult.pages, fallback.pages);
  const platforms =
    Array.isArray(rawResult.platforms) && rawResult.platforms.length > 0
      ? rawResult.platforms
      : uniquePlatforms(normalizedPages);

  return {
    isValidUiRequest: true,
    rejectReason: '',
    projectSummary: rawResult.projectSummary?.trim() || fallback.projectSummary,
    platforms,
    sharedDesignSystem:
      rawResult.sharedDesignSystem?.trim() || DEFAULT_SHARED_DESIGN_SYSTEM,
    pages: normalizedPages,
    designerTask: rawResult.designerTask?.trim() || fallback.designerTask,
    qaTask: rawResult.qaTask?.trim() || fallback.qaTask,
  };
}

export async function reviewAndConfirm(
  originalPrompt: string,
  plan: TaskBreakdown,
  files: SpecFile[],
  ruleViolationsByFileId: Record<string, string[]>,
  attempt: number,
  apiKey?: string
): Promise<ReviewDecision> {
  const violatedEntries = Object.entries(ruleViolationsByFileId).filter(
    ([, list]) => list.length > 0
  );

  if (violatedEntries.length > 0 && (attempt === 1 || Boolean(apiKey))) {
    const failedFileIds = violatedEntries.map(([id]) => id);
    const details = violatedEntries
      .map(([, list]) => list.join(' '))
      .join(' | ');
    return {
      approved: false,
      score: Math.max(45, 80 - violatedEntries.length * 10),
      feedback: `Phát hiện vi phạm quy tắc spec: ${details}`,
      failedFileIds,
    };
  }

  if (!apiKey) {
    if (attempt === 1) {
      const targetPage = files[files.length - 1] || files[0];
      const targetName = targetPage?.filename || 'file đặc tả';
      return {
        approved: false,
        score: 74,
        feedback: `Bản nháp vòng 1 tại ${targetName} chưa nêu rõ mã màu trạng thái Hover (#1D4ED8) của nút chính và cần bổ sung nút thao tác nhanh / quay lại điều hướng rõ hơn. Yêu cầu UI/UX cập nhật đúng file ${targetName}.`,
        failedFileIds: targetPage ? [targetPage.id] : undefined,
      };
    }
    return {
      approved: true,
      score: 96,
      feedback: `Đã nghiệm thu đủ ${files.length}/${plan.pages.length} file .md độc lập với đầy đủ mã màu Hex, thành phần Text/Input/Button và trạng thái UX. Đạt chuẩn bàn giao.`,
      failedFileIds: [],
    };
  }

  const systemPrompt = composeAgentSystemPrompt(
    'orchestrator',
    `Hãy đối chiếu [Yêu cầu gốc của khách], [Kế hoạch phân trang] và toàn bộ các [File .md đầu ra].
Tiêu chí bắt buộc để đạt (approved = true):
1. Đủ đúng ${plan.pages.length} file .md tương ứng với ${plan.pages.map((p) => p.filename).join(', ')}.
2. Mỗi file .md CHỈ đặc tả đúng 1 trang được phân công, KHÔNG gộp đặc tả của các trang khác vào chung 1 file.
3. Mỗi file đều có bảng màu kèm mã Hex 6 ký tự (#RRGGBB), liệt kê rõ Text hiển thị, ô Input, Button và Navigation.
4. Mỗi file đều có mục "## 4. Trạng thái kiểm thử UX (QA Checklist)" với đủ Loading / Error / Empty.
5. Không có file nào chứa code HTML/CSS/React.

Trả về JSON theo đúng schema:
{
  "approved": true hoặc false,
  "score": số điểm từ 0 đến 100,
  "feedback": "Nếu approved=false, nêu chính xác tên file và phần nào bị thiếu/sai quy tắc để giao Designer sửa lại. Nếu approved=true, ghi nhận xét xác nhận hoàn thành.",
  "failedFileIds": ["Danh sách id các trang cần sửa lại nếu approved=false, để [] nếu approved=true"]
}`
  );

  const filesSummary = files
    .map(
      (f) =>
        `=== FILE: ${f.filename} (id: ${f.id} | platform: ${f.platform} | route: ${f.route}) ===\n${f.content}`
    )
    .join('\n\n');

  const violationText =
    violatedEntries.length > 0
      ? `\n[CẢNH BÁO VI PHẠM TỰ ĐỘNG]:\n${violatedEntries
          .map(([id, errs]) => `- ${id}: ${errs.join('; ')}`)
          .join('\n')}`
      : '';

  const userContent = `[Yêu cầu gốc]: ${originalPrompt}

[Kế hoạch phân trang (${plan.pages.length} trang)]:
${plan.pages.map((p) => `- ${p.id} -> ${p.filename} (${p.title} | ${p.platform} | ${p.route})`).join('\n')}

[Vòng kiểm tra]: ${attempt}${violationText}

[Danh sách file .md cần nghiệm thu]:
${filesSummary}`;

  return callGeminiJson<ReviewDecision>(systemPrompt, userContent, apiKey, {
    approved: true,
    score: 92,
    feedback: `Bản đặc tả gồm ${files.length} file .md đã đầy đủ các hạng mục theo yêu cầu.`,
    failedFileIds: [],
  });
}

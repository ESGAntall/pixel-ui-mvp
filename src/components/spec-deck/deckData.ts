import { AgentId } from '@/types/agent';

export interface SlideMeta {
  id: string;
  number: string;
  chapter: string;
  title: string;
  subtitle: string;
  speakerNotes: string;
}

export const SLIDE_META: SlideMeta[] = [
  {
    id: 'cover',
    number: '01',
    chapter: 'Mở đầu',
    title: 'Pixel Studio 2.5D',
    subtitle: 'Hệ thống Multi-Agent Đặc tả Giao diện Chuẩn hóa (1 Page = 1 File .md)',
    speakerNotes:
      'Chào mừng mọi người. Hôm nay mình giới thiệu Pixel Studio 2.5D — hệ thống 4 AI Agent phối hợp trực quan trên không gian 2.5D Isometric, biến 1 mô tả ý tưởng thành bộ đặc tả UI đa trang chuẩn hóa, sạch code, có mã màu Hex và đầy đủ QA Checklist.',
  },
  {
    id: 'problem-solution',
    number: '02',
    chapter: 'Bài toán & Giải pháp',
    title: 'Tại sao cần Multi-Agent thay vì 1 Prompt đơn lẻ?',
    subtitle: 'So sánh trực diện cách làm Prompt truyền thống với kiến trúc phân vai & kiểm duyệt tự động',
    speakerNotes:
      'Khi dùng 1 prompt AI duy nhất để viết UI spec, AI thường gộp tất cả màn hình vào 1 văn bản dài, tự sinh code HTML/React lẫn lộn, quên trạng thái lỗi/rỗng và màu sắc thiếu nhất quán. Pixel Studio giải quyết bằng cách tách 4 vai trò có Scope Boundary và Rule Engine kiểm soát chéo.',
  },
  {
    id: 'pipeline-flow',
    number: '03',
    chapter: 'Kiến trúc & Flow',
    title: 'Luồng hoạt động End-to-End (5 Giai đoạn)',
    subtitle: 'Tương tác chọn từng giai đoạn để xem hàm xử lý, sự kiện SSE và cơ chế vận hành',
    speakerNotes:
      'Bấm vào từng giai đoạn từ 0 đến 4 để giải thích chi tiết: SSE streaming giữ kết nối thời gian thực, Orchestrator làm Gatekeeper + tách trang, 4 Agent họp phản biện 2.5D, sau đó Designer + QA chạy song song theo trang, qua Rule Engine rồi mới vào vòng nghiệm thu tối đa 2 vòng.',
  },
  {
    id: 'system-config',
    number: '04',
    chapter: 'Cấu hình hệ thống',
    title: 'Cấu hình lõi, Mô hình AI & Cơ chế Dual-Mode',
    subtitle: 'Tham số Gemini API, Concurrency, kiến trúc Prompt 6 tầng và chế độ LIVE_AI vs MOCK_TEST',
    speakerNotes:
      'Điểm đáng chú ý là phân tách temperature: 0.2 cho JSON có cấu trúc (Orchestrator, Meeting) và 0.35 cho đặc tả Markdown (Designer, QA). Đặc biệt hàm composeAgentSystemPrompt tự động tiêm đủ 6 tầng thông tin từ Profile nên không bao giờ bị lệch chuẩn giữa code và prompt.',
  },
  {
    id: 'agent-overview',
    number: '05',
    chapter: 'Đội ngũ 4 Agent',
    title: 'Tổng quan 4 Agent & Ranh giới Trách nhiệm',
    subtitle: 'Dữ liệu đồng bộ trực tiếp từ AGENT_PROFILES — phân định rạch ròi "Làm gì" vs "Cấm làm gì"',
    speakerNotes:
      'Đây là bảng tổng quan 4 Agent đang chạy thật trong codebase: 3 Agent gọi Gemini LLM và 1 Agent Thư ký chạy thuần thuật toán (0 chi phí token) để đảm bảo nhật ký thời gian và Deliverable Manifest luôn chính xác 100%.',
  },
  {
    id: 'agent-orchestrator',
    number: '06',
    chapter: 'Chi tiết Agent #1',
    title: 'Agent Điều phối (Orchestrator)',
    subtitle: 'Gatekeeper đầu vào, phân rã đa trang 1 Page = 1 File .md và trưởng ban nghiệm thu',
    speakerNotes:
      'Orchestrator vừa là cổng gác (ORCH-R1 chặn câu hỏi ngoài phạm vi UI) vừa là kiến trúc sư thông tin (ORCH-R2/R3 tách trang không gộp, không bịa) và là người duyệt cuối (ORCH-R4 trả về điểm 0–100 kèm danh sách failedFileIds chính xác).',
  },
  {
    id: 'agent-designer',
    number: '07',
    chapter: 'Chi tiết Agent #2',
    title: 'Agent UI/UX (Designer)',
    subtitle: 'Đặc tả cô lập từng trang, đồng bộ 9 Color Tokens Hex và vá lỗi có mục tiêu',
    speakerNotes:
      'Designer chỉ nhìn đúng targetPage được giao (DES-R1/R2), chỉ tham chiếu các trang anh em ở mục Navigation, tuyệt đối cấm code HTML/React (DES-R3) và bắt buộc có mã Hex 6 ký tự (DES-R4). Ở vòng 2, Designer chỉ sửa các file nằm trong failedFileIds dựa trên previousDraft.',
  },
  {
    id: 'agent-qa-secretary',
    number: '08',
    chapter: 'Chi tiết Agent #3 & #4',
    title: 'Agent QA & Agent Thư ký',
    subtitle: 'Kiểm thử 4 nhóm trạng thái UX biên & Giám sát tiến độ không tốn Token',
    speakerNotes:
      'Agent QA gắn thêm duy nhất mục ## 4 cho từng trang (Loading, Error/Validation, Empty, Edge Cases/Responsive) và không lặp lại mục 1-3. Agent Thư ký là một TypeScript class thuần túy ghi nhận mốc +Xs, thu thập toàn bộ ghi chú và xuất Deliverable Manifest cuối phiên.',
  },
  {
    id: 'debate-validation',
    number: '09',
    chapter: 'Kiểm soát chất lượng',
    title: 'Phòng họp Tranh luận 2.5D & Bộ lọc Rule Tự động',
    subtitle: 'Kết hợp phản biện đa góc nhìn với 5 bước kiểm tra Regex/Schema trước khi duyệt',
    speakerNotes:
      'Điểm tạo nên độ tin cậy cao của hệ thống là kiểm soát chất lượng 2 lớp: Lớp 1 là 4 lượt tranh luận tạo consensusBrief trước khi viết; Lớp 2 là hàm validateSpecFileAgainstRules kiểm tra cứng bằng Regex (tên file, H1, cấm code, mã Hex, đủ QA) trước khi chuyển Orchestrator chấm điểm.',
  },
  {
    id: 'input-output',
    number: '10',
    chapter: 'Input & Output',
    title: 'Đặc tả Input, Luồng SSE & Cấu trúc Output (.md / .zip)',
    subtitle: 'Chọn 1 trong 3 kịch bản thực tế để xem luồng dữ liệu đầu vào — đầu ra',
    speakerNotes:
      'Hãy thử chuyển qua lại giữa 3 kịch bản: Multi-Platform (Web+Mobile chấm công), Multi-Page (E-commerce 4 trang), và Gatekeeper Reject (chứng minh 1+1=2). Hệ thống cũng tự build file ui-specs.zip ở phía client bằng CRC32 + STORE UTF-8 không cần thư viện ngoài.',
  },
  {
    id: 'output-usage',
    number: '11',
    chapter: 'Ứng dụng thực tế',
    title: '6 Cách khai thác Output trong Quy trình Sản phẩm',
    subtitle: 'Bấm chọn từng quy trình để xem các bước triển khai và copy prompt mẫu sử dụng ngay',
    speakerNotes:
      'Vì mỗi file .md là một đặc tả cô lập, sạch code, có đủ màu Hex và QA checklist, team có thể dùng ngay cho 6 đầu việc: nạp cho AI Coding Agent (Cursor/Claude Code/Antigravity) từng file một, kickoff Figma, viết E2E Playwright, review spec qua Git PR, trích xuất Tailwind tokens và kiểm soát đồng bộ Web/Mobile.',
  },
  {
    id: 'closing',
    number: '12',
    chapter: 'Tổng kết & Demo',
    title: 'Sẵn sàng trải nghiệm Pixel Studio 2.5D',
    subtitle: 'Tổng kết 3 giá trị cốt lõi, hướng mở rộng tiếp theo và nút chuyển sang Demo trực tiếp',
    speakerNotes:
      'Tổng kết lại 3 giá trị: Chuẩn hóa spec trước khi viết code, kiểm duyệt chéo tự động giữa 4 Agent + Rule Engine, và đầu ra sẵn sàng cho cả người lẫn AI Coding Agent. Bây giờ mời mọi người bấm nút Mở Pixel Studio 2.5D để chạy demo trực tiếp!',
  },
];

export interface AgentVisualConfig {
  id: AgentId;
  color: string;
  softBgLight: string;
  softBgDark: string;
  badgeText: string;
  engineType: string;
  temperature: string;
  concurrency: string;
  sourceFile: string;
  doSummary: string;
  dontSummary: string;
}

export const AGENT_VISUALS: Record<AgentId, AgentVisualConfig> = {
  orchestrator: {
    id: 'orchestrator',
    color: '#2563EB',
    softBgLight: 'rgba(37, 99, 235, 0.08)',
    softBgDark: 'rgba(37, 99, 235, 0.18)',
    badgeText: 'GATEKEEPER & AUDIT',
    engineType: 'Gemini JSON API',
    temperature: '0.2 (JSON strict)',
    concurrency: 'Sequential (Stage 1 & 3d)',
    sourceFile: 'src/lib/agents/orchestrator.ts',
    doSummary: 'Kiểm duyệt đầu vào, tách danh sách trang (max 12), định nghĩa Design System chung & nghiệm thu điểm 0–100.',
    dontSummary: 'Không viết nội dung thiết kế UI chi tiết, không viết QA Checklist, không gộp hay tự bịa thêm trang.',
  },
  designer: {
    id: 'designer',
    color: '#DB2777',
    softBgLight: 'rgba(219, 39, 119, 0.08)',
    softBgDark: 'rgba(219, 39, 119, 0.18)',
    badgeText: 'SINGLE-PAGE SPEC',
    engineType: 'Gemini Text API',
    temperature: '0.35 (Markdown)',
    concurrency: '3 trang song song (LIVE) / 1 (MOCK)',
    sourceFile: 'src/lib/agents/designer.ts',
    doSummary: 'Viết đặc tả Markdown cho đúng 1 trang (Màu Hex, Layout, Text/Input/Button/Navigation) & vá lỗi theo feedback.',
    dontSummary: 'Không gộp trang anh em, không xuất code HTML/CSS/React, không tự viết mục QA Checklist hay lời dẫn thừa.',
  },
  qa: {
    id: 'qa',
    color: '#059669',
    softBgLight: 'rgba(5, 150, 105, 0.08)',
    softBgDark: 'rgba(5, 150, 105, 0.18)',
    badgeText: 'UX EDGE MATRIX',
    engineType: 'Gemini Text API',
    temperature: '0.35 (Markdown)',
    concurrency: '3 trang song song (LIVE) / 1 (MOCK)',
    sourceFile: 'src/lib/agents/qa.ts',
    doSummary: 'Bổ sung mục ## 4 QA Checklist gồm 4 nhóm: Loading, Error & Validation, Empty, Edge Cases/Responsive.',
    dontSummary: 'Không lặp lại mục 1–3 của Designer, không tự đổi mã màu Hex, không bịa component không tồn tại trên trang.',
  },
  secretary: {
    id: 'secretary',
    color: '#7C3AED',
    softBgLight: 'rgba(124, 58, 237, 0.08)',
    softBgDark: 'rgba(124, 58, 237, 0.18)',
    badgeText: 'ZERO-LLM LOGGER',
    engineType: 'Deterministic TS Class',
    temperature: 'N/A (0 LLM calls)',
    concurrency: 'Real-time Event Emitter',
    sourceFile: 'src/lib/agents/secretary.ts',
    doSummary: 'Ghi mốc thời gian +Xs, lưu nhật ký họp, phát SSE log & xuất báo cáo Deliverable Manifest đủ từng file .md.',
    dontSummary: 'Không sửa nội dung spec của Designer/QA, không ghi đè điểm hay quyết định duyệt/từ chối của Orchestrator.',
  },
};

export interface PipelineStage {
  id: string;
  step: string;
  name: string;
  shortName: string;
  actor: string;
  actorColor: string;
  fnName: string;
  summary: string;
  inputs: string[];
  outputs: string[];
  sseEvents: string[];
  timingNote: string;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'intake',
    step: '00',
    name: 'Tiếp nhận & Mở luồng SSE',
    shortName: 'Intake & SSE',
    actor: 'API Route + Thư ký',
    actorColor: '#7C3AED',
    fnName: 'POST /api/run-pipeline → runMultiAgentPipeline()',
    summary:
      'Client gửi JSON { prompt }. Server mở ReadableStream chuẩn text/event-stream (no-cache, keep-alive), đọc GEMINI_API_KEY và khởi tạo SecretaryAgent bắt đầu đếm thời gian +0.0s.',
    inputs: ['POST body: { prompt: string }', 'ENV: GEMINI_API_KEY, GEMINI_MODEL'],
    outputs: ['Hàm emit(PipelineEvent)', 'SecretaryAgent instance (startTime)'],
    sseEvents: ['agent_update', 'secretary_note', 'log'],
    timingNote: 'Khởi tạo tức thì (< 5ms), giữ kết nối mở xuyên suốt pipeline.',
  },
  {
    id: 'gatekeeper',
    step: '01',
    name: 'Gatekeeper & Phân rã IA Đa trang',
    shortName: 'Gatekeeper & IA',
    actor: 'Agent Điều phối',
    actorColor: '#2563EB',
    fnName: 'analyzeAndSplitTasks() + normalizePagePlans()',
    summary:
      'Kiểm duyệt yêu cầu theo [ORCH-R1]. Nếu là toán học/tán gẫu/quá ngắn → chặn ngay và phát lỗi. Nếu hợp lệ → tách tối đa 12 trang độc lập (01-<slug>.md), chuẩn hóa slug ASCII, route, platform và 9 Color Tokens chung.',
    inputs: ['userPrompt', 'ORCHESTRATOR_PROFILE (ORCH-R1..R3)'],
    outputs: ['TaskBreakdown JSON', 'pages[1..12] (PageSpecPlan[])', 'sharedDesignSystem'],
    sseEvents: ['agent_update (working/rejected)', 'secretary_note', 'error (nếu bị chặn)'],
    timingNote: 'LIVE_AI: 1 Gemini JSON call (temp 0.2) • MOCK_TEST: 700ms + 12 pattern matcher.',
  },
  {
    id: 'debate',
    step: '02',
    name: 'Phòng họp Tranh luận 2.5D',
    shortName: 'Họp 2.5D',
    actor: 'Toàn bộ 4 Agent',
    actorColor: '#D97706',
    fnName: 'runTeamDebateMeeting()',
    summary:
      'Triệu tập 4 nhân vật di chuyển bằng BFS trên bản đồ lưới 16×16 vào phòng họp. Phát trực tiếp 4 lượt tranh luận (propose → object → counter → conclude, tối đa 32 từ/lượt) lên bong bóng thoại để chốt consensusBrief.',
    inputs: ['originalPrompt', 'TaskBreakdown (pages, platforms, designSystem)'],
    outputs: ['DebateTurn[4]', 'consensusBrief (2–3 câu kim chỉ nam)'],
    sseEvents: ['agent_update (debating)', 'debate_message', 'secretary_note'],
    timingNote: '1600ms di chuyển vào bàn họp + 4 lượt × 1750ms phát thoại trực quan.',
  },
  {
    id: 'execute-verify',
    step: '03',
    name: 'Thực thi Song song, Rule Engine & Nghiệm thu',
    shortName: 'Build & Audit',
    actor: 'Designer → QA → Rule Engine → Điều phối',
    actorColor: '#DB2777',
    fnName: 'mapWithConcurrency() → validateSpecFileAgainstRules() → reviewAndConfirm()',
    summary:
      'Chạy vòng lặp tối đa MAX_RETRIES = 2. Designer viết từng file .md song song (concurrency = 3 ở LIVE_AI), QA nối mục ## 4, bộ lọc tự động kiểm 5 rule Regex/Schema, cuối cùng Orchestrator chấm điểm 0–100. Nếu chưa đạt, vòng 2 chỉ sửa đúng failedFileIds!',
    inputs: ['pagesToBuild', 'consensusBrief', 'revisionFeedback + previousDraft (vòng 2)'],
    outputs: ['SpecFile[] (mục 1–3 + mục 4 QA)', 'ruleViolationsByFileId', 'ReviewDecision'],
    sseEvents: ['agent_update (working/reviewing/rejected/done)', 'secretary_note', 'log'],
    timingNote: 'Song song 3 trang/lượt (LIVE_AI) • Tạm dừng 650ms trước khi quay lại vòng sửa 2.',
  },
  {
    id: 'delivery',
    step: '04',
    name: 'Tổng kết Manifest & Đóng gói .md / .zip',
    shortName: 'Manifest & ZIP',
    actor: 'Agent Thư ký + Client Zip',
    actorColor: '#059669',
    fnName: 'secretary.finalize() + createZipBlob()',
    summary:
      'Sắp xếp đúng thứ tự plan.pages, tạo báo cáo giám sát gồm thời gian, số vòng, điểm nghiệm thu, Deliverable Manifest và toàn bộ nhật ký +Xs. Phát event complete để UI cho phép xem từng file, copy hoặc tải ui-specs.zip.',
    inputs: ['finalFiles: SpecFile[]', 'totalRounds', 'finalScore'],
    outputs: ['secretarySummary (Markdown)', 'files[] (đã duyệt)', 'ui-specs.zip (CRC32 + UTF-8)'],
    sseEvents: ['agent_update (done)', 'complete (files, result, secretarySummary, mode)'],
    timingNote: 'Đóng gói ZIP hoàn toàn ở trình duyệt (STORE mode, 0 dependency ngoài).',
  },
];

export const DEFAULT_COLOR_TOKENS = [
  { name: 'Primary', hex: '#2563EB', usage: 'Nút hành động chính, link' },
  { name: 'Primary Hover', hex: '#1D4ED8', usage: 'Trạng thái hover CTA' },
  { name: 'Surface', hex: '#FFFFFF', usage: 'Card, Modal, Form' },
  { name: 'Background', hex: '#F8FAFC', usage: 'Nền tổng thể Desktop' },
  { name: 'Text Primary', hex: '#0F172A', usage: 'Tiêu đề, nội dung chính' },
  { name: 'Text Secondary', hex: '#64748B', usage: 'Subtitle, nhãn phụ' },
  { name: 'Border', hex: '#CBD5E1', usage: 'Viền Input, Divider' },
  { name: 'Error', hex: '#EF4444', usage: 'Viền lỗi, cảnh báo' },
  { name: 'Success', hex: '#10B981', usage: 'Badge đạt chuẩn, hoàn tất' },
];

export const PROMPT_COMPOSITION_LAYERS = [
  {
    order: '01',
    label: 'Identity & Mission',
    detail: 'Bạn là {name} ({role}). Sứ mệnh: {mission}',
    color: '#2563EB',
  },
  {
    order: '02',
    label: 'Scope Boundary',
    detail: 'Giới hạn phạm vi rõ ràng — ranh giới chống lấn sân giữa các Agent',
    color: '#7C3AED',
  },
  {
    order: '03',
    label: 'Rules (MUST / MUST NOT)',
    detail: 'Tiêm toàn bộ mã Rule [ORCH-R1], [DES-R3], [QA-R1]... kèm mức độ bắt buộc',
    color: '#DC2626',
  },
  {
    order: '04',
    label: 'Skills & Checklists',
    detail: 'Nạp các bộ kỹ năng chuyên môn kèm từng tiêu chí kiểm tra cụ thể',
    color: '#059669',
  },
  {
    order: '05',
    label: 'Output Contract',
    detail: 'Ràng buộc định dạng đầu ra cứng (JSON Schema hoặc Pure Markdown)',
    color: '#D97706',
  },
  {
    order: '06',
    label: 'Turn Task Instructions',
    detail: 'Ngữ cảnh riêng của lượt chạy hiện tại (targetPage, feedback vòng 2...)',
    color: '#0F172A',
  },
];

export const DUAL_MODE_COMPARISON = [
  {
    criterion: 'Điều kiện kích hoạt',
    live: 'Có GEMINI_API_KEY trong .env.local',
    mock: 'Không có API Key (Fallback tự động)',
  },
  {
    criterion: 'Model & Endpoint',
    live: 'GEMINI_MODEL || gemini-3.5-flash-lite (v1beta REST)',
    mock: 'Deterministic Engine + 12 Known Page Patterns',
  },
  {
    criterion: 'Concurrency xử lý trang',
    live: '3 trang song song (mapWithConcurrency)',
    mock: '1 trang tuần tự + độ trễ mô phỏng 300–750ms',
  },
  {
    criterion: 'Vòng nghiệm thu',
    live: 'Rule Engine + Gemini JSON chấm điểm & lọc failedFileIds',
    mock: 'Vòng 1 trả lỗi (74/100) ở file cuối → Vòng 2 duyệt (96/100)',
  },
  {
    criterion: 'An toàn Parse JSON',
    live: 'Tự bóc markdown ```json fence + fallback object an toàn',
    mock: 'Trả trực tiếp typed TypeScript object',
  },
];

export const AUTO_VALIDATION_RULES = [
  {
    ruleId: 'ORCH-R2',
    title: 'Khớp tên file & đuôi .md',
    check: 'file.filename === expectedPlan.filename && endsWith(".md")',
    failureEffect: 'Đánh dấu trang vi phạm, buộc giữ đúng chuẩn 01-<slug>.md.',
  },
  {
    ruleId: 'DES-R1',
    title: 'Không rỗng & có H1 tiêu đề',
    check: 'content.length > 0 && /^#\\s+.+/m.test(content)',
    failureEffect: 'Chặn file rỗng hoặc thiếu heading cấp 1 (# <Tên trang>).',
  },
  {
    ruleId: 'DES-R3',
    title: 'Cấm tuyệt đối code HTML / React / CSS',
    check: 'Chặn ```html|jsx|tsx|css, <div, <button, export default function',
    failureEffect: 'Đảm bảo đầu ra là đặc tả thuần Markdown, không lẫn mã nguồn.',
  },
  {
    ruleId: 'DES-R4',
    title: 'Bắt buộc có mã màu Hex 6 ký tự',
    check: '/#[0-9A-Fa-f]{6}\\b/.test(content)',
    failureEffect: 'Loại bỏ mô tả màu mơ hồ ("xanh đậm"), ép dùng #RRGGBB cụ thể.',
  },
  {
    ruleId: 'QA-R1',
    title: 'Đủ mục QA Checklist & 3 trạng thái lõi',
    check: 'Heading QA + từ khóa Loading + Error/Lỗi + Empty/Trống',
    failureEffect: 'Đảm bảo không trang nào bàn giao mà thiếu xử lý trạng thái biên.',
  },
];

export const DEBATE_SAMPLE_TURNS = [
  {
    turn: 1,
    speaker: 'Agent Điều phối',
    target: 'Agent UI/UX',
    stance: 'propose' as const,
    tag: '💬 ĐỀ XUẤT',
    color: '#2563EB',
    message:
      'Chốt tách yêu cầu thành các file .md riêng biệt (01-web-login.md, 02-mobile-login.md), dùng layout tối giản cho nhanh!',
  },
  {
    turn: 2,
    speaker: 'Agent UI/UX',
    target: 'Agent Điều phối',
    stance: 'object' as const,
    tag: '⚡ PHẢN ĐỐI!',
    color: '#DC2626',
    message:
      'Phản đối làm quá sơ sài! Dù tách riêng từng file .md, toàn bộ trang phải dùng chung bảng màu Hex, phân cấp thị giác rõ và điều hướng khớp route!',
  },
  {
    turn: 3,
    speaker: 'Agent QA',
    target: 'Agent UI/UX',
    stance: 'counter' as const,
    tag: '🔥 BẮT BẺ UX!',
    color: '#D97706',
    message:
      'Khoan đã! Nếu tách nhiều trang mà quên validate input, lỗi mạng và Empty State riêng cho từng file .md thì người dùng sẽ kẹt luồng khi chuyển trang!',
  },
  {
    turn: 4,
    speaker: 'Agent Điều phối',
    target: 'Agent Thư ký',
    stance: 'conclude' as const,
    tag: '✅ CHỐT PHƯƠNG ÁN',
    color: '#059669',
    message:
      'Chốt phương án: Xuất đúng N file .md độc lập, giữ chung Color Tokens và mỗi file có QA Loading/Error/Empty riêng. Bắt đầu triển khai!',
  },
];

export const SSE_EVENTS = [
  { type: 'agent_update', payload: '{ agentId, status, thought }', desc: 'Cập nhật vị trí di chuyển 2.5D & trạng thái nhân vật' },
  { type: 'debate_message', payload: '{ turn: DebateTurn }', desc: 'Bật bong bóng thoại tranh luận trong phòng họp' },
  { type: 'secretary_note', payload: '{ note: { time, title, detail, level } }', desc: 'Đẩy ghi chú theo mốc +Xs sang cột báo cáo Thư ký' },
  { type: 'log', payload: '{ message: string }', desc: 'Dòng nhật ký kỹ thuật cho tab LOGS' },
  { type: 'complete', payload: '{ files[], result, secretarySummary, mode }', desc: 'Bàn giao bộ file .md đã duyệt + Manifest' },
  { type: 'error', payload: '{ message: string }', desc: 'Báo Gatekeeper từ chối hoặc lỗi hệ thống' },
];

export interface IoScenario {
  id: string;
  label: string;
  badge: string;
  badgeTone: 'blue' | 'emerald' | 'rose';
  prompt: string;
  valid: boolean;
  platforms: string[];
  exportFormat: string;
  files: { filename: string; title: string; platform: string; route: string }[];
  taskBreakdownPreview: string;
  markdownPreview: string;
}

export const IO_SCENARIOS: IoScenario[] = [
  {
    id: 'multi-platform',
    label: 'Multi-Platform (2 files)',
    badge: 'Web + Mobile',
    badgeTone: 'blue',
    prompt:
      'Thiết kế giao diện web và app login cho phần mềm chấm công. Cần rõ từng màn hình có text gì, button nào, input gì và bảng màu cụ thể.',
    valid: true,
    platforms: ['Web Portal (Desktop)', 'Mobile App (iOS / Android)'],
    exportFormat: 'ui-specs.zip (2 file .md)',
    files: [
      { filename: '01-web-login.md', title: 'Web Portal — Đăng nhập', platform: 'Web Portal (Desktop)', route: '/login' },
      { filename: '02-mobile-login.md', title: 'Mobile App — Đăng nhập', platform: 'Mobile App (iOS / Android)', route: 'app://login' },
    ],
    taskBreakdownPreview: `{
  "isValidUiRequest": true,
  "platforms": ["Web Portal (Desktop)", "Mobile App (iOS / Android)"],
  "sharedDesignSystem": "Primary: #2563EB | Hover: #1D4ED8 | Error: #EF4444 ...",
  "pages": [
    { "id": "web-login", "filename": "01-web-login.md", "route": "/login" },
    { "id": "mobile-login", "filename": "02-mobile-login.md", "route": "app://login" }
  ]
}`,
    markdownPreview: `# Web Portal — Đăng nhập (Login)
- **File:** \`01-web-login.md\` | **Platform:** Web Portal (Desktop) | **Route:** \`/login\`

## 1. Hệ thống màu sắc (Color Tokens)
- **Primary:** \`#2563EB\` | **Hover:** \`#1D4ED8\` | **Error:** \`#EF4444\`

## 2. Bố cục & Phân cấp (Layout & Hierarchy)
- Bố cục Desktop 2 cột (max-width 1200px, gap 24px)...

## 3. Thành phần giao diện (Text / Input / Button / Navigation)
- Input Email/Mã NV, Input Mật khẩu, Primary Button, Navigation → \`app://login\`

---
## 4. Trạng thái kiểm thử UX (QA Checklist)
- **Loading / Error / Empty / Edge Cases:** Khóa input, viền #EF4444, chống double-submit...`,
  },
  {
    id: 'multi-page',
    label: 'E-Commerce (4 files)',
    badge: 'Multi-Page Flow',
    badgeTone: 'emerald',
    prompt:
      'Thiết kế giao diện web thương mại điện tử gồm 4 trang: Trang chủ, Chi tiết sản phẩm, Giỏ hàng và Thanh toán. Cần rõ màu sắc Hex, text, input, button và trạng thái UX.',
    valid: true,
    platforms: ['Web (Responsive)'],
    exportFormat: 'ui-specs.zip (4 file .md)',
    files: [
      { filename: '01-home.md', title: 'Trang chủ (Home)', platform: 'Web (Responsive)', route: '/' },
      { filename: '02-product-detail.md', title: 'Chi tiết sản phẩm', platform: 'Web (Responsive)', route: '/products/[slug]' },
      { filename: '03-cart.md', title: 'Giỏ hàng (Cart)', platform: 'Web (Responsive)', route: '/cart' },
      { filename: '04-checkout.md', title: 'Thanh toán (Checkout)', platform: 'Web (Responsive)', route: '/checkout' },
    ],
    taskBreakdownPreview: `{
  "isValidUiRequest": true,
  "platforms": ["Web (Responsive)"],
  "pages": [
    { "id": "home", "filename": "01-home.md", "route": "/" },
    { "id": "product-detail", "filename": "02-product-detail.md", "route": "/products/[slug]" },
    { "id": "cart", "filename": "03-cart.md", "route": "/cart" },
    { "id": "checkout", "filename": "04-checkout.md", "route": "/checkout" }
  ]
}`,
    markdownPreview: `### BÁO CÁO GIÁM SÁT & NGHIỆM THU (AGENT THƯ KÝ)
- **Số lượng bàn giao:** 4 file \`.md\` độc lập (1 trang = 1 file)
- **Số vòng kiểm duyệt:** 2 vòng (Điểm nghiệm thu: 96/100)

**Danh mục bàn giao (Deliverable Manifest):**
1. \`01-home.md\` — Trang chủ (\`/\` | Đạt chuẩn)
2. \`02-product-detail.md\` — Chi tiết sản phẩm (\`/products/[slug]\` | Đạt chuẩn)
3. \`03-cart.md\` — Giỏ hàng (\`/cart\` | Đạt chuẩn)
4. \`04-checkout.md\` — Thanh toán (\`/checkout\` | Đã sửa & duyệt)`,
  },
  {
    id: 'rejected',
    label: 'Gatekeeper Chặn',
    badge: 'ORCH-R1 Reject',
    badgeTone: 'rose',
    prompt: 'Chứng minh 1 + 1 = 2 giúp tôi với',
    valid: false,
    platforms: [],
    exportFormat: 'Không sinh file — Dừng pipeline tại Stage 1',
    files: [],
    taskBreakdownPreview: `{
  "isValidUiRequest": false,
  "rejectReason": "Yêu cầu của bạn là bài toán/câu hỏi kiến thức, không phải yêu cầu thiết kế giao diện (UI/Theme). Vui lòng mô tả màn hình, ứng dụng hoặc website cần thiết kế.",
  "pages": []
}`,
    markdownPreview: `// SSE Event phát về Client ngay lập tức:
data: {"type":"agent_update","agentId":"orchestrator","status":"rejected","thought":"Từ chối task: Vi phạm Gatekeeper [ORCH-R1]!"}

data: {"type":"secretary_note","note":{"time":"+0.7s","title":"Từ chối yêu cầu không hợp lệ","level":"warning"}}

data: {"type":"error","message":"Yêu cầu của bạn là bài toán/câu hỏi kiến thức..."}

// Tiết kiệm 100% chi phí LLM cho Meeting, Designer và QA!`,
  },
];

export interface OutputUseCase {
  id: string;
  index: string;
  tag: string;
  title: string;
  audience: string;
  accent: string;
  benefit: string;
  steps: string[];
  copyLabel: string;
  copyablePrompt: string;
}

export const OUTPUT_USE_CASES: OutputUseCase[] = [
  {
    id: 'ai-coding',
    index: '01',
    tag: 'AI CODING AGENT',
    title: 'Nạp trực tiếp cho Cursor / Claude Code / Antigravity / v0',
    audience: 'Frontend Dev & AI Engineer',
    accent: '#2563EB',
    benefit:
      'Mỗi trang là 1 file .md cô lập, sạch code → Nạp đúng 1 file cho 1 phiên code giúp AI không bị tràn context, dựng UI khớp 100% mã Hex, copywriting và trạng thái Loading/Error/Empty.',
    steps: [
      'Giải nén ui-specs.zip vào thư mục docs/specs/ trong repo dự án.',
      'Giao AI Coding Agent triển khai tuần tự từng file (01-home.md → 02-product-detail.md).',
      'Dùng mục ## 4 QA Checklist làm tiêu chí nghiệm thu ngay trong cùng prompt.',
    ],
    copyLabel: 'Prompt mẫu cho AI Coding Agent',
    copyablePrompt: `Đọc đặc tả tại @docs/specs/01-web-login.md và triển khai trang /login bằng Next.js + Tailwind CSS.
Yêu cầu bắt buộc:
1. Áp dụng chính xác toàn bộ mã màu Hex trong mục ## 1. Color Tokens.
2. Dựng đủ Text, Input (label/placeholder/type), Button và Navigation ở mục ## 3.
3. Cài đặt đầy đủ Loading, Error validation (#EF4444), Empty state và chặn double-submit theo mục ## 4. QA Checklist.`,
  },
  {
    id: 'figma-handoff',
    index: '02',
    tag: 'DESIGN KICKOFF',
    title: 'Chuẩn hóa Brief trước khi vẽ Figma / Wireframe',
    audience: 'UI/UX Designer & Product Designer',
    accent: '#DB2777',
    benefit:
      'Loại bỏ tình trạng vẽ Figma xong mới phát hiện thiếu nút, sai route hoặc thiếu trạng thái rỗng. Designer có sẵn IA đa trang, Color Tokens và micro-copy ngay từ phút đầu.',
    steps: [
      'Tạo 1 Figma Page cho mỗi file .md (01-home, 02-product-detail...).',
      'Nhập 9 Color Tokens từ mục ## 1 vào Figma Variables / Local Styles.',
      'Dùng mục ## 2 và ## 3 làm checklist Frame (Default, Hover, Loading, Error, Empty).',
    ],
    copyLabel: 'Checklist Kickoff Figma từ Output .md',
    copyablePrompt: `Figma Handoff Checklist (từ ui-specs.zip):
- [ ] Tạo Figma Variables từ mục ## 1 (Primary, Hover, Surface, Bg, Text, Border, Error, Success)
- [ ] Dựng đủ số lượng Artboard khớp Deliverable Manifest của Agent Thư ký
- [ ] Prototype liên kết đúng các Route được liệt kê tại mục Navigation
- [ ] Thiết kế thêm 3 variant trạng thái cho mỗi màn: Loading, Error (#EF4444), Empty`,
  },
  {
    id: 'qa-e2e',
    index: '03',
    tag: 'QA & AUTOMATION',
    title: 'Sinh bộ Test Case & Script E2E (Playwright / Cypress)',
    audience: 'QA Engineer & SDET',
    accent: '#059669',
    benefit:
      'Mục ## 4 của mỗi file .md đã bám sát 100% Input/Button có thật của trang đó — chuyển hóa trực tiếp thành test plan thủ công hoặc mã kiểm thử tự động Playwright.',
    steps: [
      'Đọc mục ## 3 (danh sách Input/Button) kết hợp mục ## 4 (QA Checklist).',
      'Ánh xạ 4 nhóm trạng thái thành 4 block test: Loading, Validation/Error, Empty, Double-submit & Mobile 44×44px.',
      'Chạy kiểm thử song song với tiến độ code FE theo từng route.',
    ],
    copyLabel: 'Prompt sinh Playwright E2E từ mục ## 4',
    copyablePrompt: `Dựa vào mục ## 3 và ## 4 trong @docs/specs/01-web-login.md, hãy viết file tests/e2e/login.spec.ts bằng Playwright kiểm thử đủ 4 kịch bản:
1. Empty state: Chưa nhập đủ trường bắt buộc → nút chính bị disabled / opacity 50%.
2. Error & Validation: Nhập sai định dạng → hiện viền #EF4444 & thông báo lỗi dưới input.
3. Loading state: Khi submit → khóa input/button và hiển thị spinner.
4. Edge case: Click đúp liên tiếp không gọi API 2 lần; kiểm tra Tab order & touch target >= 44px.`,
  },
  {
    id: 'git-pm',
    index: '04',
    tag: 'SPEC-DRIVEN GIT',
    title: 'Quản trị Phạm vi PM/BA & Review Spec qua Git PR',
    audience: 'PM / BA / Tech Lead',
    accent: '#7C3AED',
    benefit:
      'Markdown thuần không lẫn code giúp PM/BA và khách hàng đọc hiểu dễ dàng, theo dõi lịch sử thay đổi bằng Git diff và đính kèm Deliverable Manifest vào Jira/Linear.',
    steps: [
      'Commit bộ file 01-*.md vào nhánh spec/<feature-name> và mở Pull Request.',
      'Dán Báo cáo Agent Thư ký (điểm nghiệm thu + Deliverable Manifest) vào mô tả PR hoặc ticket Jira.',
      'Chốt sign-off trên Markdown diff trước khi khởi động sprint code.',
    ],
    copyLabel: 'Cấu trúc thư mục Git Spec-Driven đề xuất',
    copyablePrompt: `docs/
└── specs/
    └── checkout-flow/
        ├── README.md              # Dán Báo cáo & Deliverable Manifest của Agent Thư ký
        ├── 01-home.md             # Route: /
        ├── 02-product-detail.md   # Route: /products/[slug]
        ├── 03-cart.md             # Route: /cart
        └── 04-checkout.md         # Route: /checkout`,
  },
  {
    id: 'design-tokens',
    index: '05',
    tag: 'DESIGN SYSTEM',
    title: 'Trích xuất Color Tokens sang Tailwind v4 / CSS Variables',
    audience: 'Design Systems & FE Architect',
    accent: '#0284C7',
    benefit:
      'Vì mọi file .md chia sẻ chung sharedDesignSystem với mã #RRGGBB chuẩn, có thể trích xuất một lần duy nhất sang @theme trong Tailwind CSS v4 hoặc Style Dictionary JSON.',
    steps: [
      'Trích xuất mục ## 1. Hệ thống màu sắc từ file 01-*.md đầu tiên.',
      'Ánh xạ thành biến CSS --color-primary, --color-surface, --color-error...',
      'Áp dụng thống nhất cho toàn bộ các route mà không lo lệch tông màu.',
    ],
    copyLabel: 'Snippet Tailwind CSS v4 @theme sinh từ mục ## 1',
    copyablePrompt: `@theme {
  --color-brand-primary: #2563EB;
  --color-brand-hover: #1D4ED8;
  --color-surface: #FFFFFF;
  --color-canvas: #F8FAFC;
  --color-ink-primary: #0F172A;
  --color-ink-secondary: #64748B;
  --color-border-subtle: #CBD5E1;
  --color-state-error: #EF4444;
  --color-state-success: #10B981;
}`,
  },
  {
    id: 'multi-platform',
    index: '06',
    tag: 'OMNICHANNEL PARITY',
    title: 'Đối chiếu Đồng bộ Đa nền tảng (Web Portal vs Mobile App)',
    audience: 'Mobile Lead & Cross-Platform Team',
    accent: '#D97706',
    benefit:
      'Khi prompt yêu cầu cả Web lẫn Mobile, Orchestrator tự tách 01-web-*.md và 02-mobile-*.md: giữ chung thương hiệu/nghiệp vụ nhưng tối ưu riêng thao tác Desktop 2 cột và Mobile ngón cái + FaceID.',
    steps: [
      'So sánh song song 01-web-login.md và 02-mobile-login.md để kiểm tra độ phủ chức năng.',
      'Giao file 01-web-*.md cho team Next.js/Web và 02-mobile-*.md cho team React Native/Flutter.',
      'Đảm bảo thống nhất mã lỗi, thông điệp validation và bảng màu giữa hai nền tảng.',
    ],
    copyLabel: 'Prompt đối chiếu Parity Web vs Mobile',
    copyablePrompt: `So sánh @docs/specs/01-web-login.md và @docs/specs/02-mobile-login.md:
- Liệt kê các API Contract & validation rule dùng chung giữa Web và Mobile.
- Tách riêng các khác biệt đặc thù nền tảng (Desktop 2-col layout vs Mobile thumb-zone 48px + FaceID/Vân tay).
- Xuất bảng ma trận Parity cho team Backend, Web và Mobile.`,
  },
];

import { callGeminiJson } from '@/lib/gemini';
import { DebateTurn, EmitFn, TaskBreakdown } from '@/types/agent';
import { AGENT_PROFILES } from './profiles';
import { SecretaryAgent } from './secretary';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface DebateScriptResponse {
  turns: DebateTurn[];
  consensusBrief: string;
}

export async function runTeamDebateMeeting(
  originalPrompt: string,
  plan: TaskBreakdown,
  emit: EmitFn,
  secretary: SecretaryAgent,
  apiKey?: string
): Promise<string> {
  // 1. Triệu tập toàn bộ 4 Agent vào Phòng họp 2.5D
  emit({
    type: 'agent_update',
    agentId: 'orchestrator',
    status: 'debating',
    thought: 'Triệu tập họp khẩn tại phòng Hội nghị!',
  });
  emit({
    type: 'agent_update',
    agentId: 'designer',
    status: 'debating',
    thought: 'Đang di chuyển vào phòng họp...',
  });
  emit({
    type: 'agent_update',
    agentId: 'qa',
    status: 'debating',
    thought: 'Vào phòng họp để phản biện UX...',
  });
  emit({
    type: 'agent_update',
    agentId: 'secretary',
    status: 'debating',
    thought: 'Đang vào phòng họp ghi biên bản...',
  });

  secretary.report(
    'Triệu tập họp tranh luận 2.5D',
    `Toàn bộ 4 Agent đang tập trung tại Phòng họp để chốt cấu trúc ${plan.pages.length} file .md độc lập.`,
    'info',
    'Đang ổn định chỗ ngồi...'
  );

  // Chờ nhân vật đi bộ từ các phòng vào ngồi quanh bàn họp
  await sleep(1600);

  const pageCount = plan.pages.length;
  const pageListText = plan.pages
    .map((p) => `${p.filename} (${p.title} - ${p.platform})`)
    .join(', ');

  const fallbackScript: DebateScriptResponse = {
    turns: [
      {
        speakerId: 'orchestrator',
        targetId: 'designer',
        stance: 'propose',
        message: `Chốt tách ${pageCount} trang thành ${pageCount} file .md riêng (${plan.pages.map((p) => p.filename).join(', ')}), dùng layout tối giản cho nhanh!`,
      },
      {
        speakerId: 'designer',
        targetId: 'orchestrator',
        stance: 'object',
        message:
          'Phản đối làm quá sơ sài! Dù tách riêng từng file .md, toàn bộ các trang phải dùng chung bảng màu Hex, phân cấp thị giác rõ và điều hướng khớp route!',
      },
      {
        speakerId: 'qa',
        targetId: 'designer',
        stance: 'counter',
        message:
          'Khoan đã! Nếu tách nhiều trang mà quên validate input, lỗi mạng và Empty State riêng cho từng file .md thì người dùng sẽ kẹt luồng khi chuyển trang!',
      },
      {
        speakerId: 'orchestrator',
        targetId: 'secretary',
        stance: 'conclude',
        message: `Chốt phương án: Xuất đúng ${pageCount} file .md độc lập, giữ chung Color Tokens và mỗi file có QA Loading/Error/Empty riêng. Bắt đầu triển khai!`,
      },
    ],
    consensusBrief: `Thống nhất sau tranh luận: Tách thành đúng ${pageCount} file .md riêng biệt (${pageListText}); đồng bộ hệ thống màu (${plan.sharedDesignSystem}); mỗi file giữ đúng phạm vi 1 trang kèm điều hướng route sang các trang liên quan và đủ trạng thái Loading/Error/Empty.`,
  };

  let script = fallbackScript;

  if (apiKey) {
    const roleSummary = (['orchestrator', 'designer', 'qa', 'secretary'] as const)
      .map((id) => {
        const p = AGENT_PROFILES[id];
        return `- "${id}" (${p.name}): ${p.mission}`;
      })
      .join('\n');

    const systemPrompt = `Bạn là bộ điều phối cuộc họp tranh luận sản phẩm giữa 4 AI Agent trong studio thiết kế UI/UX:
${roleSummary}

Hãy tạo một cuộc tranh luận kịch tính, thực tế, đi thẳng vào bài toán phân rã ${pageCount} trang (${pageListText}) của khách hàng gồm đúng 4 lượt thoại ngắn gọn (mỗi câu tối đa 32 từ, tiếng Việt tự nhiên, có tính tranh luận "Phản đối!", "Khoan đã!", "Chốt phương án!").

Trả về JSON theo đúng schema:
{
  "turns": [
    { "speakerId": "orchestrator", "targetId": "designer", "stance": "propose", "message": "..." },
    { "speakerId": "designer", "targetId": "orchestrator", "stance": "object", "message": "..." },
    { "speakerId": "qa", "targetId": "designer", "stance": "counter", "message": "..." },
    { "speakerId": "orchestrator", "targetId": "secretary", "stance": "conclude", "message": "..." }
  ],
  "consensusBrief": "Tóm tắt 2-3 câu kết luận cuối cùng sau cuộc tranh luận (nhấn mạnh quy chuẩn chung cho cả ${pageCount} file .md) để làm kim chỉ nam cho UI/UX Designer và QA."
}`;

    script = await callGeminiJson<DebateScriptResponse>(
      systemPrompt,
      `Yêu cầu khách hàng: ${originalPrompt}\nNền tảng: ${plan.platforms.join(', ')}\nDanh sách trang (${pageCount}): ${pageListText}\nDesign System chung: ${plan.sharedDesignSystem}`,
      apiKey,
      fallbackScript
    );
  }

  // 2. Phát trực tiếp từng lượt tranh luận lên bong bóng thoại 2.5D
  for (let i = 0; i < script.turns.length; i++) {
    const turn = script.turns[i];
    emit({
      type: 'agent_update',
      agentId: turn.speakerId,
      status: 'debating',
      thought: turn.message,
    });
    emit({ type: 'debate_message', turn });

    secretary.report(
      `Tranh luận vòng họp (${i + 1}/${script.turns.length})`,
      `[${turn.speakerId.toUpperCase()}]: "${turn.message}"`,
      turn.stance === 'object' || turn.stance === 'counter' ? 'warning' : 'info',
      'Đang ghi chép tranh luận...'
    );

    await sleep(1750);
  }

  secretary.report(
    'Chốt biên bản cuộc họp',
    script.consensusBrief,
    'success',
    'Đã chốt phương án tối ưu!'
  );

  return script.consensusBrief;
}

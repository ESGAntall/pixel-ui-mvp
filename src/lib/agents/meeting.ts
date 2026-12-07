import { callGeminiJson } from '@/lib/gemini';
import { DebateTurn, EmitFn, TaskBreakdown } from '@/types/agent';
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
    'Toàn bộ 4 Agent đang tập trung tại Phòng họp để phản biện phương án thiết kế.',
    'info',
    'Đang ổn định chỗ ngồi...'
  );

  // Chờ nhân vật đi bộ từ các phòng vào ngồi quanh bàn họp
  await sleep(1600);

  const fallbackScript: DebateScriptResponse = {
    turns: [
      {
        speakerId: 'orchestrator',
        targetId: 'designer',
        stance: 'propose',
        message: `Tôi đề xuất làm layout tối giản 1 cột cho ${plan.platforms.join(' & ')} để tiết kiệm thời gian triển khai.`,
      },
      {
        speakerId: 'designer',
        targetId: 'orchestrator',
        stance: 'object',
        message:
          'Phản đối! Nếu dùng 1 cột trên Web sẽ rất trống trải và thiếu điểm nhấn thương hiệu. Cần chia 2 cột trên Desktop và giữ 1 cột tối ưu ngón cái trên Mobile!',
      },
      {
        speakerId: 'qa',
        targetId: 'designer',
        stance: 'counter',
        message:
          'Khoan đã! Cả hai đều quên trạng thái lỗi mạng, validate sai định dạng và nút thao tác nhanh. Nếu không chốt rõ từ đầu sẽ vỡ UX khi dùng thật!',
      },
      {
        speakerId: 'orchestrator',
        targetId: 'secretary',
        stance: 'conclude',
        message:
          'Chốt phương án kết hợp: Desktop 2 cột có độ tương phản cao, Mobile ưu tiên thao tác nhanh + đầy đủ trạng thái Loading/Error/Empty. Bắt đầu triển khai!',
      },
    ],
    consensusBrief:
      'Thống nhất sau tranh luận: Tách biệt bố cục tối ưu cho từng thiết bị (Desktop đa cột cân đối, Mobile tối ưu thao tác một tay), bảng màu tương phản cao, bắt buộc có đủ trạng thái Loading/Error/Empty.',
  };

  let script = fallbackScript;

  if (apiKey) {
    const systemPrompt = `Bạn là bộ điều phối cuộc họp tranh luận sản phẩm giữa 4 AI Agent trong studio thiết kế UI/UX:
- "orchestrator": Trưởng nhóm Điều phối (thực dụng, ưu tiên tốc độ và cấu trúc rõ ràng).
- "designer": Chuyên gia UI/UX (bảo vệ thẩm mỹ, phân cấp thị giác, màu sắc, trải nghiệm người dùng, hay phản biện lại Điều phối).
- "qa": Chuyên gia QA/UX (khó tính, soi lỗi biên, trường hợp nhập sai, responsiveness, hay bắt bẻ cả hai người kia).
- "secretary": Thư ký (tổng hợp ý kiến).

Hãy tạo một cuộc tranh luận kịch tính, thực tế, đi thẳng vào bài toán của khách hàng gồm đúng 4 lượt thoại ngắn gọn (mỗi câu tối đa 32 từ, tiếng Việt tự nhiên, có tính tranh luận "Phản đối!", "Khoan đã!", "Chốt phương án!").

Trả về JSON theo đúng schema:
{
  "turns": [
    { "speakerId": "orchestrator", "targetId": "designer", "stance": "propose", "message": "..." },
    { "speakerId": "designer", "targetId": "orchestrator", "stance": "object", "message": "..." },
    { "speakerId": "qa", "targetId": "designer", "stance": "counter", "message": "..." },
    { "speakerId": "orchestrator", "targetId": "secretary", "stance": "conclude", "message": "..." }
  ],
  "consensusBrief": "Tóm tắt 2-3 câu kết luận cuối cùng sau cuộc tranh luận để làm kim chỉ nam cho UI/UX Designer và QA."
}`;

    script = await callGeminiJson<DebateScriptResponse>(
      systemPrompt,
      `Yêu cầu khách hàng: ${originalPrompt}\nNền tảng: ${plan.platforms.join(', ')}`,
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

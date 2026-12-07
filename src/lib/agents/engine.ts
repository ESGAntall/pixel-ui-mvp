import { getGeminiApiKey } from '@/lib/gemini';
import { EmitFn } from '@/types/agent';
import { runDesignerTask } from './designer';
import { runTeamDebateMeeting } from './meeting';
import { analyzeAndSplitTasks, reviewAndConfirm } from './orchestrator';
import { runQaTask } from './qa';
import { SecretaryAgent } from './secretary';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const MAX_RETRIES = 2;

export async function runMultiAgentPipeline(prompt: string, emit: EmitFn) {
  const apiKey = getGeminiApiKey();
  const secretary = new SecretaryAgent(emit);

  try {
    secretary.report(
      'Khởi động hệ thống',
      'Đã tiếp nhận yêu cầu từ người dùng, chuyển cho Agent Điều phối kiểm duyệt.',
      'info',
      'Đang ghi nhận yêu cầu...'
    );

    // 1. ORCHESTRATOR KIỂM DUYỆT ĐẦU VÀO
    emit({
      type: 'agent_update',
      agentId: 'orchestrator',
      status: 'working',
      thought: 'Đang kiểm duyệt tính hợp lệ của yêu cầu...',
    });

    if (!apiKey) await sleep(700);
    const plan = await analyzeAndSplitTasks(prompt, apiKey);

    if (!plan.isValidUiRequest) {
      const reason =
        plan.rejectReason ||
        'Yêu cầu không thuộc phạm vi thiết kế giao diện. Vui lòng nhập mô tả màn hình hoặc ứng dụng.';

      emit({
        type: 'agent_update',
        agentId: 'orchestrator',
        status: 'rejected',
        thought: 'Từ chối task: Không phải yêu cầu thiết kế UI!',
      });

      secretary.report(
        'Từ chối yêu cầu không hợp lệ',
        reason,
        'warning',
        'Đã chặn yêu cầu ngoài phạm vi!'
      );

      emit({ type: 'error', message: reason });
      return;
    }

    // 2. TOÀN BỘ AGENT VÀO PHÒNG HỌP 2.5D TRANH LUẬN CHỐT PHƯƠNG ÁN
    const consensusBrief = await runTeamDebateMeeting(prompt, plan, emit, secretary, apiKey);

    // 3. TẢN VỀ BÀN LÀM VIỆC & VÒNG LẶP THỰC THI - NGHIỆM THU
    let attempt = 1;
    let approved = false;
    let currentDesign = '';
    let finalSpec = '';
    let lastFeedback = '';
    let finalScore = 0;

    const enrichedDesignerTask = `${plan.designerTask}\n\n[KẾT LUẬN THỐNG NHẤT SAU CUỘC HỌP TEAM]:\n${consensusBrief}`;
    const enrichedQaTask = `${plan.qaTask}\n\n[CÁC ĐIỂM RỦI RO ĐÃ CẢNH BÁO TRONG CUỘC HỌP]:\n${consensusBrief}`;

    while (attempt <= MAX_RETRIES && !approved) {
      const isRevision = attempt > 1;

      // 3a. UI/UX Designer về bàn máy tính triển khai
      emit({
        type: 'agent_update',
        agentId: 'designer',
        status: 'working',
        thought: isRevision
          ? `Vòng ${attempt}: Đang chỉnh sửa theo kết luận nghiệm thu...`
          : 'Đang thiết kế chi tiết theo phương án đã chốt...',
      });

      secretary.report(
        isRevision ? `Chỉnh sửa thiết kế (Vòng ${attempt})` : 'Triển khai thiết kế chi tiết',
        isRevision
          ? 'UI/UX Designer đang cập nhật lại bản đặc tả theo góp ý.'
          : 'UI/UX Designer đã về bàn làm việc để dựng bảng màu, text, input và button.',
        isRevision ? 'warning' : 'info',
        isRevision ? `Theo dõi sửa lỗi vòng ${attempt}...` : 'UI/UX đang code đặc tả...'
      );

      if (!apiKey) await sleep(1100);
      currentDesign = await runDesignerTask(
        prompt,
        enrichedDesignerTask,
        isRevision ? lastFeedback : undefined,
        isRevision ? currentDesign : undefined,
        apiKey
      );

      emit({
        type: 'agent_update',
        agentId: 'designer',
        status: 'done',
        thought: `Hoàn tất bản thiết kế (Vòng ${attempt})`,
      });

      // 3b. QA Reviewer kiểm thử tại bàn
      emit({
        type: 'agent_update',
        agentId: 'qa',
        status: 'working',
        thought: 'Đang kiểm tra trạng thái Loading / Error / Empty...',
      });

      if (!apiKey) await sleep(850);
      const qaChecklist = await runQaTask(currentDesign, enrichedQaTask, apiKey);

      emit({
        type: 'agent_update',
        agentId: 'qa',
        status: 'done',
        thought: 'Đã khóa xong checklist kiểm thử UX!',
      });

      finalSpec = `${currentDesign.trim()}\n\n---\n\n${qaChecklist.trim()}`;

      // 3c. Nghiệm thu tại Phòng họp
      emit({
        type: 'agent_update',
        agentId: 'orchestrator',
        status: 'reviewing',
        thought: `Đang nghiệm thu tổng thể vòng ${attempt}...`,
      });

      secretary.report(
        `Nghiệm thu kết quả (Vòng ${attempt})`,
        'Agent Điều phối đang đối chiếu bản đặc tả với kết luận cuộc họp.',
        'info',
        'Đang chờ Điều phối duyệt...'
      );

      if (!apiKey) await sleep(850);
      const review = await reviewAndConfirm(prompt, finalSpec, attempt, apiKey);
      finalScore = review.score;

      if (review.approved) {
        approved = true;
        emit({
          type: 'agent_update',
          agentId: 'orchestrator',
          status: 'done',
          thought: `Đã duyệt hoàn tất (${review.score}/100)!`,
        });

        secretary.report(
          'Nghiệm thu ĐẠT CHUẨN',
          `Xác nhận hoàn tất (${review.score}/100): ${review.feedback}`,
          'success',
          'Đã duyệt! Đang xuất báo cáo...'
        );
      } else if (attempt < MAX_RETRIES) {
        lastFeedback = review.feedback;
        emit({
          type: 'agent_update',
          agentId: 'orchestrator',
          status: 'rejected',
          thought: 'Chưa khớp kết luận họp! Yêu cầu UI/UX sửa lại...',
        });

        secretary.report(
          `Trả lại sửa bổ sung (Vòng ${attempt})`,
          `Lý do: ${review.feedback}`,
          'warning',
          'Đang trả task về sửa lại!'
        );

        await sleep(700);
        attempt++;
      } else {
        approved = true;
        emit({
          type: 'agent_update',
          agentId: 'orchestrator',
          status: 'done',
          thought: `Đã chốt bản hoàn thiện sau ${attempt} vòng.`,
        });
      }
    }

    const secretarySummary = secretary.finalize(attempt, finalScore);

    emit({
      type: 'complete',
      result: finalSpec,
      secretarySummary,
      mode: apiKey ? 'LIVE_AI' : 'MOCK_TEST',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Lỗi không xác định trong hệ thống';
    secretary.report('Cảnh báo lỗi hệ thống', message, 'warning', 'Hệ thống gặp lỗi!');
    emit({ type: 'error', message });
  }
}

import { getGeminiApiKey } from '@/lib/gemini';
import { EmitFn, PageSpecPlan, SpecFile } from '@/types/agent';
import { runDesignerPageTask } from './designer';
import { runTeamDebateMeeting } from './meeting';
import { analyzeAndSplitTasks, reviewAndConfirm } from './orchestrator';
import { runQaPageTask } from './qa';
import { SecretaryAgent } from './secretary';
import { validateSpecFileAgainstRules } from './specValidation';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const MAX_RETRIES = 2;

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await fn(items[current], current);
    }
  }

  const workerCount = Math.min(Math.max(1, limit), items.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

export async function runMultiAgentPipeline(prompt: string, emit: EmitFn) {
  const apiKey = getGeminiApiKey();
  const secretary = new SecretaryAgent(emit);

  try {
    secretary.report(
      'Khởi động hệ thống',
      'Đã tiếp nhận yêu cầu từ người dùng, chuyển cho Agent Điều phối kiểm duyệt theo Rule [ORCH-R1..R4].',
      'info',
      'Đang ghi nhận yêu cầu...'
    );

    // 1. ORCHESTRATOR KIỂM DUYỆT ĐẦU VÀO & PHÂN RÃ ĐA TRANG
    emit({
      type: 'agent_update',
      agentId: 'orchestrator',
      status: 'working',
      thought: 'Đang kiểm duyệt & phân rã danh sách trang (.md)...',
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
        thought: 'Từ chối task: Vi phạm Gatekeeper [ORCH-R1]!',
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

    const plannedFileNames = plan.pages.map((p) => p.filename).join(', ');
    secretary.report(
      `Phân rã thành ${plan.pages.length} trang độc lập`,
      `Danh sách file .md mục tiêu: ${plannedFileNames}`,
      'info',
      `Đã chốt ${plan.pages.length} file .md mục tiêu`
    );

    // 2. TOÀN BỘ AGENT VÀO PHÒNG HỌP 2.5D TRANH LUẬN CHỐT PHƯƠNG ÁN
    const consensusBrief = await runTeamDebateMeeting(
      prompt,
      plan,
      emit,
      secretary,
      apiKey
    );

    // 3. TẢN VỀ BÀN LÀM VIỆC & VÒNG LẶP THỰC THI THEO TỪNG PAGE - NGHIỆM THU
    let attempt = 1;
    let approved = false;
    let lastFeedback = '';
    let finalScore = 0;

    const draftDesignMap = new Map<string, string>();
    const fileMap = new Map<string, SpecFile>();
    let targetRevisionIds: Set<string> | null = null;

    const concurrency = apiKey ? 3 : 1;

    while (attempt <= MAX_RETRIES && !approved) {
      const isRevision = attempt > 1;
      const targetPages: PageSpecPlan[] =
        isRevision && targetRevisionIds && targetRevisionIds.size > 0
          ? plan.pages.filter((p) => targetRevisionIds!.has(p.id))
          : plan.pages;

      const pagesToBuild = targetPages.length > 0 ? targetPages : plan.pages;

      // 3a. UI/UX Designer triển khai từng file .md độc lập
      emit({
        type: 'agent_update',
        agentId: 'designer',
        status: 'working',
        thought: isRevision
          ? `Vòng ${attempt}: Đang sửa ${pagesToBuild.length} file .md theo nghiệm thu...`
          : `Đang thiết kế ${pagesToBuild.length} file .md độc lập...`,
      });

      secretary.report(
        isRevision
          ? `Chỉnh sửa thiết kế (Vòng ${attempt})`
          : `Triển khai ${pagesToBuild.length} file .md độc lập`,
        isRevision
          ? `UI/UX Designer đang cập nhật lại: ${pagesToBuild.map((p) => p.filename).join(', ')}`
          : `UI/UX Designer viết riêng từng trang: ${pagesToBuild.map((p) => p.filename).join(', ')}`,
        isRevision ? 'warning' : 'info',
        isRevision ? `Đang sửa vòng ${attempt}...` : 'Đang xuất từng file .md...'
      );

      await mapWithConcurrency(pagesToBuild, concurrency, async (page, idx) => {
        emit({
          type: 'agent_update',
          agentId: 'designer',
          status: 'working',
          thought: `Thiết kế ${idx + 1}/${pagesToBuild.length}: ${page.filename}`,
        });

        if (!apiKey) await sleep(350);

        const pageDesign = await runDesignerPageTask({
          originalPrompt: prompt,
          pagePlan: page,
          allPages: plan.pages,
          sharedDesignSystem: plan.sharedDesignSystem,
          designerTask: plan.designerTask,
          consensusBrief,
          revisionFeedback: isRevision ? lastFeedback : undefined,
          previousDraft: isRevision ? draftDesignMap.get(page.id) : undefined,
          apiKey,
        });

        draftDesignMap.set(page.id, pageDesign);
        return pageDesign;
      });

      emit({
        type: 'agent_update',
        agentId: 'designer',
        status: 'done',
        thought: `Hoàn tất ${pagesToBuild.length} bản thiết kế (Vòng ${attempt})`,
      });

      // 3b. QA Reviewer kiểm thử UX từng file .md
      emit({
        type: 'agent_update',
        agentId: 'qa',
        status: 'working',
        thought: `Đang kiểm thử Loading / Error / Empty cho ${pagesToBuild.length} file...`,
      });

      await mapWithConcurrency(pagesToBuild, concurrency, async (page, idx) => {
        emit({
          type: 'agent_update',
          agentId: 'qa',
          status: 'working',
          thought: `Kiểm thử UX ${idx + 1}/${pagesToBuild.length}: ${page.filename}`,
        });

        if (!apiKey) await sleep(300);

        const designSpec = draftDesignMap.get(page.id) || '';
        const qaChecklist = await runQaPageTask({
          pagePlan: page,
          designSpec,
          qaTask: plan.qaTask,
          apiKey,
        });

        const combinedFileContent = `${designSpec.trim()}\n\n---\n\n${qaChecklist.trim()}`;

        fileMap.set(page.id, {
          id: page.id,
          filename: page.filename,
          title: page.title,
          platform: page.platform,
          route: page.route,
          content: combinedFileContent,
          qaStatus: isRevision ? 'revised' : 'approved',
        });
      });

      emit({
        type: 'agent_update',
        agentId: 'qa',
        status: 'done',
        thought: `Đã khóa QA Checklist cho ${pagesToBuild.length} file!`,
      });

      // Giữ đúng thứ tự trang theo plan.pages
      const orderedFiles: SpecFile[] = plan.pages
        .map((p) => fileMap.get(p.id))
        .filter((f): f is SpecFile => Boolean(f));

      // Kiểm tra tự động theo Rule trước khi Orchestrator nghiệm thu
      const ruleViolationsByFileId: Record<string, string[]> = {};
      for (const page of plan.pages) {
        const file = fileMap.get(page.id);
        if (!file) {
          ruleViolationsByFileId[page.id] = [
            `[ORCH-R2] Thiếu file đầu ra cho trang "${page.filename}".`,
          ];
        } else {
          const violations = validateSpecFileAgainstRules(file, page);
          if (violations.length > 0) {
            ruleViolationsByFileId[page.id] = violations;
          }
        }
      }

      // 3c. Nghiệm thu tại Phòng họp
      emit({
        type: 'agent_update',
        agentId: 'orchestrator',
        status: 'reviewing',
        thought: `Đang nghiệm thu ${orderedFiles.length} file .md (Vòng ${attempt})...`,
      });

      secretary.report(
        `Nghiệm thu kết quả (Vòng ${attempt})`,
        `Agent Điều phối đối chiếu ${orderedFiles.length} file .md với Rule, Skill và biên bản cuộc họp.`,
        'info',
        'Đang chờ Điều phối duyệt...'
      );

      if (!apiKey) await sleep(750);
      const review = await reviewAndConfirm(
        prompt,
        plan,
        orderedFiles,
        ruleViolationsByFileId,
        attempt,
        apiKey
      );
      finalScore = review.score;

      if (review.approved) {
        approved = true;
        emit({
          type: 'agent_update',
          agentId: 'orchestrator',
          status: 'done',
          thought: `Đã duyệt ${orderedFiles.length} file .md (${review.score}/100)!`,
        });

        secretary.report(
          'Nghiệm thu ĐẠT CHUẨN',
          `Xác nhận hoàn tất ${orderedFiles.length} file .md (${review.score}/100): ${review.feedback}`,
          'success',
          'Đã duyệt! Đang xuất bộ file .md...'
        );
      } else if (attempt < MAX_RETRIES) {
        lastFeedback = review.feedback;
        targetRevisionIds = new Set(
          review.failedFileIds && review.failedFileIds.length > 0
            ? review.failedFileIds
            : plan.pages.map((p) => p.id)
        );

        emit({
          type: 'agent_update',
          agentId: 'orchestrator',
          status: 'rejected',
          thought: 'Chưa đạt nghiệm thu! Yêu cầu sửa đúng file thiếu sót...',
        });

        secretary.report(
          `Trả lại sửa bổ sung (Vòng ${attempt})`,
          `Lý do: ${review.feedback}`,
          'warning',
          'Đang trả task về sửa lại!'
        );

        await sleep(650);
        attempt++;
      } else {
        approved = true;
        emit({
          type: 'agent_update',
          agentId: 'orchestrator',
          status: 'done',
          thought: `Đã chốt ${orderedFiles.length} file .md sau ${attempt} vòng.`,
        });
      }
    }

    const finalFiles: SpecFile[] = plan.pages
      .map((p) => fileMap.get(p.id))
      .filter((f): f is SpecFile => Boolean(f));

    const combinedFallback = finalFiles
      .map((f) => `<!-- FILE: ${f.filename} -->\n${f.content}`)
      .join('\n\n---\n\n');

    const secretarySummary = secretary.finalize(attempt, finalScore, finalFiles);

    emit({
      type: 'complete',
      files: finalFiles,
      result: combinedFallback,
      secretarySummary,
      mode: apiKey ? 'LIVE_AI' : 'MOCK_TEST',
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Lỗi không xác định trong hệ thống';
    secretary.report('Cảnh báo lỗi hệ thống', message, 'warning', 'Hệ thống gặp lỗi!');
    emit({ type: 'error', message });
  }
}

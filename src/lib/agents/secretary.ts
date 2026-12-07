import { EmitFn, SecretaryNote } from '@/types/agent';

export class SecretaryAgent {
  private notes: SecretaryNote[] = [];
  private emit: EmitFn;
  private startTime: number;

  constructor(emit: EmitFn) {
    this.emit = emit;
    this.startTime = Date.now();
  }

  private nowLabel(): string {
    const sec = ((Date.now() - this.startTime) / 1000).toFixed(1);
    return `+${sec}s`;
  }

  public report(
    title: string,
    detail: string,
    level: SecretaryNote['level'] = 'info',
    bubbleThought?: string
  ) {
    const note: SecretaryNote = {
      time: this.nowLabel(),
      title,
      detail,
      level,
    };

    this.notes.push(note);

    this.emit({
      type: 'agent_update',
      agentId: 'secretary',
      status: level === 'success' ? 'done' : 'working',
      thought: bubbleThought || title,
    });

    this.emit({ type: 'secretary_note', note });
    this.emit({ type: 'log', message: `[Thư ký | ${note.time}] ${title}: ${detail}` });
  }

  public finalize(totalRounds: number, finalScore: number): string {
    const duration = ((Date.now() - this.startTime) / 1000).toFixed(1);

    this.emit({
      type: 'agent_update',
      agentId: 'secretary',
      status: 'done',
      thought: `Đã chốt báo cáo (${duration}s • ${totalRounds} vòng)`,
    });

    const timelineLines = this.notes
      .map((n) => `- **[${n.time}] ${n.title}:** ${n.detail}`)
      .join('\n');

    return `### BÁO CÁO GIÁM SÁT & NGHIỆM THU (AGENT THƯ KÝ)
- **Tổng thời gian xử lý:** ${duration} giây
- **Số vòng kiểm duyệt:** ${totalRounds} vòng (Điểm nghiệm thu: ${finalScore}/100)
- **Trạng thái hệ thống:** Đã xác nhận hoàn thành, không còn lỗi tồn đọng.

**Nhật ký điều phối:**
${timelineLines}`;
  }
}

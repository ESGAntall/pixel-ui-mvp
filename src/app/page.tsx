'use client';

import { useState } from 'react';
import { AgentState, PipelineEvent } from '@/types/agent';
import { PixelOffice } from '@/components/PixelOffice';
import { SpecOutput } from '@/components/SpecOutput';

const INITIAL_AGENTS: AgentState[] = [
  {
    id: 'pm',
    name: 'Agent PM',
    role: 'Phân tích & Chia màn hình',
    color: '#3B82F6',
    status: 'idle',
    thought: 'Sẵn sàng nhận mô tả...',
  },
  {
    id: 'designer',
    name: 'Agent UI/UX',
    role: 'Màu sắc, Text, Input, Btn',
    color: '#EC4899',
    status: 'idle',
    thought: 'Đang chờ brief từ PM...',
  },
  {
    id: 'qa',
    name: 'Agent QA',
    role: 'Rà soát UX & Trạng thái',
    color: '#10B981',
    status: 'idle',
    thought: 'Đang chờ bản nháp UI...',
  },
];

const SAMPLE_PROMPT =
  'Thiết kế giao diện web và app login cho phần mềm chấm công. Cần rõ từng màn hình có text gì, button nào, input gì và bảng màu cụ thể.';

export default function HomePage() {
  const [prompt, setPrompt] = useState(SAMPLE_PROMPT);
  const [agents, setAgents] = useState<AgentState[]>(INITIAL_AGENTS);
  const [logs, setLogs] = useState<string[]>([]);
  const [result, setResult] = useState('');
  const [mode, setMode] = useState<'LIVE_AI' | 'MOCK_TEST' | null>(null);
  const [running, setRunning] = useState(false);

  const handleRun = async () => {
    if (!prompt.trim() || running) return;

    setRunning(true);
    setResult('');
    setMode(null);
    setLogs(['> Khởi động Pixel Multi-Agent Pipeline...']);
    setAgents(INITIAL_AGENTS);

    try {
      const response = await fetch('/api/run-pipeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (!response.body) throw new Error('Không nhận được luồng phản hồi từ server.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split('\n\n');
        buffer = chunks.pop() || '';

        for (const chunk of chunks) {
          if (!chunk.startsWith('data: ')) continue;
          const event: PipelineEvent = JSON.parse(chunk.slice(6));

          if (event.type === 'agent_update') {
            setAgents((prev) =>
              prev.map((a) =>
                a.id === event.agentId
                  ? { ...a, status: event.status, thought: event.thought }
                  : a
              )
            );
          } else if (event.type === 'log') {
            setLogs((prev) => [...prev, event.message]);
          } else if (event.type === 'complete') {
            setResult(event.result);
            setMode(event.mode);
            setLogs((prev) => [...prev, '✓ Hoàn tất toàn bộ quy trình!']);
          } else if (event.type === 'error') {
            setLogs((prev) => [...prev, `✕ Lỗi: ${event.message}`]);
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối';
      setLogs((prev) => [...prev, `✕ ${msg}`]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <h1 className="font-mono text-xl font-bold text-white">
              PIXEL AGENT // UI ARCHITECT MVP
            </h1>
            <p className="text-sm text-slate-400">
              Nhập mô tả ý tưởng → Pixel Agents tự động phân tích & xuất đặc tả UI chi tiết
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPrompt(SAMPLE_PROMPT)}
            className="self-start rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-300 hover:bg-slate-800"
          >
            Nạp Prompt Test Chấm Công
          </button>
        </header>

        {/* Khu vực giao việc + Log terminal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
            <label className="block font-mono text-xs uppercase text-slate-400">
              Mô tả giao diện cần thiết kế (Text Input)
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ví dụ: Thiết kế màn hình web và app login cho phần mềm chấm công..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                onClick={handleRun}
                disabled={running || !prompt.trim()}
                className="rounded-lg bg-blue-600 px-5 py-2.5 font-mono text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition"
              >
                {running ? 'Đang chạy Agents...' : '▶ Giao việc cho PM Agent'}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex flex-col">
            <span className="font-mono text-xs uppercase text-slate-500 mb-2">
              System Event Logs
            </span>
            <div className="flex-1 max-h-36 overflow-y-auto space-y-1 font-mono text-xs text-slate-300">
              {logs.length === 0 ? (
                <span className="text-slate-600">Chờ lệnh kích hoạt...</span>
              ) : (
                logs.map((log, i) => <div key={i}>{log}</div>)
              )}
            </div>
          </div>
        </div>

        {/* Sân khấu Pixel Agents */}
        <PixelOffice agents={agents} />

        {/* Kết quả đặc tả UI */}
        <SpecOutput result={result} mode={mode} />
      </div>
    </main>
  );
}
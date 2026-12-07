'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AgentId,
  AgentState,
  DebateTurn,
  PipelineEvent,
  SecretaryNote,
  SpecFile,
} from '@/types/agent';
import { AGENT_PROFILES } from '@/lib/agents/profiles';
import { PixelOffice } from '@/components/PixelOffice';
import { SpecOutput } from '@/components/SpecOutput';

const INITIAL_AGENTS: AgentState[] = [
  {
    id: 'orchestrator',
    name: 'Agent Điều phối',
    role: 'Chia task & Chủ trì họp',
    color: '#3B82F6',
    status: 'idle',
    thought: 'Đang nghỉ ở Pantry, chờ prompt...',
  },
  {
    id: 'designer',
    name: 'Agent UI/UX',
    role: 'Màu sắc, Text, Input, Btn',
    color: '#EC4899',
    status: 'idle',
    thought: 'Sẵn sàng vào phòng họp...',
  },
  {
    id: 'qa',
    name: 'Agent QA',
    role: 'Phản biện & Kiểm thử UX',
    color: '#10B981',
    status: 'idle',
    thought: 'Chờ tranh luận phương án...',
  },
  {
    id: 'secretary',
    name: 'Agent Thư ký',
    role: 'Ghi biên bản & Báo cáo',
    color: '#8B5CF6',
    status: 'idle',
    thought: 'Trực bàn giám sát 2.5D...',
  },
];

const SAMPLE_PROMPT =
  'Thiết kế giao diện web và app login cho phần mềm chấm công. Cần rõ từng màn hình có text gì, button nào, input gì và bảng màu cụ thể.';

const SAMPLE_MULTI_PAGE_PROMPT =
  'Thiết kế giao diện web thương mại điện tử gồm 4 trang: Trang chủ, Chi tiết sản phẩm, Giỏ hàng và Thanh toán. Cần rõ từng trang có màu sắc Hex, text, input, button và trạng thái UX.';

type WorkspaceTab = 'office' | 'spec' | 'logs';
type AgentFilter = 'all' | 'active' | 'idle' | 'done';

export default function HomePage() {
  const [prompt, setPrompt] = useState(SAMPLE_PROMPT);
  const [agents, setAgents] = useState<AgentState[]>(INITIAL_AGENTS);
  const [activeTurn, setActiveTurn] = useState<DebateTurn | null>(null);
  const [debateHistory, setDebateHistory] = useState<DebateTurn[]>([]);
  const [notes, setNotes] = useState<SecretaryNote[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [files, setFiles] = useState<SpecFile[]>([]);
  const [result, setResult] = useState('');
  const [secretarySummary, setSecretarySummary] = useState('');
  const [mode, setMode] = useState<'LIVE_AI' | 'MOCK_TEST' | null>(null);
  const [running, setRunning] = useState(false);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('office');
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId | null>('orchestrator');
  const [showRulesInspector, setShowRulesInspector] = useState(true);
  const [agentFilter, setAgentFilter] = useState<AgentFilter>('all');
  const [activeOnly, setActiveOnly] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const handleRun = async () => {
    if (!prompt.trim() || running) return;

    setRunning(true);
    setElapsedSec(0);
    setFiles([]);
    setResult('');
    setSecretarySummary('');
    setMode(null);
    setActiveTurn(null);
    setDebateHistory([]);
    setNotes([]);
    setLogs([]);
    setActiveTab('office');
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
            if (event.status !== 'debating') {
              setActiveTurn(null);
            }
            setAgents((prev) =>
              prev.map((a) =>
                a.id === event.agentId
                  ? { ...a, status: event.status, thought: event.thought }
                  : a
              )
            );
          } else if (event.type === 'debate_message') {
            setActiveTurn(event.turn);
            setDebateHistory((prev) => [...prev, event.turn]);
          } else if (event.type === 'secretary_note') {
            setNotes((prev) => [...prev, event.note]);
          } else if (event.type === 'log') {
            setLogs((prev) => [...prev, event.message]);
          } else if (event.type === 'complete') {
            setActiveTurn(null);
            setFiles(event.files || []);
            setResult(event.result);
            setSecretarySummary(event.secretarySummary);
            setMode(event.mode);
          } else if (event.type === 'error') {
            setActiveTurn(null);
            setLogs((prev) => [...prev, `[ERROR] ${event.message}`]);
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối';
      setNotes((prev) => [
        ...prev,
        { time: 'ERR', title: 'Lỗi kết nối', detail: msg, level: 'warning' },
      ]);
    } finally {
      setRunning(false);
    }
  };

  const isWorkingStatus = (s: AgentState['status']) =>
    s === 'debating' || s === 'working' || s === 'reviewing' || s === 'rejected';

  const activeCount = agents.filter((a) => isWorkingStatus(a.status)).length;
  const idleCount = agents.filter((a) => a.status === 'idle').length;
  const doneCount = agents.filter((a) => a.status === 'done').length;

  const filteredAgents = agents.filter((a) => {
    const isAct = isWorkingStatus(a.status);
    if (activeOnly && !isAct) return false;
    if (agentFilter === 'active') return isAct;
    if (agentFilter === 'idle') return a.status === 'idle';
    if (agentFilter === 'done') return a.status === 'done';
    return true;
  });

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#0E0F13] text-slate-200 flex flex-col font-mono">
      {/* TOP BAR */}
      <header className="h-10 border-b border-slate-800/90 bg-[#14151B] px-3 flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 font-bold text-white tracking-wider">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span>PIXEL STUDIO 2.5D</span>
          </div>

          <nav className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('office')}
              className={`px-3 py-1.5 rounded transition ${
                activeTab === 'office'
                  ? 'bg-slate-800 text-white font-bold border-b-2 border-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              2.5D OFFICE
            </button>
            <button
              onClick={() => setActiveTab('spec')}
              className={`px-3 py-1.5 rounded flex items-center gap-1.5 transition ${
                activeTab === 'spec'
                  ? 'bg-slate-800 text-white font-bold border-b-2 border-blue-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>UI SPECIFICATION</span>
              {files.length > 0 ? (
                <span className="rounded-full bg-emerald-500 px-1.5 py-0.2 text-[10px] font-bold text-slate-950">
                  {files.length} .MD
                </span>
              ) : result ? (
                <span className="rounded-full bg-emerald-500 px-1.5 py-0.2 text-[10px] font-bold text-slate-950">
                  READY
                </span>
              ) : null}
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-3 py-1.5 rounded transition ${
                activeTab === 'logs'
                  ? 'bg-slate-800 text-white font-bold border-b-2 border-violet-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              LOGS ({logs.length})
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/slides"
            className="rounded border border-blue-500/40 bg-blue-950/30 hover:bg-blue-900/50 px-2.5 py-1 text-[11px] font-bold text-blue-300 transition"
          >
            Slides ↗
          </Link>
          <div className="hidden sm:flex items-center gap-2 rounded border border-slate-800 bg-[#0E0F13] px-2.5 py-1 text-[11px] text-slate-400">
            <span>Thời gian:</span>
            <span className="text-slate-200 font-bold">{elapsedSec}s</span>
          </div>
          <button
            onClick={handleRun}
            disabled={running || !prompt.trim()}
            className="rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-3.5 py-1 font-bold text-slate-950 transition"
          >
            {running ? '● Đang vận hành...' : '▶ Giao việc'}
          </button>
        </div>
      </header>

      {/* MAIN 3-COLUMN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden">
        {/* CỘT TRÁI: BRIEF & BIÊN BẢN TRANH LUẬN */}
        <aside className="w-72 border-r border-slate-800/90 bg-[#14151B] flex flex-col shrink-0">
          <div className="px-3 py-2.5 border-b border-slate-800/80 flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400">
            <span>Task Brief</span>
            <div className="flex items-center gap-2 normal-case">
              <button
                type="button"
                onClick={() => setPrompt(SAMPLE_PROMPT)}
                className="text-blue-400 hover:underline"
              >
                Mẫu 2 page
              </button>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={() => setPrompt(SAMPLE_MULTI_PAGE_PROMPT)}
                className="text-emerald-400 hover:underline"
              >
                Mẫu 4 page
              </button>
            </div>
          </div>

          <div className="p-3 border-b border-slate-800/80 space-y-2.5">
            <textarea
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Nhập mô tả giao diện cần thiết kế..."
              className="w-full rounded-lg border border-slate-700/80 bg-[#0D0E12] p-2.5 text-xs leading-relaxed text-slate-100 focus:border-emerald-500 focus:outline-none resize-none"
            />
            <button
              onClick={handleRun}
              disabled={running || !prompt.trim()}
              className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 py-2 text-xs font-bold text-white transition"
            >
              {running ? 'Agents đang họp & làm...' : '▶ Triệu tập họp & Giao việc'}
            </button>
            {(files.length > 0 || result) && (
              <button
                onClick={() => setActiveTab('spec')}
                className="w-full rounded-lg border border-emerald-500/50 bg-emerald-950/40 hover:bg-emerald-900/50 py-1.5 text-xs font-bold text-emerald-300 transition"
              >
                {files.length > 0
                  ? `📄 Xem ${files.length} file .md Spec`
                  : '📄 Xem Kết Quả UI Spec'}
              </button>
            )}
          </div>

          {/* Khung theo dõi trực tiếp cuộc tranh luận trong phòng họp */}
          <div className="flex-1 flex flex-col overflow-hidden p-3 bg-[#101116]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase text-amber-400">
                ⚡ Phòng họp tranh luận
              </span>
              <span className="text-[10px] text-slate-500">{debateHistory.length} lượt</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {debateHistory.length === 0 ? (
                <div className="text-[11px] text-slate-600 pt-1">
                  Khi giao việc, 4 Agent sẽ tập trung tại phòng họp 2.5D để phản biện phương án...
                </div>
              ) : (
                debateHistory.map((turn, idx) => {
                  const isConflict = turn.stance === 'object' || turn.stance === 'counter';
                  return (
                    <div
                      key={idx}
                      className={`rounded border p-2 text-[11px] ${
                        isConflict
                          ? 'border-rose-500/40 bg-rose-950/25 text-rose-200'
                          : turn.stance === 'conclude'
                          ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
                          : 'border-slate-800 bg-[#171922] text-slate-300'
                      }`}
                    >
                      <div className="font-bold uppercase text-[10px] mb-0.5">
                        {turn.speakerId} → {turn.targetId || 'Team'}
                      </div>
                      <p className="text-[10px] leading-snug">{turn.message}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        {/* CỘT GIỮA: SÂN KHẤU 2.5D ISOMETRIC / UI SPEC / LOGS */}
        <main className="flex-1 relative flex flex-col overflow-hidden bg-[#0D0E12]">
          {activeTab === 'office' && (
            <PixelOffice
              agents={agents}
              activeTurn={activeTurn}
              selectedAgentId={selectedAgentId}
              onSelectAgent={(id) => setSelectedAgentId(id)}
              zoom={zoom}
            />
          )}

          {activeTab === 'spec' && (
            <SpecOutput
              files={files}
              result={result}
              secretarySummary={secretarySummary}
              mode={mode}
            />
          )}

          {activeTab === 'logs' && (
            <div className="flex-1 overflow-y-auto p-6 space-y-1.5 text-xs">
              {logs.length === 0 ? (
                <div className="text-slate-600">Chưa có nhật ký hệ thống...</div>
              ) : (
                logs.map((l, i) => (
                  <div key={i} className="text-slate-300 border-b border-slate-800/50 pb-1">
                    {l}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Floating Dock */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#181920]/95 px-2.5 py-1.5 shadow-2xl backdrop-blur-md">
            <button
              onClick={() => setActiveTab('office')}
              className={`px-3 py-1 rounded-lg text-[11px] flex flex-col items-center gap-0.5 transition ${
                activeTab === 'office' ? 'text-emerald-400 bg-slate-800/80' : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>❖</span>
              <span>2.5D View</span>
            </button>
            <button
              onClick={() => setActiveTab('spec')}
              className={`px-3 py-1 rounded-lg text-[11px] flex flex-col items-center gap-0.5 transition ${
                activeTab === 'spec' ? 'text-blue-400 bg-slate-800/80' : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>▤</span>
              <span>UI Spec</span>
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
              className="px-2.5 py-1 rounded-lg text-[11px] text-slate-400 hover:text-white flex flex-col items-center gap-0.5"
            >
              <span>－</span>
              <span>Zoom-</span>
            </button>
            <button
              onClick={() => setZoom(1)}
              className="px-2.5 py-1 rounded-lg text-[11px] text-slate-400 hover:text-white flex flex-col items-center gap-0.5"
            >
              <span>⛶</span>
              <span>Fit</span>
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.15).toFixed(2)))}
              className="px-2.5 py-1 rounded-lg text-[11px] text-slate-400 hover:text-white flex flex-col items-center gap-0.5"
            >
              <span>＋</span>
              <span>Zoom+</span>
            </button>
            <button
              onClick={handleRun}
              disabled={running}
              className="px-3 py-1 rounded-lg text-[11px] text-amber-400 hover:bg-slate-800/80 disabled:opacity-40 flex flex-col items-center gap-0.5"
            >
              <span>▶</span>
              <span>Run</span>
            </button>
          </div>
        </main>

        {/* CỘT PHẢI: AGENTS ROSTER & BÁO CÁO THƯ KÝ */}
        <aside className="w-80 border-l border-slate-800/90 bg-[#14151B] flex flex-col shrink-0">
          <div className="px-3 py-2.5 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <span>Agents</span>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                {agents.length}
              </span>
            </div>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={activeOnly}
                onChange={(e) => setActiveOnly(e.target.checked)}
                className="accent-emerald-500"
              />
              <span>Active only</span>
            </label>
          </div>

          <div className="px-3 py-2 border-b border-slate-800/80 grid grid-cols-4 gap-1 text-[10px]">
            <button
              onClick={() => setAgentFilter('all')}
              className={`py-1 rounded border ${
                agentFilter === 'all'
                  ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300 font-bold'
                  : 'border-slate-800 bg-[#0E0F13] text-slate-400'
              }`}
            >
              All {agents.length}
            </button>
            <button
              onClick={() => setAgentFilter('active')}
              className={`py-1 rounded border ${
                agentFilter === 'active'
                  ? 'border-amber-500/60 bg-amber-950/40 text-amber-300 font-bold'
                  : 'border-slate-800 bg-[#0E0F13] text-slate-400'
              }`}
            >
              Act {activeCount}
            </button>
            <button
              onClick={() => setAgentFilter('idle')}
              className={`py-1 rounded border ${
                agentFilter === 'idle'
                  ? 'border-slate-500 bg-slate-800 text-white font-bold'
                  : 'border-slate-800 bg-[#0E0F13] text-slate-400'
              }`}
            >
              Idl {idleCount}
            </button>
            <button
              onClick={() => setAgentFilter('done')}
              className={`py-1 rounded border ${
                agentFilter === 'done'
                  ? 'border-blue-500/60 bg-blue-950/40 text-blue-300 font-bold'
                  : 'border-slate-800 bg-[#0E0F13] text-slate-400'
              }`}
            >
              Don {doneCount}
            </button>
          </div>

          <div className="p-2.5 space-y-2 overflow-y-auto max-h-[38%] border-b border-slate-800/90">
            {filteredAgents.map((agent) => {
              const isDeb = agent.status === 'debating';
              const isAct = agent.status === 'working' || agent.status === 'reviewing';
              const isRej = agent.status === 'rejected';
              const isDone = agent.status === 'done';
              const isSelected = selectedAgentId === agent.id;

              return (
                <div
                  key={agent.id}
                  onClick={() => setSelectedAgentId(agent.id)}
                  className={`rounded-lg border p-2.5 flex items-center gap-3 cursor-pointer transition ${
                    isSelected
                      ? 'border-emerald-500/70 bg-slate-800/80'
                      : 'border-slate-800 bg-[#191B23] hover:border-slate-700'
                  }`}
                >
                  <div className="h-10 w-10 rounded bg-[#0E0F13] border border-slate-700/80 flex items-center justify-center shrink-0">
                    <svg width="28" height="28" viewBox="0 0 12 16" shapeRendering="crispEdges">
                      <rect x="2" y="0" width="8" height="3" fill="#1E293B" />
                      <rect x="2" y="3" width="8" height="5" fill="#FDBA74" />
                      <rect x="3" y="5" width="2" height="1.5" fill="#0F172A" />
                      <rect x="7" y="5" width="2" height="1.5" fill="#0F172A" />
                      <rect x="2" y="8" width="8" height="5" fill={agent.color} />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-white truncate">{agent.name}</span>
                      <span
                        className={`text-[10px] font-bold ${
                          isRej
                            ? 'text-rose-400'
                            : isDeb
                            ? 'text-amber-400'
                            : isAct
                            ? 'text-emerald-400'
                            : isDone
                            ? 'text-blue-400'
                            : 'text-slate-500'
                        }`}
                      >
                        ● {agent.status}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{agent.role}</div>
                    <div className="text-[10px] text-amber-300/90 truncate mt-0.5">
                      {agent.thought}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Agent Rules & Skills Inspector */}
          {(() => {
            const inspectedId: AgentId = selectedAgentId ?? 'orchestrator';
            const profile = AGENT_PROFILES[inspectedId];
            return (
              <div className="border-b border-slate-800/90 bg-[#121319] shrink-0">
                <button
                  type="button"
                  onClick={() => setShowRulesInspector((prev) => !prev)}
                  className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-slate-800/40 transition"
                >
                  <span className="text-[11px] font-bold uppercase text-cyan-400 truncate">
                    ⚙ Rule & Skill: {profile.name}
                  </span>
                  <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                    {profile.rules.length}R • {profile.skills.length}S{' '}
                    {showRulesInspector ? '▾' : '▸'}
                  </span>
                </button>

                {showRulesInspector && (
                  <div className="px-3 pb-2.5 max-h-44 overflow-y-auto space-y-2 text-[10px]">
                    <p className="text-slate-400 leading-snug">{profile.scopeBoundary}</p>

                    <div className="space-y-1">
                      {profile.rules.map((rule) => (
                        <div
                          key={rule.id}
                          className="rounded border border-slate-800 bg-[#171922] p-1.5"
                        >
                          <div className="flex items-center justify-between gap-1 font-bold">
                            <span className="text-slate-200 truncate">
                              {rule.id}: {rule.title}
                            </span>
                            <span
                              className={`rounded px-1 py-0.2 text-[9px] shrink-0 ${
                                rule.severity === 'must'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {rule.severity === 'must' ? 'MUST' : 'MUST NOT'}
                            </span>
                          </div>
                          <p className="text-slate-400 leading-snug mt-0.5">{rule.description}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {profile.skills.map((skill) => (
                        <span
                          key={skill.id}
                          title={skill.description}
                          className="rounded border border-cyan-500/30 bg-cyan-950/30 px-1.5 py-0.5 text-[9px] text-cyan-300"
                        >
                          ✦ {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Báo cáo từ Agent Thư ký */}
          <div className="flex-1 flex flex-col overflow-hidden p-3 bg-[#101116]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase text-violet-400">
                ● Báo cáo từ Thư ký
              </span>
              <span className="text-[10px] text-slate-500">{notes.length} tin</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {notes.length === 0 ? (
                <div className="text-[11px] text-slate-600 pt-2">
                  Thư ký sẵn sàng ghi nhận biên bản cuộc họp và tiến độ...
                </div>
              ) : (
                notes.map((n, idx) => (
                  <div
                    key={idx}
                    className={`rounded border p-2 text-[11px] ${
                      n.level === 'warning'
                        ? 'border-rose-500/40 bg-rose-950/30 text-rose-200'
                        : n.level === 'success'
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                        : 'border-slate-800 bg-[#171922] text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold mb-0.5">
                      <span className="truncate">{n.title}</span>
                      <span className="text-[9px] opacity-60 shrink-0 ml-1">{n.time}</span>
                    </div>
                    <p className="text-[10px] opacity-90 leading-snug">{n.detail}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

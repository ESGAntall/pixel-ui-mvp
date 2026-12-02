'use client';

import { AgentState } from '@/types/agent';

function PixelAvatar({ color, working }: { color: string; working: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`w-14 h-14 [image-rendering:pixelated] transition-transform ${
        working ? 'animate-bounce' : ''
      }`}
    >
      {/* Tóc */}
      <rect x="4" y="1" width="8" height="2" fill="#1E293B" />
      <rect x="3" y="2" width="10" height="2" fill="#1E293B" />
      {/* Khuôn mặt */}
      <rect x="4" y="4" width="8" height="5" fill="#FDBA74" />
      {/* Mắt */}
      <rect x="5" y="6" width="2" height="1" fill="#0F172A" />
      <rect x="9" y="6" width="2" height="1" fill="#0F172A" />
      {/* Áo đồng phục theo vai trò */}
      <rect x="3" y="9" width="10" height="5" fill={color} />
      {/* Tay gõ phím */}
      <rect x="2" y="10" width="1" height="3" fill="#FDBA74" />
      <rect x="13" y="10" width="1" height="3" fill="#FDBA74" />
    </svg>
  );
}

export function PixelOffice({ agents }: { agents: AgentState[] }) {
  return (
    <div className="relative rounded-xl border-2 border-slate-700 bg-slate-900 p-6 overflow-hidden">
      {/* Lưới nền sàn văn phòng Pixel */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #64748b 1px, transparent 1px), linear-gradient(to bottom, #64748b 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between mb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-emerald-400">
          ● PIXEL STUDIO WORKSPACE
        </span>
        <span className="font-mono text-xs text-slate-400">
          Luồng chạy: PM → UI Designer → QA Reviewer
        </span>
      </div>

      {/* Các bàn làm việc của Agent */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        {agents.map((agent, idx) => {
          const isWorking = agent.status === 'working';
          const isDone = agent.status === 'done';

          return (
            <div key={agent.id} className="relative flex flex-col items-center">
              {/* Bong bóng suy nghĩ (Speech Bubble) */}
              <div
                className={`mb-3 min-h-[44px] w-full rounded-lg border px-3 py-2 text-center font-mono text-xs transition-all ${
                  isWorking
                    ? 'border-amber-400 bg-amber-950/80 text-amber-200 shadow-lg shadow-amber-500/10'
                    : isDone
                    ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-300'
                    : 'border-slate-700 bg-slate-800/80 text-slate-400'
                }`}
              >
                {agent.thought}
              </div>

              {/* Nhân vật Pixel */}
              <div className="relative">
                <PixelAvatar color={agent.color} working={isWorking} />
                {isDone && (
                  <span className="absolute -top-1 -right-2 rounded bg-emerald-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                    DONE
                  </span>
                )}
              </div>

              {/* Bàn làm việc & Màn hình máy tính */}
              <div className="w-full mt-1 rounded-t-md border-t-4 border-slate-500 bg-slate-800 p-3 text-center shadow-inner">
                <div
                  className={`mx-auto mb-2 h-2 w-12 rounded-sm transition-colors ${
                    isWorking
                      ? 'bg-cyan-400 animate-pulse shadow-[0_0_10px_#22d3ee]'
                      : isDone
                      ? 'bg-emerald-400'
                      : 'bg-slate-600'
                  }`}
                />
                <div className="font-mono text-sm font-bold text-white">{agent.name}</div>
                <div className="font-mono text-[11px] text-slate-400">{agent.role}</div>
              </div>

              {/* Mũi tên nối luồng công việc trên Desktop */}
              {idx < agents.length - 1 && (
                <div className="hidden md:block absolute top-1/2 -right-4 font-mono text-slate-500 font-bold">
                  →
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
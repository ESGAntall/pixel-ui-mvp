'use client';

import { useState } from 'react';

export function SpecOutput({
  result,
  secretarySummary,
  mode,
}: {
  result: string;
  secretarySummary: string;
  mode: 'LIVE_AI' | 'MOCK_TEST' | null;
}) {
  const [copied, setCopied] = useState(false);

  if (!result) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center font-mono">
        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 max-w-md space-y-2">
          <div className="text-sm font-bold text-slate-300">Chưa có bản đặc tả UI nào</div>
          <p className="text-xs text-slate-500">
            Nhập mô tả ở cột bên trái và bấm Giao việc để các Agent di chuyển, phân tích và xuất UI Spec.
          </p>
        </div>
      </div>
    );
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#121318]">
      {secretarySummary && (
        <div className="rounded-xl border border-violet-500/40 bg-violet-950/25 p-5">
          <pre className="font-mono text-xs leading-relaxed text-violet-200 whitespace-pre-wrap">
            {secretarySummary}
          </pre>
        </div>
      )}

      <div className="rounded-xl border border-slate-700/80 bg-[#181920] overflow-hidden shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#111217] px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-white">
              UI SPECIFICATION (ĐÃ NGHIỆM THU)
            </span>
            {mode && (
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  mode === 'LIVE_AI'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
              >
                {mode === 'LIVE_AI' ? 'GEMINI AI LIVE' : 'MOCK TEST'}
              </span>
            )}
          </div>
          <button
            onClick={handleCopy}
            className="rounded bg-slate-800 px-3 py-1.5 font-mono text-xs text-slate-200 hover:bg-slate-700 transition"
          >
            {copied ? '✓ Đã copy' : 'Copy UI Spec'}
          </button>
        </div>

        <pre className="p-5 font-mono text-xs md:text-sm leading-relaxed text-slate-200 whitespace-pre-wrap overflow-x-auto">
          {result}
        </pre>
      </div>
    </div>
  );
}

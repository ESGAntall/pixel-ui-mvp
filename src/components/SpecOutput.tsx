'use client';

import { useState } from 'react';

export function SpecOutput({
  result,
  mode,
}: {
  result: string;
  mode: 'LIVE_AI' | 'MOCK_TEST' | null;
}) {
  const [copied, setCopied] = useState(false);

  if (!result) {
    return (
      <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-8 text-center font-mono text-sm text-slate-500">
        Kết quả đặc tả UI (Text, Button, Input, Màu sắc) sẽ xuất hiện tại đây sau khi các Agent hoàn tất...
      </div>
    );
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-bold text-white">UI SPECIFICATION OUTPUT</span>
          {mode && (
            <span
              className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                mode === 'LIVE_AI'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}
            >
              {mode === 'LIVE_AI' ? 'GEMINI AI LIVE' : 'MOCK TEST MODE (Chưa gắn API Key)'}
            </span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="rounded-md bg-slate-800 px-3 py-1.5 font-mono text-xs text-slate-200 hover:bg-slate-700 transition"
        >
          {copied ? '✓ Đã copy' : 'Copy Text'}
        </button>
      </div>

      <pre className="p-5 font-mono text-sm leading-relaxed text-slate-200 whitespace-pre-wrap overflow-x-auto">
        {result}
      </pre>
    </div>
  );
}
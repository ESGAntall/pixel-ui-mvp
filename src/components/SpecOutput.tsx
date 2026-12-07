'use client';

import { useState } from 'react';
import { createZipBlob } from '@/lib/zip';
import { SpecFile } from '@/types/agent';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function SpecOutput({
  files,
  result,
  secretarySummary,
  mode,
}: {
  files: SpecFile[];
  result: string;
  secretarySummary: string;
  mode: 'LIVE_AI' | 'MOCK_TEST' | null;
}) {
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile: SpecFile | null =
    files.find((f) => f.id === selectedFileId) ?? files[0] ?? null;

  if (files.length === 0 && !result) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center font-mono">
        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 max-w-md space-y-2">
          <div className="text-sm font-bold text-slate-300">Chưa có bản đặc tả UI nào</div>
          <p className="text-xs text-slate-500">
            Nhập mô tả ở cột bên trái và bấm Giao việc. Nếu yêu cầu gồm nhiều trang, hệ thống sẽ xuất thành từng file .md tương ứng.
          </p>
        </div>
      </div>
    );
  }

  const handleCopyFile = async (file: SpecFile) => {
    await navigator.clipboard.writeText(file.content);
    setCopiedId(file.id);
    setTimeout(() => setCopiedId((prev) => (prev === file.id ? null : prev)), 2000);
  };

  const handleCopyRawResult = async () => {
    await navigator.clipboard.writeText(result);
    setCopiedId('__raw__');
    setTimeout(() => setCopiedId((prev) => (prev === '__raw__' ? null : prev)), 2000);
  };

  const handleDownloadSingle = (file: SpecFile) => {
    const blob = new Blob([file.content], { type: 'text/markdown;charset=utf-8' });
    triggerDownload(blob, file.filename);
  };

  const handleDownloadAllZip = () => {
    if (files.length === 0) return;
    const blob = createZipBlob(
      files.map((f) => ({ name: f.filename, content: f.content }))
    );
    triggerDownload(blob, 'ui-specs.zip');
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

      {files.length > 0 ? (
        <div className="rounded-xl border border-slate-700/80 bg-[#181920] overflow-hidden shadow-xl">
          {/* Header tổng */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#111217] px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold text-white">
                {files.length} FILE .MD (ĐÃ NGHIỆM THU)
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

            <div className="flex items-center gap-2">
              {files.length > 1 ? (
                <button
                  onClick={handleDownloadAllZip}
                  className="rounded bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 font-mono text-xs font-bold text-slate-950 transition"
                >
                  ⬇ Tải tất cả (.zip)
                </button>
              ) : (
                activeFile && (
                  <button
                    onClick={() => handleDownloadSingle(activeFile)}
                    className="rounded bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 font-mono text-xs font-bold text-slate-950 transition"
                  >
                    ⬇ Tải file .md
                  </button>
                )
              )}
            </div>
          </div>

          {/* 2-pane Explorer + Markdown Viewer */}
          <div className="flex flex-col md:flex-row min-h-[420px]">
            {/* Left File Explorer */}
            <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-800 bg-[#13141A] p-3 space-y-1.5 shrink-0">
              <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Danh sách file .md ({files.length})
              </div>
              {files.map((file) => {
                const isSelected = activeFile?.id === file.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    className={`w-full text-left rounded-lg border p-2.5 transition ${
                      isSelected
                        ? 'border-blue-500/70 bg-blue-950/35 text-white'
                        : 'border-slate-800/80 bg-[#181A22] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-300 truncate">
                        📄 {file.filename}
                      </span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] text-slate-300 shrink-0">
                        .md
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-slate-200 truncate">
                      {file.title}
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[10px] text-slate-400 gap-2">
                      <span className="truncate">{file.platform}</span>
                      <span className="font-mono text-blue-300 shrink-0">{file.route}</span>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Right Markdown Viewer */}
            {activeFile && (
              <div className="flex-1 flex flex-col min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#15171E] px-4 py-2.5">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="font-mono text-xs font-bold text-emerald-300">
                      {activeFile.filename}
                    </span>
                    <span className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[10px] text-slate-300">
                      {activeFile.platform}
                    </span>
                    <span className="rounded border border-blue-500/40 bg-blue-950/40 px-2 py-0.5 font-mono text-[10px] text-blue-300">
                      {activeFile.route}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyFile(activeFile)}
                      className="rounded bg-slate-800 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:bg-slate-700 transition"
                    >
                      {copiedId === activeFile.id ? '✓ Đã copy' : 'Copy .md'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadSingle(activeFile)}
                      className="rounded border border-emerald-500/50 bg-emerald-950/40 hover:bg-emerald-900/50 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300 transition"
                    >
                      ⬇ Tải {activeFile.filename}
                    </button>
                  </div>
                </div>

                <pre className="p-5 font-mono text-xs md:text-sm leading-relaxed text-slate-200 whitespace-pre-wrap overflow-x-auto">
                  {activeFile.content}
                </pre>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-700/80 bg-[#181920] overflow-hidden shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 bg-[#111217] px-4 py-3">
            <span className="font-mono text-xs font-bold text-white">
              UI SPECIFICATION (ĐÃ NGHIỆM THU)
            </span>
            <button
              onClick={handleCopyRawResult}
              className="rounded bg-slate-800 px-3 py-1.5 font-mono text-xs text-slate-200 hover:bg-slate-700 transition"
            >
              {copiedId === '__raw__' ? '✓ Đã copy' : 'Copy UI Spec'}
            </button>
          </div>
          <pre className="p-5 font-mono text-xs md:text-sm leading-relaxed text-slate-200 whitespace-pre-wrap overflow-x-auto">
            {result}
          </pre>
        </div>
      )}
    </div>
  );
}

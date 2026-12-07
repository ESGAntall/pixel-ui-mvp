'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AGENT_PROFILES } from '@/lib/agents/profiles';
import { AgentId } from '@/types/agent';
import {
  AGENT_VISUALS,
  DUAL_MODE_COMPARISON,
  PIPELINE_STAGES,
  PROMPT_COMPOSITION_LAYERS,
} from '../deckData';

export interface SlideProps {
  onGoToSlide?: (index: number) => void;
}

const AGENT_ORDER: AgentId[] = ['orchestrator', 'designer', 'qa', 'secretary'];

function RuleSeverityBadge({ severity }: { severity: 'must' | 'must_not' }) {
  const isMust = severity === 'must';
  return (
    <span
      className={`deck-mono inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide shrink-0 ${
        isMust
          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
          : 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30'
      }`}
    >
      {isMust ? 'MUST' : 'MUST NOT'}
    </span>
  );
}

/* ==================== SLIDE 01: COVER ==================== */
export function Slide01Cover({ onGoToSlide }: SlideProps) {
  const totalRules = AGENT_ORDER.reduce((sum, id) => sum + AGENT_PROFILES[id].rules.length, 0);
  const totalSkills = AGENT_ORDER.reduce((sum, id) => sum + AGENT_PROFILES[id].skills.length, 0);

  return (
    <div className="relative flex flex-col justify-between gap-7 py-2">
      {/* Top Badge Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold"
          style={{
            borderColor: 'var(--deck-border)',
            backgroundColor: 'var(--deck-muted)',
            color: 'var(--deck-ink-soft)',
          }}
        >
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          <span>TECHNICAL ARCHITECTURE DECK • MULTI-AGENT UI STUDIO</span>
        </div>
        <span
          className="deck-mono rounded-md border px-2.5 py-1 text-[11px] font-semibold"
          style={{
            borderColor: 'var(--deck-border)',
            color: 'var(--deck-ink-faint)',
          }}
        >
          Next.js 16 • Gemini API • SSE 2.5D
        </span>
      </div>

      {/* Hero Typography + 4 KPI Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]"
            style={{ color: 'var(--deck-ink)' }}
          >
            Pixel Studio <span className="text-blue-600">2.5D</span>
          </h1>
          <p
            className="text-lg sm:text-xl font-medium leading-relaxed max-w-2xl"
            style={{ color: 'var(--deck-ink-soft)' }}
          >
            Kiến trúc <strong style={{ color: 'var(--deck-ink)' }}>4 AI Agent</strong> phối hợp
            theo quy trình kiểm duyệt chéo — biến mô tả ý tưởng thành bộ đặc tả giao diện{' '}
            <span className="deck-mono font-bold text-blue-600">1 Page = 1 File .md</span> sạch
            code, đồng bộ bảng màu Hex và đầy đủ QA Checklist.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {onGoToSlide && (
              <button
                type="button"
                onClick={() => onGoToSlide(1)}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition cursor-pointer"
              >
                <span>Bắt đầu thuyết trình</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition hover:opacity-85"
              style={{
                borderColor: 'var(--deck-border-strong)',
                backgroundColor: 'var(--deck-elevated)',
                color: 'var(--deck-ink)',
              }}
            >
              <span>Mở Studio 2.5D trực tiếp</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
          {[
            { num: '4', label: 'AI Agents Chuyên biệt', note: '3 LLM + 1 Deterministic', color: '#2563EB' },
            { num: String(totalRules), label: 'Rules Cứng (MUST / NOT)', note: 'Kiểm soát Scope & Format', color: '#DB2777' },
            { num: String(totalSkills), label: 'Skills & Checklists', note: 'Tiêm tự động vào Prompt', color: '#059669' },
            { num: '12', label: 'Max Pages / Pipeline', note: 'Song song 3 trang / lượt', color: '#7C3AED' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border p-4 sm:p-5 transition"
              style={{
                borderColor: 'var(--deck-border)',
                backgroundColor: 'var(--deck-elevated)',
              }}
            >
              <div
                className="deck-mono text-3xl sm:text-4xl font-extrabold tracking-tight"
                style={{ color: kpi.color }}
              >
                {kpi.num}
              </div>
              <div className="mt-1.5 text-sm font-bold" style={{ color: 'var(--deck-ink)' }}>
                {kpi.label}
              </div>
              <div className="mt-0.5 text-xs" style={{ color: 'var(--deck-ink-faint)' }}>
                {kpi.note}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 4-Agent Strip */}
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t"
        style={{ borderColor: 'var(--deck-border)' }}
      >
        {AGENT_ORDER.map((id) => {
          const profile = AGENT_PROFILES[id];
          const vis = AGENT_VISUALS[id];
          return (
            <div
              key={id}
              className="rounded-xl border px-3.5 py-2.5 flex items-center gap-3"
              style={{
                borderColor: 'var(--deck-border)',
                backgroundColor: 'var(--deck-surface)',
              }}
            >
              <span
                className="h-3 w-3 rounded-full shrink-0"
                style={{ backgroundColor: vis.color }}
              />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate" style={{ color: 'var(--deck-ink)' }}>
                  {profile.name}
                </div>
                <div className="text-[11px] truncate" style={{ color: 'var(--deck-ink-faint)' }}>
                  {vis.badgeText}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== SLIDE 02: PROBLEM & SOLUTION ==================== */
export function Slide02ProblemSolution() {
  const problems = [
    {
      title: 'Gộp nhiều màn hình vào 1 file dài',
      desc: 'AI dễ trộn lẫn Login, Dashboard, Checkout vào chung một phản hồi, gây quá tải ngữ cảnh khi giao cho Dev hoặc AI Coding Agent.',
    },
    {
      title: 'Tự ý sinh code HTML / React lẫn lộn',
      desc: 'Thay vì đặc tả hành vi và cấu trúc, AI thường viết code mẫu cứng nhắc, khiến PM/BA/Designer khó review.',
    },
    {
      title: 'Màu sắc & Component thiếu đồng bộ',
      desc: 'Mỗi màn hình dùng một mã màu hoặc mô tả mơ hồ ("xanh dương nhạt") thay vì Design Tokens #RRGGBB thống nhất.',
    },
    {
      title: 'Bỏ sót trạng thái biên UX',
      desc: 'Thường quên Loading lock, viền lỗi validation, Empty State hoặc chống double-submit trên nút hành động.',
    },
    {
      title: 'Không có Gatekeeper đầu vào',
      desc: 'Prompt lạc đề (hỏi toán, tán gẫu) vẫn tiêu tốn tài nguyên LLM mà không được chặn từ đầu.',
    },
  ];

  const solutions = [
    {
      title: 'Phân rã 1 Page = 1 File .md độc lập',
      desc: 'Orchestrator tách từng màn hình thành file 01-<slug>.md kèm route, platform và điều hướng sang trang anh em.',
    },
    {
      title: 'Cấm code bằng Rule [DES-R3] + Regex',
      desc: 'Khóa đầu ra thuần Markdown. Bộ lọc tự động từ chối bất kỳ file nào chứa ```html, <div> hoặc JSX.',
    },
    {
      title: 'Shared Design System & 9 Hex Tokens',
      desc: 'Chốt chung bảng màu trước khi viết qua phiên họp 2.5D và ép có mã #RRGGBB ở mọi file.',
    },
    {
      title: 'Agent QA gắn ma trận 4 trạng thái riêng',
      desc: 'Mỗi file được QA bổ sung mục ## 4 (Loading, Error, Empty, Edge Cases) bám sát đúng Input/Button của trang đó.',
    },
    {
      title: 'Gatekeeper [ORCH-R1] + Vòng sửa có mục tiêu',
      desc: 'Chặn prompt ngoài phạm vi UI ngay tại Stage 1. Nếu nghiệm thu chưa đạt, vòng 2 chỉ sửa đúng failedFileIds.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <span className="deck-mono text-xs font-bold uppercase tracking-wider text-blue-600">
          02 • BÀI TOÁN & GIẢI PHÁP KIẾN TRÚC
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
          Tại sao cần Multi-Agent thay vì 1 Prompt đơn lẻ?
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Pain Points */}
        <div
          className="rounded-2xl border p-5 space-y-3.5"
          style={{
            borderColor: 'rgba(225, 29, 72, 0.28)',
            backgroundColor: 'rgba(225, 29, 72, 0.04)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-rose-600 dark:text-rose-400">
              ✕ Cách tiếp cận 1 Prompt đơn lẻ
            </span>
            <span className="deck-mono text-[11px] font-semibold text-rose-600/80">UNSTRUCTURED</span>
          </div>
          <div className="space-y-2.5">
            {problems.map((item, i) => (
              <div
                key={item.title}
                className="rounded-xl border p-3"
                style={{
                  borderColor: 'var(--deck-border)',
                  backgroundColor: 'var(--deck-surface)',
                }}
              >
                <div className="text-xs font-bold" style={{ color: 'var(--deck-ink)' }}>
                  0{i + 1}. {item.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Multi-Agent Architecture */}
        <div
          className="rounded-2xl border p-5 space-y-3.5"
          style={{
            borderColor: 'rgba(5, 150, 105, 0.32)',
            backgroundColor: 'rgba(5, 150, 105, 0.04)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
              ✓ Kiến trúc Pixel Studio 2.5D
            </span>
            <span className="deck-mono text-[11px] font-semibold text-emerald-600/80">
              RULE-GOVERNED
            </span>
          </div>
          <div className="space-y-2.5">
            {solutions.map((item, i) => (
              <div
                key={item.title}
                className="rounded-xl border p-3"
                style={{
                  borderColor: 'var(--deck-border)',
                  backgroundColor: 'var(--deck-surface)',
                }}
              >
                <div className="text-xs font-bold" style={{ color: 'var(--deck-ink)' }}>
                  0{i + 1}. {item.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== SLIDE 03: PIPELINE FLOW ==================== */
export function Slide03PipelineFlow() {
  const [selectedStageIdx, setSelectedStageIdx] = useState(0);
  const stage = PIPELINE_STAGES[selectedStageIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="deck-mono text-xs font-bold uppercase tracking-wider text-blue-600">
            03 • LUỒNG HOẠT ĐỘNG END-TO-END
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
            Pipeline 5 Giai đoạn qua Server-Sent Events (SSE)
          </h2>
        </div>
        <span className="text-xs font-medium" style={{ color: 'var(--deck-ink-faint)' }}>
          Nhấp từng giai đoạn để xem chi tiết Input / Output & hàm thực thi
        </span>
      </div>

      {/* Horizontal Stage Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {PIPELINE_STAGES.map((item, idx) => {
          const active = idx === selectedStageIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedStageIdx(idx)}
              className="text-left rounded-2xl border p-3.5 transition cursor-pointer relative"
              style={{
                borderColor: active ? item.actorColor : 'var(--deck-border)',
                backgroundColor: active ? 'var(--deck-surface)' : 'var(--deck-elevated)',
                boxShadow: active ? `0 0 0 2px ${item.actorColor}28` : 'none',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="deck-mono rounded-md px-2 py-0.5 text-[11px] font-bold text-white"
                  style={{ backgroundColor: item.actorColor }}
                >
                  STAGE {item.step}
                </span>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <span className="hidden lg:inline text-xs font-bold" style={{ color: 'var(--deck-ink-faint)' }}>
                    →
                  </span>
                )}
              </div>
              <div className="mt-2.5 text-sm font-bold leading-snug" style={{ color: 'var(--deck-ink)' }}>
                {item.shortName}
              </div>
              <div className="mt-1 text-[11px] truncate" style={{ color: 'var(--deck-ink-faint)' }}>
                {item.actor}
              </div>
            </button>
          );
        })}
      </div>

      {/* Stage Detail Inspector */}
      <div
        className="rounded-2xl border p-5 sm:p-6 space-y-5"
        style={{
          borderColor: 'var(--deck-border)',
          backgroundColor: 'var(--deck-elevated)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--deck-border)' }}>
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="deck-mono rounded-md px-2.5 py-0.5 text-xs font-bold text-white"
                style={{ backgroundColor: stage.actorColor }}
              >
                STAGE {stage.step}
              </span>
              <span className="text-xs font-bold" style={{ color: stage.actorColor }}>
                {stage.actor}
              </span>
            </div>
            <h3 className="text-xl font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              {stage.name}
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
              {stage.summary}
            </p>
          </div>
          <div
            className="deck-mono rounded-xl border px-3 py-2 text-xs font-semibold"
            style={{
              borderColor: 'var(--deck-border)',
              backgroundColor: 'var(--deck-surface)',
              color: 'var(--deck-ink)',
            }}
          >
            {stage.fnName}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className="rounded-xl border p-4 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
          >
            <div className="deck-mono text-[11px] font-bold uppercase text-blue-600">
              Đầu vào (Inputs)
            </div>
            <ul className="space-y-1.5 text-xs" style={{ color: 'var(--deck-ink-soft)' }}>
              {stage.inputs.map((inp) => (
                <li key={inp} className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">›</span>
                  <span className="deck-mono">{inp}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="rounded-xl border p-4 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
          >
            <div className="deck-mono text-[11px] font-bold uppercase text-emerald-600">
              Đầu ra (Outputs)
            </div>
            <ul className="space-y-1.5 text-xs" style={{ color: 'var(--deck-ink-soft)' }}>
              {stage.outputs.map((out) => (
                <li key={out} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span className="deck-mono">{out}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="rounded-xl border p-4 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
          >
            <div className="deck-mono text-[11px] font-bold uppercase text-violet-600">
              SSE Events & Timing
            </div>
            <div className="flex flex-wrap gap-1.5">
              {stage.sseEvents.map((ev) => (
                <span
                  key={ev}
                  className="deck-mono rounded-md px-2 py-0.5 text-[10px] font-semibold border"
                  style={{
                    borderColor: 'var(--deck-border)',
                    backgroundColor: 'var(--deck-muted)',
                    color: 'var(--deck-ink)',
                  }}
                >
                  {ev}
                </span>
              ))}
            </div>
            <p className="pt-1 text-xs leading-relaxed" style={{ color: 'var(--deck-ink-faint)' }}>
              {stage.timingNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== SLIDE 04: SYSTEM CONFIG ==================== */
export function Slide04SystemConfig() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <span className="deck-mono text-xs font-bold uppercase tracking-wider text-blue-600">
          04 • CẤU HÌNH HỆ THỐNG & KIẾN TRÚC PROMPT
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
          Tham số vận hành, Dual-Mode & Prompt 6 tầng
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Column 1: Gemini & Engine Params */}
        <div className="lg:col-span-4 space-y-4">
          <div
            className="rounded-2xl border p-4 space-y-3"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
                Gemini API Client
              </h3>
              <span className="deck-mono text-[10px] font-semibold" style={{ color: 'var(--deck-ink-faint)' }}>
                src/lib/gemini.ts
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div
                className="rounded-xl border p-2.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="deck-mono font-bold text-blue-600">GEMINI_MODEL</div>
                <div style={{ color: 'var(--deck-ink-soft)' }}>
                  Mặc định: <code className="deck-mono font-bold">gemini-3.5-flash-lite</code>
                </div>
              </div>
              <div
                className="rounded-xl border p-2.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="deck-mono font-bold text-violet-600">callGeminiJson()</div>
                <div style={{ color: 'var(--deck-ink-soft)' }}>
                  <code className="deck-mono">temperature: 0.2</code>,{' '}
                  <code className="deck-mono">application/json</code> + tự bóc fence &amp; fallback an toàn
                </div>
              </div>
              <div
                className="rounded-xl border p-2.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="deck-mono font-bold text-pink-600">callGeminiText()</div>
                <div style={{ color: 'var(--deck-ink-soft)' }}>
                  <code className="deck-mono">temperature: 0.35</code> cho đặc tả Markdown &amp; QA
                </div>
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl border p-4 space-y-2.5"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              Giới hạn &amp; Song song (Engine)
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { k: 'MAX_RETRIES', v: '2 vòng' },
                { k: 'MAX_PAGES', v: '12 trang' },
                { k: 'Concurrency', v: '3 (Live) / 1' },
                { k: 'Debate Delay', v: '1750ms / lượt' },
              ].map((item) => (
                <div
                  key={item.k}
                  className="rounded-lg border px-2.5 py-2"
                  style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
                >
                  <div className="deck-mono text-[10px]" style={{ color: 'var(--deck-ink-faint)' }}>
                    {item.k}
                  </div>
                  <div className="font-bold mt-0.5" style={{ color: 'var(--deck-ink)' }}>
                    {item.v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Column 2: 6-Layer Prompt Composition */}
        <div
          className="lg:col-span-4 rounded-2xl border p-4 space-y-3"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              composeAgentSystemPrompt()
            </h3>
            <span className="deck-mono text-[10px] font-semibold text-emerald-600">6 LAYERS</span>
          </div>
          <p className="text-xs" style={{ color: 'var(--deck-ink-faint)' }}>
            Mọi lượt gọi LLM đều lắp ghép động từ <code className="deck-mono">AGENT_PROFILES</code>:
          </p>
          <div className="space-y-2">
            {PROMPT_COMPOSITION_LAYERS.map((layer) => (
              <div
                key={layer.order}
                className="rounded-xl border px-3 py-2 flex items-start gap-2.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <span
                  className="deck-mono rounded px-1.5 py-0.5 text-[10px] font-bold text-white shrink-0 mt-0.5"
                  style={{ backgroundColor: layer.color }}
                >
                  {layer.order}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold" style={{ color: 'var(--deck-ink)' }}>
                    {layer.label}
                  </div>
                  <div className="text-[11px] leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                    {layer.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 3: LIVE_AI vs MOCK_TEST */}
        <div
          className="lg:col-span-4 rounded-2xl border p-4 space-y-3"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              Cơ chế Dual-Mode
            </h3>
            <span className="deck-mono text-[10px] font-semibold text-amber-600">ZERO-KEY READY</span>
          </div>
          <div className="space-y-2.5">
            {DUAL_MODE_COMPARISON.map((row) => (
              <div
                key={row.criterion}
                className="rounded-xl border p-2.5 space-y-1.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="text-[11px] font-extrabold uppercase tracking-wide" style={{ color: 'var(--deck-ink)' }}>
                  {row.criterion}
                </div>
                <div className="grid grid-cols-1 gap-1 text-[11px]">
                  <div className="rounded bg-emerald-500/10 px-2 py-1 text-emerald-700 dark:text-emerald-300">
                    <span className="deck-mono font-bold">LIVE_AI:</span> {row.live}
                  </div>
                  <div className="rounded bg-amber-500/10 px-2 py-1 text-amber-800 dark:text-amber-300">
                    <span className="deck-mono font-bold">MOCK_TEST:</span> {row.mock}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== SLIDE 05: AGENT OVERVIEW ==================== */
export function Slide05AgentOverview({ onGoToSlide }: SlideProps) {
  const slideTargets: Record<AgentId, number> = {
    orchestrator: 5,
    designer: 6,
    qa: 7,
    secretary: 7,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="deck-mono text-xs font-bold uppercase tracking-wider text-blue-600">
            05 • ĐỘI NGŨ 4 AI AGENT
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
            Ranh giới trách nhiệm &amp; Cấu hình Profile
          </h2>
        </div>
        <span className="deck-mono text-xs" style={{ color: 'var(--deck-ink-faint)' }}>
          Nguồn dữ liệu: src/lib/agents/profiles/*
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {AGENT_ORDER.map((id) => {
          const profile = AGENT_PROFILES[id];
          const vis = AGENT_VISUALS[id];
          return (
            <div
              key={id}
              className="rounded-2xl border p-4 flex flex-col justify-between gap-3"
              style={{
                borderColor: 'var(--deck-border)',
                backgroundColor: 'var(--deck-elevated)',
              }}
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="deck-mono inline-block rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: vis.color }}
                    >
                      {vis.badgeText}
                    </span>
                    <h3 className="mt-2 text-base font-extrabold" style={{ color: 'var(--deck-ink)' }}>
                      {profile.name}
                    </h3>
                    <p className="text-xs font-medium" style={{ color: 'var(--deck-ink-faint)' }}>
                      {profile.role}
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    className="deck-mono rounded-md border px-2 py-0.5 font-bold"
                    style={{
                      borderColor: 'var(--deck-border)',
                      backgroundColor: 'var(--deck-surface)',
                      color: 'var(--deck-ink)',
                    }}
                  >
                    {profile.rules.length} Rules
                  </span>
                  <span
                    className="deck-mono rounded-md border px-2 py-0.5 font-bold"
                    style={{
                      borderColor: 'var(--deck-border)',
                      backgroundColor: 'var(--deck-surface)',
                      color: 'var(--deck-ink)',
                    }}
                  >
                    {profile.skills.length} Skills
                  </span>
                </div>

                {/* Do / Don't */}
                <div className="space-y-2 text-xs">
                  <div
                    className="rounded-xl border p-2.5"
                    style={{
                      borderColor: 'rgba(5, 150, 105, 0.28)',
                      backgroundColor: 'rgba(5, 150, 105, 0.05)',
                    }}
                  >
                    <div className="font-bold text-emerald-600 dark:text-emerald-400">✓ Phạm vi làm</div>
                    <p className="mt-0.5 leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                      {vis.doSummary}
                    </p>
                  </div>
                  <div
                    className="rounded-xl border p-2.5"
                    style={{
                      borderColor: 'rgba(225, 29, 72, 0.25)',
                      backgroundColor: 'rgba(225, 29, 72, 0.04)',
                    }}
                  >
                    <div className="font-bold text-rose-600 dark:text-rose-400">✕ Ranh giới cấm</div>
                    <p className="mt-0.5 leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                      {vis.dontSummary}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--deck-border)' }}>
                <span className="deck-mono text-[10px]" style={{ color: 'var(--deck-ink-faint)' }}>
                  {vis.temperature}
                </span>
                {onGoToSlide && (
                  <button
                    type="button"
                    onClick={() => onGoToSlide(slideTargets[id])}
                    className="text-xs font-bold hover:underline cursor-pointer"
                    style={{ color: vis.color }}
                  >
                    Xem chi tiết →
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== SLIDE 06: ORCHESTRATOR DEEP DIVE ==================== */
export function Slide06Orchestrator() {
  const profile = AGENT_PROFILES.orchestrator;
  const vis = AGENT_VISUALS.orchestrator;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="deck-mono rounded-md px-2.5 py-0.5 text-xs font-bold text-white"
              style={{ backgroundColor: vis.color }}
            >
              06 • AGENT #1
            </span>
            <span className="deck-mono text-xs" style={{ color: 'var(--deck-ink-faint)' }}>
              {vis.sourceFile} • {vis.engineType} ({vis.temperature})
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
            {profile.name} — {profile.role}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Mission + Scope + Contract */}
        <div className="lg:col-span-4 space-y-3">
          <div
            className="rounded-2xl border p-4 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <div className="text-xs font-extrabold uppercase tracking-wide text-blue-600">
              Sứ mệnh (Mission)
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
              {profile.mission}
            </p>
          </div>

          <div
            className="rounded-2xl border p-4 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <div className="text-xs font-extrabold uppercase tracking-wide text-rose-600">
              Giới hạn phạm vi (Scope Boundary)
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
              {profile.scopeBoundary}
            </p>
          </div>

          <div
            className="rounded-2xl border p-4 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <div className="text-xs font-extrabold uppercase tracking-wide text-emerald-600">
              Hợp đồng đầu ra (Output Contract)
            </div>
            <p className="deck-mono text-[11px] leading-relaxed" style={{ color: 'var(--deck-ink)' }}>
              {profile.outputContract}
            </p>
          </div>
        </div>

        {/* Middle: 4 Rules */}
        <div
          className="lg:col-span-5 rounded-2xl border p-4 space-y-2.5"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              Quy tắc bắt buộc ({profile.rules.length} Rules)
            </h3>
            <span className="deck-mono text-[10px]" style={{ color: 'var(--deck-ink-faint)' }}>
              ORCH-R1..R4
            </span>
          </div>
          <div className="space-y-2">
            {profile.rules.map((rule) => (
              <div
                key={rule.id}
                className="rounded-xl border p-3"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--deck-ink)' }}>
                    <span className="deck-mono text-blue-600 mr-1.5">[{rule.id}]</span>
                    {rule.title}
                  </span>
                  <RuleSeverityBadge severity={rule.severity} />
                </div>
                <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
                  {rule.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: 3 Skills */}
        <div
          className="lg:col-span-3 rounded-2xl border p-4 space-y-2.5"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
            Kỹ năng ({profile.skills.length} Skills)
          </h3>
          <div className="space-y-2.5">
            {profile.skills.map((skill) => (
              <div
                key={skill.id}
                className="rounded-xl border p-3 space-y-1.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="text-xs font-bold text-blue-600">✦ {skill.name}</div>
                <p className="text-[11px] leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                  {skill.description}
                </p>
                <ul className="space-y-1 pt-1 border-t" style={{ borderColor: 'var(--deck-border)' }}>
                  {skill.checklist.map((item) => (
                    <li key={item} className="text-[10.5px] leading-snug flex items-start gap-1.5" style={{ color: 'var(--deck-ink-faint)' }}>
                      <span>•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

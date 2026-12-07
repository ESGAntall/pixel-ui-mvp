'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AGENT_PROFILES } from '@/lib/agents/profiles';
import {
  AGENT_VISUALS,
  AUTO_VALIDATION_RULES,
  DEBATE_SAMPLE_TURNS,
  DEFAULT_COLOR_TOKENS,
  IO_SCENARIOS,
  OUTPUT_USE_CASES,
  SSE_EVENTS,
} from '../deckData';
import type { SlideProps } from './SlidesPart1';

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

/* ==================== SLIDE 07: DESIGNER DEEP DIVE ==================== */
export function Slide07Designer() {
  const profile = AGENT_PROFILES.designer;
  const vis = AGENT_VISUALS.designer;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="deck-mono rounded-md px-2.5 py-0.5 text-xs font-bold text-white"
              style={{ backgroundColor: vis.color }}
            >
              07 • AGENT #2
            </span>
            <span className="deck-mono text-xs" style={{ color: 'var(--deck-ink-faint)' }}>
              {vis.sourceFile} • {vis.engineType} ({vis.temperature}) • {vis.concurrency}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
            {profile.name} — {profile.role}
          </h2>
        </div>
      </div>

      {/* 9-Swatch Color Token Palette Bar */}
      <div
        className="rounded-2xl border p-3.5 space-y-2"
        style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-pink-600">
            Shared Design System — 9 Color Tokens Hex mặc định
          </span>
          <span className="deck-mono text-[11px]" style={{ color: 'var(--deck-ink-faint)' }}>
            Mọi file .md bắt buộc dùng mã #RRGGBB [DES-R4]
          </span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
          {DEFAULT_COLOR_TOKENS.map((tok) => (
            <div
              key={tok.name}
              className="rounded-xl border p-2 flex flex-col gap-1.5"
              style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
            >
              <div
                className="h-5 w-full rounded-md border"
                style={{ backgroundColor: tok.hex, borderColor: 'rgba(15, 23, 42, 0.14)' }}
              />
              <div className="deck-mono text-[10px] font-bold" style={{ color: 'var(--deck-ink)' }}>
                {tok.hex}
              </div>
              <div className="text-[10px] font-semibold truncate" style={{ color: 'var(--deck-ink-faint)' }}>
                {tok.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Rules */}
        <div
          className="lg:col-span-7 rounded-2xl border p-4 space-y-2"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              Quy tắc cô lập &amp; định dạng ({profile.rules.length} Rules)
            </h3>
            <span className="deck-mono text-[10px]" style={{ color: 'var(--deck-ink-faint)' }}>
              DES-R1..R4
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {profile.rules.map((rule) => (
              <div
                key={rule.id}
                className="rounded-xl border p-3"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="deck-mono text-xs font-bold text-pink-600">[{rule.id}]</span>
                  <RuleSeverityBadge severity={rule.severity} />
                </div>
                <div className="mt-1 text-xs font-bold" style={{ color: 'var(--deck-ink)' }}>
                  {rule.title}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
                  {rule.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Skills + Output Contract */}
        <div className="lg:col-span-5 space-y-3">
          <div
            className="rounded-2xl border p-4 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              Kỹ năng chuyên môn ({profile.skills.length} Skills)
            </h3>
            <div className="space-y-2">
              {profile.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="rounded-xl border p-2.5"
                  style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
                >
                  <div className="text-xs font-bold text-pink-600">✦ {skill.name}</div>
                  <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                    {skill.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl border p-3.5"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <div className="text-[11px] font-extrabold uppercase text-pink-600">
              Output Contract &amp; Scope Boundary
            </div>
            <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
              {profile.outputContract}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== SLIDE 08: QA & SECRETARY ==================== */
export function Slide08QaSecretary() {
  const qa = AGENT_PROFILES.qa;
  const qaVis = AGENT_VISUALS.qa;
  const sec = AGENT_PROFILES.secretary;
  const secVis = AGENT_VISUALS.secretary;

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <span className="deck-mono text-xs font-bold uppercase tracking-wider text-blue-600">
          08 • AGENT #3 &amp; AGENT #4
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
          Agent QA &amp; Agent Thư ký — Kiểm thử UX &amp; Giám sát không tốn Token
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* LEFT: QA */}
        <div
          className="rounded-2xl border p-5 space-y-3.5"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="flex items-start justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--deck-border)' }}>
            <div>
              <span
                className="deck-mono rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                style={{ backgroundColor: qaVis.color }}
              >
                AGENT #3 • {qaVis.badgeText}
              </span>
              <h3 className="mt-1.5 text-lg font-extrabold" style={{ color: 'var(--deck-ink)' }}>
                {qa.name}
              </h3>
              <p className="text-xs" style={{ color: 'var(--deck-ink-faint)' }}>
                {qa.role} • {qaVis.concurrency}
              </p>
            </div>
            <span className="deck-mono text-[10px]" style={{ color: 'var(--deck-ink-faint)' }}>
              {qaVis.temperature}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {[
              { name: '1. Loading State', desc: 'Khóa Input/Button, hiện Spinner/Skeleton' },
              { name: '2. Error & Validation', desc: 'Viền #EF4444, thông báo dưới input, retry mạng' },
              { name: '3. Empty State', desc: 'Disable nút (opacity 50%) khi thiếu dữ liệu' },
              { name: '4. Edge & Responsive', desc: 'Chặn double-submit, Tab order, touch >= 44px' },
            ].map((st) => (
              <div
                key={st.name}
                className="rounded-xl border p-2.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="font-bold text-emerald-600">{st.name}</div>
                <div className="mt-0.5 leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                  {st.desc}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {qa.rules.map((rule) => (
              <div
                key={rule.id}
                className="rounded-xl border p-2.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--deck-ink)' }}>
                    <span className="deck-mono text-emerald-600 mr-1">[{rule.id}]</span>
                    {rule.title}
                  </span>
                  <RuleSeverityBadge severity={rule.severity} />
                </div>
                <p className="mt-1 text-[11px] leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                  {rule.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: SECRETARY */}
        <div
          className="rounded-2xl border p-5 space-y-3.5"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="flex items-start justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--deck-border)' }}>
            <div>
              <span
                className="deck-mono rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                style={{ backgroundColor: secVis.color }}
              >
                AGENT #4 • {secVis.badgeText}
              </span>
              <h3 className="mt-1.5 text-lg font-extrabold" style={{ color: 'var(--deck-ink)' }}>
                {sec.name}
              </h3>
              <p className="text-xs" style={{ color: 'var(--deck-ink-faint)' }}>
                {sec.role}
              </p>
            </div>
            <span className="deck-mono rounded bg-violet-500/15 px-2 py-0.5 text-[10px] font-bold text-violet-600 dark:text-violet-300">
              0 LLM CALLS
            </span>
          </div>

          <div
            className="rounded-xl border p-3 text-xs space-y-1.5"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
          >
            <div className="font-bold text-violet-600">Kiến trúc TypeScript Class thuần túy</div>
            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
              Hoạt động bằng <code className="deck-mono font-semibold">SecretaryAgent</code> trong{' '}
              <code className="deck-mono">secretary.ts</code>: tự động bấm giờ từ <code className="deck-mono">+0.0s</code>,
              phát đồng thời 3 kênh (<code className="deck-mono">agent_update</code>,{' '}
              <code className="deck-mono">secretary_note</code>, <code className="deck-mono">log</code>)
              và tổng hợp bảng <strong>Deliverable Manifest</strong> cuối phiên.
            </p>
          </div>

          <div className="space-y-2">
            {sec.rules.map((rule) => (
              <div
                key={rule.id}
                className="rounded-xl border p-2.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--deck-ink)' }}>
                    <span className="deck-mono text-violet-600 mr-1">[{rule.id}]</span>
                    {rule.title}
                  </span>
                  <RuleSeverityBadge severity={rule.severity} />
                </div>
                <p className="mt-1 text-[11px] leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                  {rule.description}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {sec.skills.map((skill) => (
              <div
                key={skill.id}
                className="rounded-xl border p-2.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="text-xs font-bold text-violet-600">✦ {skill.name}</div>
                <p className="mt-0.5 text-[11px] leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                  {skill.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== SLIDE 09: DEBATE & VALIDATION ==================== */
export function Slide09DebateValidation() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <span className="deck-mono text-xs font-bold uppercase tracking-wider text-blue-600">
          09 • KIỂM SOÁT CHẤT LƯỢNG 2 LỚP
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
          Họp Tranh luận 2.5D &amp; Bộ lọc Rule Tự động trước Nghiệm thu
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: 4-Turn Conference Room Debate */}
        <div
          className="lg:col-span-6 rounded-2xl border p-4 sm:p-5 space-y-3"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              Lớp 1: Phòng họp Tranh luận 2.5D (4 lượt)
            </h3>
            <span className="deck-mono text-[10px]" style={{ color: 'var(--deck-ink-faint)' }}>
              meeting.ts
            </span>
          </div>

          <div className="space-y-2">
            {DEBATE_SAMPLE_TURNS.map((t) => (
              <div
                key={t.turn}
                className="rounded-xl border p-3"
                style={{
                  borderColor: 'var(--deck-border)',
                  backgroundColor: 'var(--deck-surface)',
                  borderLeftWidth: '4px',
                  borderLeftColor: t.color,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold" style={{ color: 'var(--deck-ink)' }}>
                    Lượt {t.turn}: {t.speaker} → {t.target}
                  </span>
                  <span
                    className="deck-mono rounded px-2 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: t.color }}
                  >
                    {t.tag}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-snug" style={{ color: 'var(--deck-ink-soft)' }}>
                  “{t.message}”
                </p>
              </div>
            ))}
          </div>

          <div
            className="rounded-xl border px-3 py-2.5 text-xs"
            style={{
              borderColor: 'rgba(5, 150, 105, 0.35)',
              backgroundColor: 'rgba(5, 150, 105, 0.08)',
              color: 'var(--deck-ink)',
            }}
          >
            <strong>Đầu ra cuộc họp:</strong> Biến <code className="deck-mono font-bold">consensusBrief</code> làm kim chỉ nam bắt buộc cho Designer &amp; QA.
          </div>
        </div>

        {/* Right: 5 Automated Validation Rules + Targeted Revision */}
        <div
          className="lg:col-span-6 rounded-2xl border p-4 sm:p-5 space-y-3"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              Lớp 2: Bộ lọc Tự động validateSpecFileAgainstRules()
            </h3>
            <span className="deck-mono text-[10px]" style={{ color: 'var(--deck-ink-faint)' }}>
              specValidation.ts
            </span>
          </div>

          <div className="space-y-2">
            {AUTO_VALIDATION_RULES.map((item) => (
              <div
                key={item.ruleId}
                className="rounded-xl border p-2.5"
                style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--deck-ink)' }}>
                    <span className="deck-mono text-rose-600 mr-1.5">[{item.ruleId}]</span>
                    {item.title}
                  </span>
                </div>
                <div className="deck-mono mt-1 text-[10.5px] text-blue-600 dark:text-blue-400">
                  {item.check}
                </div>
                <div className="mt-0.5 text-[11px]" style={{ color: 'var(--deck-ink-faint)' }}>
                  {item.failureEffect}
                </div>
              </div>
            ))}
          </div>

          <div
            className="rounded-xl border p-3 text-xs"
            style={{
              borderColor: 'rgba(37, 99, 235, 0.32)',
              backgroundColor: 'rgba(37, 99, 235, 0.07)',
              color: 'var(--deck-ink)',
            }}
          >
            <strong>Targeted Revision Loop:</strong> Nếu <code className="deck-mono">approved = false</code> ở Vòng 1, Vòng 2 chỉ chạy lại Designer &amp; QA cho đúng mảng{' '}
            <code className="deck-mono font-bold text-blue-600">failedFileIds</code> — không làm lại các file đã đạt!
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== SLIDE 10: INPUT & OUTPUT ==================== */
export function Slide10InputOutput() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = IO_SCENARIOS[scenarioIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="deck-mono text-xs font-bold uppercase tracking-wider text-blue-600">
            10 • ĐẶC TẢ INPUT, SSE &amp; OUTPUT
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
            Từ Prompt đầu vào → Luồng SSE → Bộ file .md / .zip
          </h2>
        </div>

        {/* Scenario Switcher */}
        <div className="flex flex-wrap gap-2">
          {IO_SCENARIOS.map((sc, idx) => {
            const active = idx === scenarioIdx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioIdx(idx)}
                className="rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer"
                style={{
                  borderColor: active ? '#2563EB' : 'var(--deck-border)',
                  backgroundColor: active ? '#2563EB' : 'var(--deck-elevated)',
                  color: active ? '#FFFFFF' : 'var(--deck-ink)',
                }}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Top SSE Event Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {SSE_EVENTS.map((ev) => (
          <div
            key={ev.type}
            className="rounded-xl border p-2.5"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <div className="deck-mono text-[11px] font-bold text-blue-600">{ev.type}</div>
            <div className="mt-0.5 text-[10px] leading-snug" style={{ color: 'var(--deck-ink-faint)' }}>
              {ev.desc}
            </div>
          </div>
        ))}
      </div>

      {/* Scenario IO Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Input & TaskBreakdown */}
        <div className="lg:col-span-5 space-y-3">
          <div
            className="rounded-2xl border p-4 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <div className="flex items-center justify-between">
              <span className="deck-mono text-[11px] font-bold uppercase text-blue-600">
                1. INPUT: POST /api/run-pipeline
              </span>
              <span
                className={`deck-mono rounded px-2 py-0.5 text-[10px] font-bold ${
                  scenario.valid
                    ? 'bg-emerald-500/15 text-emerald-600'
                    : 'bg-rose-500/15 text-rose-600'
                }`}
              >
                {scenario.badge}
              </span>
            </div>
            <p
              className="rounded-xl border p-3 text-xs italic leading-relaxed"
              style={{
                borderColor: 'var(--deck-border)',
                backgroundColor: 'var(--deck-surface)',
                color: 'var(--deck-ink)',
              }}
            >
              “{scenario.prompt}”
            </p>
          </div>

          <div
            className="rounded-2xl border p-4 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <div className="deck-mono text-[11px] font-bold uppercase text-violet-600">
              2. TaskBreakdown JSON (Orchestrator)
            </div>
            <pre
              className="deck-mono rounded-xl p-3 text-[10.5px] leading-relaxed overflow-x-auto"
              style={{ backgroundColor: 'var(--deck-code-bg)', color: 'var(--deck-code-ink)' }}
            >
              {scenario.taskBreakdownPreview}
            </pre>
          </div>
        </div>

        {/* Output Files & Markdown Preview */}
        <div
          className="lg:col-span-7 rounded-2xl border p-4 space-y-3"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="deck-mono text-[11px] font-bold uppercase text-emerald-600">
              3. OUTPUT: {scenario.exportFormat}
            </span>
            <span className="deck-mono text-[10px]" style={{ color: 'var(--deck-ink-faint)' }}>
              Đóng gói Client ZIP: CRC32 + STORE UTF-8 (src/lib/zip.ts)
            </span>
          </div>

          {scenario.files.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {scenario.files.map((f) => (
                <div
                  key={f.filename}
                  className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2"
                  style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
                >
                  <div className="min-w-0">
                    <div className="deck-mono text-xs font-bold text-emerald-600 truncate">
                      📄 {f.filename}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--deck-ink-soft)' }}>
                      {f.title}
                    </div>
                  </div>
                  <span className="deck-mono text-[10px] text-blue-600 shrink-0">{f.route}</span>
                </div>
              ))}
            </div>
          )}

          <pre
            className="deck-mono rounded-xl p-3.5 text-[10.5px] leading-relaxed overflow-x-auto whitespace-pre-wrap"
            style={{ backgroundColor: 'var(--deck-code-bg)', color: 'var(--deck-code-ink)' }}
          >
            {scenario.markdownPreview}
          </pre>
        </div>
      </div>
    </div>
  );
}

/* ==================== SLIDE 11: OUTPUT USAGE PLAYBOOKS ==================== */
export function Slide11OutputUsage() {
  const [selectedId, setSelectedId] = useState(OUTPUT_USE_CASES[0].id);
  const [copied, setCopied] = useState(false);

  const active = OUTPUT_USE_CASES.find((u) => u.id === selectedId) ?? OUTPUT_USE_CASES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.copyablePrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="deck-mono text-xs font-bold uppercase tracking-wider text-blue-600">
            11 • GỢI Ý CÁC CÁCH SỬ DỤNG OUTPUT
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
            6 Cách khai thác bộ file .md ngay trong quy trình làm việc
          </h2>
        </div>
        <span className="text-xs" style={{ color: 'var(--deck-ink-faint)' }}>
          Chọn từng thẻ để xem quy trình &amp; copy prompt ứng dụng thực tế
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: 6 Playbook Cards */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {OUTPUT_USE_CASES.map((uc) => {
            const isSelected = uc.id === active.id;
            return (
              <button
                key={uc.id}
                type="button"
                onClick={() => {
                  setSelectedId(uc.id);
                  setCopied(false);
                }}
                className="text-left rounded-xl border p-3 transition cursor-pointer flex items-start gap-3"
                style={{
                  borderColor: isSelected ? uc.accent : 'var(--deck-border)',
                  backgroundColor: isSelected ? 'var(--deck-surface)' : 'var(--deck-elevated)',
                  boxShadow: isSelected ? `0 0 0 2px ${uc.accent}24` : 'none',
                }}
              >
                <span
                  className="deck-mono rounded-lg px-2 py-1 text-xs font-bold text-white shrink-0"
                  style={{ backgroundColor: uc.accent }}
                >
                  {uc.index}
                </span>
                <div className="min-w-0">
                  <div className="deck-mono text-[10px] font-bold" style={{ color: uc.accent }}>
                    {uc.tag} • {uc.audience}
                  </div>
                  <div className="text-xs font-bold leading-snug mt-0.5" style={{ color: 'var(--deck-ink)' }}>
                    {uc.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Playbook Detail + Copyable Prompt */}
        <div
          className="lg:col-span-7 rounded-2xl border p-5 flex flex-col justify-between gap-4"
          style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
        >
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="deck-mono rounded-md px-2.5 py-0.5 text-[11px] font-bold text-white"
                style={{ backgroundColor: active.accent }}
              >
                {active.index} • {active.tag}
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--deck-ink-faint)' }}>
                Đối tượng: {active.audience}
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              {active.title}
            </h3>

            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
              {active.benefit}
            </p>

            <div
              className="rounded-xl border p-3.5 space-y-2"
              style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-surface)' }}
            >
              <div className="text-xs font-extrabold" style={{ color: 'var(--deck-ink)' }}>
                Các bước thực hiện:
              </div>
              <ol className="space-y-1.5 text-xs" style={{ color: 'var(--deck-ink-soft)' }}>
                {active.steps.map((step, i) => (
                  <li key={step} className="flex items-start gap-2">
                    <span className="deck-mono font-bold" style={{ color: active.accent }}>
                      {i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Copyable Prompt */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="deck-mono text-[11px] font-bold" style={{ color: 'var(--deck-ink)' }}>
                {active.copyLabel}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-lg px-3 py-1 text-xs font-bold text-white transition cursor-pointer"
                style={{ backgroundColor: copied ? '#059669' : active.accent }}
              >
                {copied ? '✓ Đã Copy' : 'Copy Prompt'}
              </button>
            </div>
            <pre
              className="deck-mono rounded-xl p-3.5 text-[11px] leading-relaxed whitespace-pre-wrap overflow-x-auto"
              style={{ backgroundColor: 'var(--deck-code-bg)', color: 'var(--deck-code-ink)' }}
            >
              {active.copyablePrompt}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== SLIDE 12: CLOSING & DEMO ==================== */
export function Slide12Closing({
  onGoToSlide,
  onPrint,
}: SlideProps & { onPrint?: () => void }) {
  const pillars = [
    {
      num: '01',
      title: 'Chuẩn hóa trước khi Code',
      desc: 'Tách 1 Page = 1 File .md, khóa mã Hex #RRGGBB và cấm lẫn code HTML/React giúp giảm tối đa sai lệch giữa PM, Design và Dev.',
      color: '#2563EB',
    },
    {
      num: '02',
      title: 'Kiểm duyệt Chéo 2 Lớp',
      desc: 'Họp tranh luận 2.5D + bộ lọc Regex/Schema tự động + Targeted Revision Loop đảm bảo 100% file đầu ra đạt chuẩn bàn giao.',
      color: '#DB2777',
    },
    {
      num: '03',
      title: 'Sẵn sàng cho AI & Con người',
      desc: 'Từ một bộ ui-specs.zip có thể nạp ngay cho Cursor/Antigravity, kickoff Figma, viết Playwright E2E và trích xuất Tailwind tokens.',
      color: '#059669',
    },
  ];

  const roadmap = [
    'Custom Rules & Skills Editor trực tiếp trên UI',
    'Export Design Tokens JSON (Style Dictionary / Figma Variables)',
    'Tích hợp đẩy Spec thẳng thành Git Pull Request',
    'Sinh kèm Wireframe ASCII / Interactive Preview',
  ];

  return (
    <div className="space-y-6 py-2">
      <div className="space-y-2">
        <span className="deck-mono text-xs font-bold uppercase tracking-wider text-blue-600">
          12 • TỔNG KẾT &amp; TRẢI NGHIỆM TRỰC TIẾP
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight" style={{ color: 'var(--deck-ink)' }}>
          Biến ý tưởng thành Đặc tả UI Chuẩn hóa trong vài giây
        </h2>
        <p className="text-sm sm:text-base max-w-3xl" style={{ color: 'var(--deck-ink-soft)' }}>
          Pixel Studio 2.5D kết hợp trực quan hóa sa bàn Isometric với kỷ luật kỹ thuật của hệ thống Multi-Agent có Rule Engine.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {pillars.map((p) => (
          <div
            key={p.num}
            className="rounded-2xl border p-5 space-y-2"
            style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
          >
            <span
              className="deck-mono inline-block rounded-md px-2.5 py-0.5 text-xs font-bold text-white"
              style={{ backgroundColor: p.color }}
            >
              {p.num}
            </span>
            <h3 className="text-base font-extrabold" style={{ color: 'var(--deck-ink)' }}>
              {p.title}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--deck-ink-soft)' }}>
              {p.desc}
            </p>
          </div>
        ))}
      </div>

      <div
        className="rounded-2xl border p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        style={{ borderColor: 'var(--deck-border)', backgroundColor: 'var(--deck-elevated)' }}
      >
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wide text-violet-600">
            Hướng mở rộng đề xuất (Next Iteration)
          </div>
          <div className="flex flex-wrap gap-2">
            {roadmap.map((item) => (
              <span
                key={item}
                className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                style={{
                  borderColor: 'var(--deck-border)',
                  backgroundColor: 'var(--deck-surface)',
                  color: 'var(--deck-ink-soft)',
                }}
              >
                + {item}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-3 text-sm font-bold text-white transition"
          >
            <span>Mở Pixel Studio 2.5D</span>
            <span aria-hidden="true">↗</span>
          </Link>
          {onPrint && (
            <button
              type="button"
              onClick={onPrint}
              className="rounded-xl border px-4 py-3 text-sm font-semibold transition cursor-pointer hover:opacity-80"
              style={{
                borderColor: 'var(--deck-border-strong)',
                backgroundColor: 'var(--deck-surface)',
                color: 'var(--deck-ink)',
              }}
            >
              In / Xuất PDF
            </button>
          )}
          {onGoToSlide && (
            <button
              type="button"
              onClick={() => onGoToSlide(0)}
              className="rounded-xl border px-4 py-3 text-sm font-semibold transition cursor-pointer hover:opacity-80"
              style={{
                borderColor: 'var(--deck-border-strong)',
                backgroundColor: 'var(--deck-surface)',
                color: 'var(--deck-ink)',
              }}
            >
              ↺ Về Slide 01
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

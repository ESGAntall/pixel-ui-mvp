'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SLIDE_META } from './deckData';
import {
  Slide01Cover,
  Slide02ProblemSolution,
  Slide03PipelineFlow,
  Slide04SystemConfig,
  Slide05AgentOverview,
  Slide06Orchestrator,
} from './slides/SlidesPart1';
import {
  Slide07Designer,
  Slide08QaSecretary,
  Slide09DebateValidation,
  Slide10InputOutput,
  Slide11OutputUsage,
  Slide12Closing,
} from './slides/SlidesPart2';

const TOTAL_SLIDES = SLIDE_META.length;

function parseSlideHash(hash: string): number | null {
  const match = /^#slide-(\d+)$/.exec(hash.trim());
  if (!match) return null;
  const n = Number.parseInt(match[1], 10);
  if (Number.isNaN(n) || n < 1 || n > TOTAL_SLIDES) return null;
  return n - 1;
}

export function SpecPresentation() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showOverview, setShowOverview] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const deckContainerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const goToSlide = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, targetIndex));
      setCurrentSlide((prev) => {
        if (clamped === prev) return prev;
        setDirection(clamped > prev ? 'next' : 'prev');
        return clamped;
      });
      setShowOverview(false);
      if (typeof window !== 'undefined') {
        const nextHash = `#slide-${clamped + 1}`;
        if (window.location.hash !== nextHash) {
          window.history.replaceState(null, '', nextHash);
        }
      }
    },
    []
  );

  const goNext = useCallback(() => {
    goToSlide(currentSlide + 1);
  }, [currentSlide, goToSlide]);

  const goPrev = useCallback(() => {
    goToSlide(currentSlide - 1);
  }, [currentSlide, goToSlide]);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement) {
        const target = deckContainerRef.current ?? document.documentElement;
        await target.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API may be blocked in embedded previews
    }
  }, []);

  // Sync URL hash on mount & hashchange (hydration-safe)
  useEffect(() => {
    const syncHash = () => {
      const parsed = parseSlideHash(window.location.hash);
      if (parsed !== null) {
        setCurrentSlide(parsed);
      }
    };
    const rafId = window.requestAnimationFrame(syncHash);
    window.addEventListener('hashchange', syncHash);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('hashchange', syncHash);
    };
  }, []);

  // Sync fullscreen state
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (e.key === 'Escape') {
        if (showOverview) {
          e.preventDefault();
          setShowOverview(false);
          return;
        }
        if (showNotes) {
          e.preventDefault();
          setShowNotes(false);
          return;
        }
      }

      if (showOverview) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        const isButton = tag === 'button' || tag === 'a';
        if (!isButton) {
          e.preventDefault();
          goNext();
        }
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(TOTAL_SLIDES - 1);
      } else if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        setShowOverview((prev) => !prev);
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setShowNotes((prev) => !prev);
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        void toggleFullscreen();
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number.parseInt(e.key, 10) - 1;
        if (idx >= 0 && idx < TOTAL_SLIDES) {
          e.preventDefault();
          goToSlide(idx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, goToSlide, showNotes, showOverview, toggleFullscreen]);

  const renderSlideByIndex = (idx: number) => {
    switch (idx) {
      case 0:
        return <Slide01Cover onGoToSlide={goToSlide} />;
      case 1:
        return <Slide02ProblemSolution />;
      case 2:
        return <Slide03PipelineFlow />;
      case 3:
        return <Slide04SystemConfig />;
      case 4:
        return <Slide05AgentOverview onGoToSlide={goToSlide} />;
      case 5:
        return <Slide06Orchestrator />;
      case 6:
        return <Slide07Designer />;
      case 7:
        return <Slide08QaSecretary />;
      case 8:
        return <Slide09DebateValidation />;
      case 9:
        return <Slide10InputOutput />;
      case 10:
        return <Slide11OutputUsage />;
      case 11:
        return <Slide12Closing onGoToSlide={goToSlide} onPrint={() => window.print()} />;
      default:
        return <Slide01Cover onGoToSlide={goToSlide} />;
    }
  };

  const activeMeta = SLIDE_META[currentSlide];
  const progressPct = ((currentSlide + 1) / TOTAL_SLIDES) * 100;

  return (
    <div
      ref={deckContainerRef}
      data-deck-theme={theme}
      className="min-h-screen w-full transition-colors duration-200"
      style={{ backgroundColor: 'var(--deck-bg)', color: 'var(--deck-ink)' }}
    >
      {/* INTERACTIVE KEYNOTE SHELL (Hidden on Print) */}
      <div className="flex h-screen w-full flex-col overflow-hidden print:hidden">
        {/* Top Presenter Bar */}
        <header
          className="relative flex h-13 shrink-0 items-center justify-between border-b px-4 md:px-6"
          style={{
            borderColor: 'var(--deck-border)',
            backgroundColor: 'var(--deck-surface)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-extrabold transition hover:opacity-80"
              style={{
                borderColor: 'var(--deck-border)',
                backgroundColor: 'var(--deck-muted)',
                color: 'var(--deck-ink)',
              }}
              title="Quay lại Pixel Studio 2.5D"
            >
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span>PIXEL STUDIO</span>
            </Link>

            <span
              className="hidden rounded-full px-2.5 py-0.5 text-[11px] font-bold sm:inline-block"
              style={{ backgroundColor: 'rgba(37, 99, 235, 0.12)', color: '#2563EB' }}
            >
              {activeMeta.chapter}
            </span>

            <span className="hidden truncate text-xs font-medium md:inline" style={{ color: 'var(--deck-ink-faint)' }}>
              {activeMeta.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="deck-mono mr-1 text-xs font-bold" style={{ color: 'var(--deck-ink)' }}>
              {activeMeta.number} <span style={{ color: 'var(--deck-ink-faint)' }}>/ {TOTAL_SLIDES}</span>
            </span>

            <button
              type="button"
              onClick={() => setShowOverview((p) => !p)}
              className="rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:opacity-80"
              style={{
                borderColor: showOverview ? '#2563EB' : 'var(--deck-border)',
                backgroundColor: showOverview ? 'rgba(37, 99, 235, 0.12)' : 'var(--deck-muted)',
                color: showOverview ? '#2563EB' : 'var(--deck-ink)',
              }}
              title="Tổng quan tất cả slide (G)"
            >
              Grid <span className="deck-mono hidden text-[10px] opacity-70 sm:inline">(G)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowNotes((p) => !p)}
              className="rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:opacity-80"
              style={{
                borderColor: showNotes ? '#7C3AED' : 'var(--deck-border)',
                backgroundColor: showNotes ? 'rgba(124, 58, 237, 0.12)' : 'var(--deck-muted)',
                color: showNotes ? '#7C3AED' : 'var(--deck-ink)',
              }}
              title="Ghi chú người thuyết trình (N)"
            >
              Notes <span className="deck-mono hidden text-[10px] opacity-70 sm:inline">(N)</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className="rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:opacity-80"
              style={{
                borderColor: 'var(--deck-border)',
                backgroundColor: 'var(--deck-muted)',
                color: 'var(--deck-ink)',
              }}
              title="Đổi giao diện Sáng / Tối (T)"
            >
              {theme === 'light' ? '☾ Dark' : '☀ Light'}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:opacity-80 md:inline-flex"
              style={{
                borderColor: 'var(--deck-border)',
                backgroundColor: 'var(--deck-muted)',
                color: 'var(--deck-ink)',
              }}
              title="In hoặc xuất PDF 12 trang ngang"
            >
              PDF
            </button>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              className="hidden rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:opacity-80 sm:inline-flex"
              style={{
                borderColor: 'var(--deck-border)',
                backgroundColor: 'var(--deck-muted)',
                color: 'var(--deck-ink)',
              }}
              title="Toàn màn hình (F)"
            >
              {isFullscreen ? 'Exit FS' : 'Full (F)'}
            </button>

            <Link
              href="/"
              className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold text-white transition hover:bg-blue-700"
            >
              Mở App ↗
            </Link>
          </div>

          {/* Thin Animated Progress Line */}
          <div
            className="absolute bottom-0 left-0 h-[2px] bg-blue-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </header>

        {/* Main Slide Viewport */}
        <main
          className="deck-paper-grid flex flex-1 items-center justify-center overflow-hidden p-3 sm:p-5 md:p-6"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const diff = touchStartX.current - endX;
            touchStartX.current = null;
            if (Math.abs(diff) > 55) {
              if (diff > 0) goNext();
              else goPrev();
            }
          }}
        >
          <div
            key={currentSlide}
            className={`h-full w-full max-w-[1360px] overflow-y-auto rounded-2xl border p-5 sm:p-7 md:p-8 ${
              direction === 'next' ? 'animate-spec-next' : 'animate-spec-prev'
            }`}
            style={{
              borderColor: 'var(--deck-border)',
              backgroundColor: 'var(--deck-surface)',
              boxShadow: 'var(--deck-shadow)',
            }}
          >
            {renderSlideByIndex(currentSlide)}
          </div>
        </main>

        {/* Speaker Notes Drawer */}
        {showNotes && (
          <div
            className="shrink-0 border-t px-6 py-3"
            style={{
              borderColor: 'var(--deck-border)',
              backgroundColor: 'var(--deck-muted)',
            }}
          >
            <div className="mx-auto flex max-w-[1360px] items-start justify-between gap-4">
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-violet-600">
                  Speaker Notes — Slide {activeMeta.number}: {activeMeta.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed md:text-sm" style={{ color: 'var(--deck-ink)' }}>
                  {activeMeta.speakerNotes}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNotes(false)}
                className="rounded-lg border px-2 py-1 text-xs font-bold"
                style={{ borderColor: 'var(--deck-border)', color: 'var(--deck-ink-faint)' }}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Bottom Navigation Bar */}
        <footer
          className="flex h-12 shrink-0 items-center justify-between border-t px-4 md:px-6"
          style={{
            borderColor: 'var(--deck-border)',
            backgroundColor: 'var(--deck-surface)',
          }}
        >
          <button
            type="button"
            onClick={goPrev}
            disabled={currentSlide === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold transition hover:opacity-85 disabled:opacity-35"
            style={{
              borderColor: 'var(--deck-border)',
              backgroundColor: 'var(--deck-muted)',
              color: 'var(--deck-ink)',
            }}
          >
            <span aria-hidden="true">←</span>
            <span>Trước</span>
          </button>

          {/* 12 Interactive Dots */}
          <nav aria-label="Chọn slide" className="flex items-center gap-1.5">
            {SLIDE_META.map((s, idx) => {
              const active = idx === currentSlide;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  title={`${s.number}. ${s.title}`}
                  aria-label={`Slide ${s.number}: ${s.title}`}
                  className="h-2.5 rounded-full transition-all"
                  style={{
                    width: active ? '24px' : '10px',
                    backgroundColor: active ? '#2563EB' : 'var(--deck-border)',
                  }}
                />
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] lg:inline" style={{ color: 'var(--deck-ink-faint)' }}>
              Phím tắt: ← / → chuyển • 1–9 nhảy • G tổng quan • N ghi chú
            </span>
            <button
              type="button"
              onClick={goNext}
              disabled={currentSlide === TOTAL_SLIDES - 1}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-35"
            >
              <span>Tiếp</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </footer>
      </div>

      {/* OVERVIEW GRID MODAL */}
      {showOverview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm print:hidden"
          onClick={() => setShowOverview(false)}
        >
          <div
            className="max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl border p-6"
            style={{
              borderColor: 'var(--deck-border)',
              backgroundColor: 'var(--deck-surface)',
              boxShadow: 'var(--deck-shadow)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--deck-border)' }}>
              <div>
                <h3 className="text-lg font-extrabold" style={{ color: 'var(--deck-ink)' }}>
                  Danh mục Toàn bộ 12 Slides
                </h3>
                <p className="text-xs" style={{ color: 'var(--deck-ink-faint)' }}>
                  Chọn nhanh bất kỳ slide nào để trình bày (Nhấn Esc để đóng)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOverview(false)}
                className="rounded-lg border px-3 py-1 text-xs font-bold"
                style={{ borderColor: 'var(--deck-border)', color: 'var(--deck-ink)' }}
              >
                Đóng (Esc)
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SLIDE_META.map((s, idx) => {
                const isCurrent = idx === currentSlide;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToSlide(idx)}
                    className="flex flex-col justify-between rounded-xl border p-3.5 text-left transition hover:border-blue-500"
                    style={{
                      borderColor: isCurrent ? '#2563EB' : 'var(--deck-border)',
                      backgroundColor: isCurrent ? 'rgba(37, 99, 235, 0.08)' : 'var(--deck-muted)',
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="deck-mono rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {s.number}
                        </span>
                        <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--deck-ink-faint)' }}>
                          {s.chapter}
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-bold" style={{ color: 'var(--deck-ink)' }}>
                        {s.title}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug" style={{ color: 'var(--deck-ink-faint)' }}>
                        {s.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PRINT-ONLY DECK (All 12 slides sequential in landscape) */}
      <div className="hidden print:block" data-deck-theme="light">
        {SLIDE_META.map((s, idx) => (
          <section
            key={s.id}
            className="spec-print-slide"
            style={{ backgroundColor: '#FFFFFF', color: '#0F172A' }}
          >
            <div className="h-full w-full rounded-2xl border border-slate-200 bg-white p-6">
              {renderSlideByIndex(idx)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

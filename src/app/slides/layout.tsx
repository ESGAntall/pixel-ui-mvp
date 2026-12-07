import type { Metadata } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-spec-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-spec-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Pixel Studio 2.5D — Slide Thuyết Trình Kiến Trúc Multi-Agent',
  description:
    'Presentation deck giới thiệu luồng hoạt động, cấu hình, rule/skill của 4 AI Agent, Input/Output và cách ứng dụng đặc tả UI.',
};

export default function SpecLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable} antialiased`}
      style={{ fontFamily: 'var(--font-spec-sans), system-ui, sans-serif' }}
    >
      {children}
    </div>
  );
}

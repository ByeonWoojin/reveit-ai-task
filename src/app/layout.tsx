import type { Metadata } from 'next';
import '../app/globals.css';
import { GlobalHeader } from '../components/layout/GlobalHeader';

export const metadata: Metadata = {
  title: 'Decido',
  description: '생활 상황에 맞는 가전 의사결정을 정리해주는 Decido',
  icons: {
    icon: '/use/logo.png',
    shortcut: '/use/logo.png',
    apple: '/use/logo.png'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-[#F7F8FC] text-slate-900">
        <div className="flex min-h-screen flex-col">
          <GlobalHeader />
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}

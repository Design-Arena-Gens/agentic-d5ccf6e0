import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Accounting Suite',
  description: 'AI-powered accounting web application',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="border-b bg-white">
            <div className="container-page py-4 flex items-center justify-between">
              <div className="text-lg font-semibold text-primary-700">AI Accounting Suite</div>
              <nav className="text-sm text-slate-600">Built for firms</nav>
            </div>
          </header>
          <main className="flex-1">
            {children}
          </main>
          <footer className="border-t bg-white">
            <div className="container-page py-4 text-xs text-slate-500">? {new Date().getFullYear()} AI Accounting Suite</div>
          </footer>
        </div>
      </body>
    </html>
  );
}

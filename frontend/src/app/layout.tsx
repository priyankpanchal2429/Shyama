import type { Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { BRAND_COLORS } from '@shyama/shared';
import { Toaster } from '@/components/base/toast/toast';
import '@/styles/globals.css';

const inter = Inter({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-inter',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-serif-source',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: BRAND_COLORS.deepForestGreen,
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const THEME_INIT_SCRIPT = `(() => {
  try {
    if (localStorage.getItem('boardui:theme') === 'dark') {
      document.documentElement.classList.add('dark');
    }
  } catch {}
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${cormorant.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}

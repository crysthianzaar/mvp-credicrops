import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../styles/globals.css';
import { Providers } from './providers';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '900'],
  variable: '--font-inter',
  display: 'swap'
});

export const metadata: Metadata = {
  title: {
    absolute: 'Credicrops',
    template: '%s — Credicrops'
  },
  description:
    'Plataforma de análise de risco para crédito rural com inteligência geoespacial e dados integrados.',
  icons: {
    icon: '/credicrops.png',
    apple: '/credicrops.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" className={`h-full antialiased ${inter.variable}`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

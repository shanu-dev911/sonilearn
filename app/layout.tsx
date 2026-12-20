import './globals.css';
import { FirebaseProvider } from '@/context/FirebaseContext';
import InstallPromptManager from '@/components/InstallPromptManager';
import type { Metadata, Viewport } from 'next';

// 👇 Yeh line pure project ke static prerendering error ko bypass kar degi
export const dynamic = 'force-dynamic';

// 👇 PWA + SEO + Google Search Console + Custom Logo Favicon metadata
export const metadata: Metadata = {
  metadataBase: new URL('https://www.sonilearn.in'),
  title: {
    default: 'SoniLearn - SSC & Railway Mock Tests, PYQ & Bilingual Practice Sets',
    template: '%s | SoniLearn',
  },
  description: 'Crack SSC GD, SSC CGL, SSC CHSL, SSC MTS, RRB NTPC & Group D with daily practice tests, PYQ sets, Hindi & English solutions, weak topic revision, and exam-wise video classes at ₹49/month.',
  keywords: [
    'SoniLearn',
    'SSC GD mock test in Hindi',
    'SSC CGL practice set',
    'SSC CHSL PYQ',
    'RRB NTPC mock test',
    'RRB Group D practice set',
    'bilingual mock test Hindi English',
    'previous year questions SSC Railway',
    'daily current affairs quiz Hindi',
    'weak topic practice SSC',
  ],
  authors: [{ name: 'Shanu Sharma - SoniLearn' }],
  icons: {
    icon: [
      { url: '/icon-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512x512.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: ['/icon-192x192.png'],
    apple: [
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
  },
  openGraph: {
    title: 'SoniLearn - SSC & Railway Bilingual Practice Tests & PYQ',
    description: 'Try a free demo test without login! Daily 15-Q practice sets, PYQ with Hindi & English solutions, weak topic revision, and exam-wise classes for SSC & RRB exams.',
    url: 'https://www.sonilearn.in',
    siteName: 'SoniLearn',
    images: [
      {
        url: '/logo.svg',
        width: 800,
        height: 600,
        alt: 'SoniLearn Logo',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'SoniLearn',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
  formatDetection: {
    telephone: false,
  },
  verification: {
    google: 'PgGMKb0_JqwPrxpZmggy-9LV48ghIV-UQuOCS09KBDY',
  },
};

// 👇 PWA viewport settings
export const viewport: Viewport = {
  themeColor: '#2563eb',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/icon-192x192.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/icon-192x192.png" sizes="192x192" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        <FirebaseProvider>
          <InstallPromptManager />
          {children}
        </FirebaseProvider>
      </body>
    </html>
  );
}
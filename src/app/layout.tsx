import type {Metadata, Viewport} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import FloatingHearts from '@/components/floating-hearts';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'ನಿಮ್ಮ SPR AI FRIEND, ಸ್ವಾಗತ',
  description: 'ಚಾಟ್ ಮಾಡಲು ಒಬ್ಬ ಸಹಾನುಭೂತಿಯುಳ್ಳ ಎಐ ಗೆಳೆಯ.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#1A2B44',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
        <Script src="https://cdn.jsdelivr.net/npm/particles.js@2.0.0/particles.min.js" strategy="beforeInteractive" />
      </head>
      <body className="font-body antialiased">
        <FloatingHearts />
        {children}
        <Toaster />
      </body>
    </html>
  );
}

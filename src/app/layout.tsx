import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import { Overpass } from 'next/font/google';
import { Loader } from '@/components/Loader';
import { Nav } from '@/components/Nav';
import { SITE_URL } from '@/content/site';
import './globals.css';

const overpass = Overpass({ subsets: ['latin'], variable: '--font-overpass', display: 'swap' });

const description =
  'Lokesh Babu is an AI engineer who builds agents, retrieval systems and the full stack around them.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Lokesh Babu, AI Engineer', template: '%s | Lokesh Babu' },
  description,
  openGraph: { type: 'website', locale: 'en_US', siteName: 'Lokesh Babu', title: 'Lokesh Babu, AI Engineer', description, images: ['/og.jpg'] },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#fdf6e4' };

// Runs before the first paint, so a returning tab never sees the loader flash.
// sessionStorage lasts until the tab is closed, which is exactly how often it should play.
const gate = `try{if(!sessionStorage.getItem('seen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('loading');sessionStorage.setItem('seen','1')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={overpass.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: gate }} />
      </head>
      <body>
        <Loader />
        <Nav />
        <main>{children}</main>
        <Analytics />
      </body>
    </html>
  );
}

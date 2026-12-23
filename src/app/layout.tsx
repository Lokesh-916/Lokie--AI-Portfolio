import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import { Anybody, Hanken_Grotesk, Marcellus, Newsreader, Saira, Sedgwick_Ave_Display } from 'next/font/google';
import { SITE_URL } from '@/content/site';
import './globals.css';

const display = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display', display: 'swap' });
const text = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-text', display: 'swap' });
const tag = Sedgwick_Ave_Display({ subsets: ['latin'], weight: '400', variable: '--font-tag', display: 'swap' });

const roman = Marcellus({ subsets: ['latin'], weight: '400', variable: '--font-roman', display: 'swap', preload: false });
const tech = Saira({ subsets: ['latin'], axes: ['wdth'], variable: '--font-tech', display: 'swap', preload: false });
const read = Newsreader({ subsets: ['latin'], axes: ['opsz'], variable: '--font-read', display: 'swap', preload: false });

const description = 'Lokesh Babu is an AI engineer who builds agents, retrieval systems and the full stack around them.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Lokesh Babu, AI Engineer', template: '%s | Lokesh Babu' },
  description,
  openGraph: { type: 'website', locale: 'en_US', siteName: 'Lokesh Babu', title: 'Lokesh Babu, AI Engineer', description, images: ['/og.jpg'] },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Runs before the first paint, so neither the theme nor the loader can flash.
// sessionStorage lasts until the tab is closed, which is exactly how often the loader should play.
const LOADER_MS = 2350;
const gate = `(function(d){try{var t=localStorage.getItem('theme')}catch(e){}
d.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
try{if(!sessionStorage.getItem('seen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('loading');setTimeout(function(){d.classList.remove('loading')},${LOADER_MS})}sessionStorage.setItem('seen','1')}catch(e){}})(document.documentElement)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${tag.variable} ${roman.variable} ${tech.variable} ${read.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: gate }} />
      </head>
      <body>
        <div className="loader" aria-hidden="true"><span>Lokesh</span></div>
        {children}
        <Analytics />
      </body>
    </html>
  );
}

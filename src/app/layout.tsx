import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import { Glide } from '@/components/Glide';
import { Anybody, Hanken_Grotesk } from 'next/font/google';
import { Loader } from '@/components/Loader';
import { Nav } from '@/components/Nav';
import { Sidekick } from '@/components/Sidekick';
import { SITE_URL } from '@/content/site';
import './globals.css';

const display = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display', display: 'swap' });
const text = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-text', display: 'swap' });

const description = 'Lokesh Babu is an AI engineer who builds agents, retrieval systems and the full stack around them.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Lokesh Babu, AI Engineer', template: '%s | Lokesh Babu' },
  description,
  openGraph: { type: 'website', locale: 'en_US', siteName: 'Lokesh Babu', title: 'Lokesh Babu, AI Engineer', description, images: ['/og.jpg'] },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Light unless the visitor has picked dark. Runs before the first paint, so neither the theme nor the loader can flash.
// sessionStorage lasts until the tab is closed, which is exactly how often the loader should play.
// Adding ?intro to the address plays it again.
const gate = `(function(d){try{var t=localStorage.getItem('theme')}catch(e){}
d.dataset.theme=t==='dark'?'dark':'light';
try{if((/[?&]intro/.test(location.search)||!sessionStorage.getItem('seen'))&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('loading');new Image().src='/load/'+d.dataset.theme+(innerHeight>=innerWidth?'-tall':'-wide')+'.avif';setTimeout(function(){d.classList.remove('loading','opening-out')},7500)}sessionStorage.setItem('seen','1')}catch(e){}})(document.documentElement)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: gate }} />
      </head>
      <body>
        <Loader />
        <Nav />
        <Glide />
        <main>{children}</main>
        <Sidekick />
        <Analytics />
      </body>
    </html>
  );
}

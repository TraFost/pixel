import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, IBM_Plex_Sans, Pixelify_Sans, Silkscreen } from 'next/font/google';
import { Mosaic } from '@/components/Travel';
import { site } from '@/content/site';
import '@/styles/tokens.css';
import '@/styles/global.css';

const sans = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400'], variable: '--font-mono' });
const pixel = Silkscreen({ subsets: ['latin'], weight: ['400'], variable: '--font-pixel' });
const display = Pixelify_Sans({ subsets: ['latin'], variable: '--font-display' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.fullName} | ${site.role}`, template: `%s · ${site.fullName}` },
  description: site.description,
  openGraph: { title: site.card.title, description: site.card.description, siteName: site.card.title, type: 'website', images: [{ url: '/art/og.png?v=2', width: 1200, height: 630, alt: 'An astronaut in a red flight suit and Rocky from Project Hail Mary in pixel art, welcoming you to Rahman’s room.' }] },
  twitter: { card: 'summary_large_image', title: site.card.title, description: site.card.description },
  verification: { google: 'Ma3A0pYyxBPexA_7eKKxXdiR1AuY1A7EtKv3KiDT9_s' },
};

export const viewport: Viewport = { themeColor: '#242a38' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${pixel.variable} ${display.variable}`}>
      <body>
        {children}
        <Mosaic />
      </body>
    </html>
  );
}

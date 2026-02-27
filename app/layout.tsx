import type {Metadata} from 'next';
import { Inter, Fredoka, Nunito } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-display',
});

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-body',
});

export const metadata: Metadata = {
  title: 'Friendly Talk - Practice English with AI',
  description: 'Immersive English practice with real-time AI feedback and character chats.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${fredoka.variable} ${nunito.variable}`}>
      <body suppressHydrationWarning className="bg-[#FFF9F5] font-body text-[#4A403A] antialiased">
        {children}
      </body>
    </html>
  );
}

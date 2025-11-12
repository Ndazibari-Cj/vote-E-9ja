import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import AuthHandler from './AuthHandler';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'vote-E-9ja - Blockchain-Powered Elections',
  description: 'Secure, transparent, and verifiable election system powered by blockchain technology',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Toaster position="top-center" />
        <AuthHandler />
        {children}
      </body>
    </html>
  );
}

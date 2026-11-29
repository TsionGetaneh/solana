import type { Metadata } from 'next';
import './globals.css';
import { ClientWalletProvider } from '@/components/ClientWalletProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Solana Sentinel | AI-Powered Web3 Security Guardian',
  description: 'Detect threats before they become losses. Real-time Solana wallet risk detection, token mint scanner, AI phishing analysis, and on-chain threat reporting.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col bg-[#050811] text-slate-100 antialiased selection:bg-emerald-500 selection:text-black">
        <ClientWalletProvider>
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </main>
          <Footer />
        </ClientWalletProvider>
      </body>
    </html>
  );
}

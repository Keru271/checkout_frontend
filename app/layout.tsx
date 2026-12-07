import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'miordr Unified Checkout',
  description: 'Centralized, secure checkout experience powered by miordr.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

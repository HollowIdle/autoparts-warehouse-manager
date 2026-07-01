'use client';

import type { Metadata } from "next";
import { usePathname } from 'next/navigation';
import Header from '../components/Header';
import "./globals.css";

export default function RootLayout({
  children,
}: { children: React.ReactNode}) {

    const pathname = usePathname();

    const shouldHideHeader = pathname.startsWith("/auth");


  return (
    <html lang="en">
      <body>
      {!shouldHideHeader && <Header />}
        {children}
      </body>
    </html>
  );
}

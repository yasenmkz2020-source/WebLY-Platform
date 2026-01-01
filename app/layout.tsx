import React from 'react';
import './globals.css';
import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic } from 'next/font/google';

const font = IBM_Plex_Sans_Arabic({
    subsets: ['arabic'],
    weight: ['300', '400', '500', '700'],
    variable: '--font-ibm-arabic',
});

export const metadata: Metadata = {
    title: 'Webly | المنصة الليبية الأولى لبناء صفحات الهبوط',
    description: 'ابنِ تجارتك الإلكترونية في دقائق.',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ar" dir="rtl" className="scroll-smooth">
            {/* CRITICAL FIX: 
                 1. No h-screen
                 2. No overflow-hidden
                 3. min-h-screen allows it to grow naturally 
              */}
            <body className={`${font.className} min-h-screen bg-white font-sans antialiased`}>
                {children}
            </body>
        </html>
    );
}

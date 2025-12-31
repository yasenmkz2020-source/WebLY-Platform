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
    title: 'Webly',
    description: 'Webly Platform',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ar" dir="rtl">
            <body className={`${font.className} min-h-screen bg-gray-50 flex flex-col`}>
                {children}
            </body>
        </html>
    );
}

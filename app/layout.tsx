import './globals.css';
import { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic } from 'next/font/google';

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
    subsets: ['arabic'],
    weight: ['100', '200', '300', '400', '500', '600', '700'],
    variable: '--font-ibm-arabic',
});

export const metadata: Metadata = {
    title: 'WebLY - Funnel Builder',
    description: 'Marketing Automation Platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="ar" dir="rtl">
            <body className={`${ibmPlexSansArabic.className} bg-slate-50 font-sans antialiased selection:bg-violet-500 selection:text-white`}>
                {children}
            </body>
        </html>
    );
}

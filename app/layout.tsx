import './globals.css';
import { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic } from 'next/font/google';

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
    subsets: ['arabic'],
    weight: ['100', '200', '300', '400', '500', '600', '700'],
    variable: '--font-ibm-arabic',
});

export const metadata: Metadata = {
    title: {
        default: 'Webly | منصة التسويق الليبية',
        template: '%s | Webly'
    },
    description: 'أنشئ مسارات مبيعاتك واطلق مشروعك في دقائق. المنصة الأولى في ليبيا.',
    icons: {
        icon: '/logo.png',
    },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        /* Remove dir="rtl" here to move scrollbar to the Right */
        <html lang="ar">
            {/* Add dir="rtl" here to keep Arabic text correct */}
            <body className={`${ibmPlexSansArabic.className} bg-slate-50 font-sans antialiased selection:bg-violet-500 selection:text-white flex flex-col min-h-screen`} dir="rtl">
                <main className="grow">
                    {children}
                </main>
            </body>
        </html>
    );
}

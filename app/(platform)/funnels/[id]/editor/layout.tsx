import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'بناء الصفحات',
};

export default function EditorLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}

import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'لوحة التحكم',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}

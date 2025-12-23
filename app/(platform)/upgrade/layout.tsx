import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'الأسعار والباقات',
};

export default function UpgradeLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}

import React from 'react';
import '../globals.css';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'بناء الصفحات',
};

export default function BuilderLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="h-screen w-full">
            {children}
        </div>
    );
}

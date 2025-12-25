'use client';

import React from 'react';
import { Settings, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function BillingPage() {
    return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center" dir="rtl">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <Settings className="w-8 h-8 text-slate-400" />
            </div>

            <h1 className="text-2xl font-bold text-slate-900 mb-2">
                إدارة الاشتراك
            </h1>

            <p className="text-slate-500 max-w-md mb-8 leading-relaxed">
                إدارة اشتراكك تتم عبر الموقع الرئيسي أو تواصل مع الدعم.
                <br />
                Manage your subscription via the main website or contact support.
            </p>

            <Link
                href="/#pricing"
                className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700 hover:underline"
            >
                <span>الذهاب إلى صفحة الأسعار</span>
                <ExternalLink size={16} />
            </Link>
        </div>
    );
}

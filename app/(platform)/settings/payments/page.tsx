"use client";
import React from 'react';
import { CreditCard } from 'lucide-react';
import { PaymentSettings } from '@/components/settings/PaymentSettings';

export default function PaymentSettingsPage() {
    return (
        <div className="max-w-6xl mx-auto p-6 rtl" dir="rtl">
            <h1 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                <CreditCard className="text-purple-600" size={32} />
                إعدادات بوابات الدفع
            </h1>
            <PaymentSettings />
        </div>
    );
}

'use client';

import React from 'react';
import { Check, X, Minus, HelpCircle } from 'lucide-react';

interface FeatureRow {
    label: string;
    description?: string;
    solo: string | boolean;
    business: string | boolean;
    vip: string | boolean;
    vip_plus: string | boolean;
    highlight?: boolean;
}

interface FeatureCategory {
    title: string;
    rows: FeatureRow[];
}

const COMPARISON_DATA: FeatureCategory[] = [
    {
        title: 'الأساسيات (Core Features)',
        rows: [
            { label: 'المواقع الإلكترونية', solo: '1', business: '3', vip: '10', vip_plus: 'غير محدود' },
            { label: 'عدد الزوار شهرياً', solo: '5,000', business: '20,000', vip: '100,000', vip_plus: 'غير محدود' },
            { label: 'مساحة التخزين', solo: '1 GB', business: '10 GB', vip: '50 GB', vip_plus: 'غير محدود' },
            { label: 'شهادة SSL مجانية', solo: true, business: true, vip: true, vip_plus: true },
            { label: 'ربط نطاق خاص (Domain)', solo: true, business: true, vip: true, vip_plus: true },
        ]
    },
    {
        title: 'التسويق والمبيعات (Marketing & Sales)',
        rows: [
            { label: 'أقماع المبيعات (Funnels)', solo: '3', business: '10', vip: '50', vip_plus: 'غير محدود' },
            { label: 'اختبار A/B', solo: false, business: true, vip: true, vip_plus: true, highlight: true },
            { label: 'Order Bumps & Upsells', solo: false, business: true, vip: true, vip_plus: true },
            { label: 'التسويق عبر البريد', solo: 'محدود', business: 'أساسي', vip: 'متقدم', vip_plus: 'كامل' },
        ]
    },
    {
        title: 'الدعم الفني (Support)',
        rows: [
            { label: 'زمن الاستجابة', solo: '48 ساعة', business: '24 ساعة', vip: 'أولوية قصوى', vip_plus: 'فوري (Live)' },
            { label: 'مستوى الأولوية', solo: 'قياسي', business: 'قياسي', vip: 'مرتفع', vip_plus: 'VIP' },
            { label: 'مكالمات 1-on-1', solo: false, business: false, vip: 'شهرية', vip_plus: 'أسبوعية/عند الطلب', highlight: true },
        ]
    },
    {
        title: 'متقدم (Advanced)',
        rows: [
            { label: 'API Access', solo: false, business: false, vip: 'Read-Only', vip_plus: 'Full Access' },
            { label: 'Webhooks', solo: false, business: true, vip: true, vip_plus: true },
            { label: 'أعضاء الفريق', solo: '1', business: '1', vip: '3', vip_plus: 'غير محدود', highlight: true },
            { label: 'إزالة شعار المنصة (White Label)', solo: false, business: true, vip: true, vip_plus: true },
        ]
    }
];

const ComparisonTable = () => {
    const renderCellContent = (content: string | boolean) => {
        if (content === true) return <div className="flex justify-center"><div className="bg-green-100 p-1 rounded-full"><Check size={18} className="text-green-600" /></div></div>;
        if (content === false) return <div className="flex justify-center"><Minus size={18} className="text-slate-300" /></div>;
        return <span className="font-semibold text-slate-700 text-sm">{content}</span>;
    };

    return (
        <div className="w-full bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden my-16 rtl" dir="rtl">
            {/* Table Header Wrapper (needed for sticky positioning context) */}
            <div className="relative overflow-x-auto custom-scrollbar">
                <table className="w-full min-w-[800px] border-collapse text-right">
                    <thead>
                        <tr>
                            {/* Sticky Left Column Header */}
                            <th className="p-6 text-right bg-slate-50 border-b border-slate-200 text-slate-500 font-medium w-[250px] sticky right-0 z-20 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] rtl:left-auto rtl:right-0">
                                <span className="text-lg font-bold text-slate-900 block mb-1">مقارنة الباقات</span>
                                <span className="text-xs">كل التفاصيل التي تحتاجها</span>
                            </th>

                            {/* Plan Headers (Sticky Top) */}
                            {['مستقل (Solo)', 'أعمال (Business)', 'كبار الشخصيات (VIP)', 'VIP+'].map((plan, idx) => {
                                const isVipPlus = idx === 3;
                                return (
                                    <th key={idx} className={`p-6 text-center border-b border-slate-200 min-w-[150px] sticky top-0 z-10 ${isVipPlus ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'} `}>
                                        <div className="flex flex-col items-center gap-2">
                                            <span className={`text-lg font-bold ${isVipPlus ? 'text-yellow-400' : ''}`}>{plan}</span>
                                        </div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {COMPARISON_DATA.map((category, catIdx) => (
                            <React.Fragment key={catIdx}>
                                {/* Category Header */}
                                <tr className="bg-slate-50/50">
                                    <td colSpan={5} className="p-4 px-6 border-b border-slate-100 sticky right-0 z-10 bg-slate-50/95 backdrop-blur shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] text-right">
                                        <span className="text-xs font-black text-violet-600 uppercase tracking-wider">{category.title}</span>
                                    </td>
                                </tr>

                                {/* Rows */}
                                {category.rows.map((row, rowIdx) => (
                                    <tr
                                        key={rowIdx}
                                        className={`
                                            transition-colors hover:bg-slate-50/80
                                            ${row.highlight ? 'bg-yellow-50/30' : ''}
                                            ${rowIdx === category.rows.length - 1 ? 'border-b border-slate-200' : 'border-b border-slate-100'}
                                        `}
                                    >
                                        {/* Feature Name (Sticky Right) */}
                                        <td className={`
                                            p-4 px-6 text-sm font-bold text-slate-700 sticky right-0 z-10 
                                            bg-white shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]
                                            ${row.highlight ? 'bg-yellow-50/30' : ''}
                                        `}>
                                            <div className="flex items-center gap-2">
                                                {row.label}
                                                {row.highlight && <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse"></span>}
                                            </div>
                                        </td>

                                        {/* Values */}
                                        <td className="p-4 text-center">{renderCellContent(row.solo)}</td>
                                        <td className={`p-4 text-center bg-slate-50/30`}>{renderCellContent(row.business)}</td>
                                        <td className="p-4 text-center">{renderCellContent(row.vip)}</td>
                                        <td className="p-4 text-center bg-slate-900/5 backdrop-blur-sm border-r border-slate-200/50">
                                            <div className="font-bold text-slate-900">{renderCellContent(row.vip_plus)}</div>
                                        </td>
                                    </tr>
                                ))}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-4 bg-slate-50 text-center text-xs text-slate-400 border-t border-slate-200">
                * جميع الأسعار بالدينار الليبي (LYD) وتشمل التحديثات المستقبلية مجاناً.
            </div>
        </div>
    );
};

export default ComparisonTable;

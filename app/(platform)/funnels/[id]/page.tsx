"use client";

import React, { useState } from 'react';
import {
    Eye,
    Wand2,
    Loader2,
    FileText,
    GripVertical,
    Plus,
    Settings,
    Workflow,
    Split,
    BarChart3,
    Users,
    DollarSign,
    CheckCircle2 // Kept for logic if needed, but styling changed
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import AutomationTab from '@/components/funnels/tabs/AutomationTab';
import ConfigurationTab from '@/components/funnels/tabs/ConfigurationTab';

const getPreviewUrl = (subdomain: string, path: string) => {
    if (typeof window === 'undefined') return '';
    const isLocalhost = window.location.hostname.includes('localhost');

    if (isLocalhost) {
        return `http://${subdomain}.localhost:3000/${path}`;
    }
    return `https://${subdomain}.webly.ly/${path}`;
};

// Mock Data
const FUNNEL_STEPS = [
    { id: 'step-1', name: 'صفحة الهبوط', type: 'landing', path: 'landing-page' },
    { id: 'step-2', name: 'صفحة الدفع', type: 'checkout', path: 'checkout' },
    { id: 'step-3', name: 'صفحة الشكر', type: 'thank-you', path: 'thank-you' },
];

const TABS = [
    { id: 'config', label: 'إعدادات الخطوة', icon: Settings },
    { id: 'automation', label: 'قواعد الأتمتة', icon: Workflow },
    { id: 'ab-test', label: 'ختبار A/B', icon: Split },
    { id: 'stats', label: 'الإحصائيات', icon: BarChart3 },
    { id: 'leads', label: 'المشتركون', icon: Users },
    { id: 'sales', label: 'المبيعات', icon: DollarSign },
];

export default function FunnelBuilderPage() {
    const params = useParams();
    const [steps, setSteps] = useState(FUNNEL_STEPS);
    const [activeStepId, setActiveStepId] = useState(FUNNEL_STEPS[0].id);
    const [activeTab, setActiveTab] = useState('config');

    // Derived state
    // Derived state
    const activeStep = steps.find(s => s.id === activeStepId) || steps[0];
    const funnel = { id: params.id, domain: 'yaseen.webly.ly', subdomain: 'yaseen' };
    const router = useRouter();
    const [isEditorLoading, setIsEditorLoading] = useState(false);

    const handleEditClick = (e: React.MouseEvent) => {
        e.preventDefault();
        console.log("Attempting to navigate to editor...");
        const targetUrl = `/funnels/${funnel.id}/editor?step=${activeStep?.id}`;
        console.log("Target URL:", targetUrl);

        if (!activeStep) return;
        setIsEditorLoading(true);
        router.push(targetUrl);
    };
    return (
        <div className="flex h-[calc(100vh-64px)] bg-white overflow-hidden" dir="rtl">
            {/* RIGHT SIDEBAR - Funnel Steps List */}
            <div className="w-72 bg-white flex flex-col shrink-0 border-l border-slate-100 z-20 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)]">
                <div className="p-5 border-b border-slate-100">
                    <h3 className="font-bold text-slate-800">خطوات القمع</h3>
                    <p className="text-xs text-slate-400 mt-1">رتب الخطوات بالسحب والإفلات</p>
                </div>

                <div className="flex-1 overflow-y-auto py-2">
                    {steps.map((step, index) => {
                        const isActive = activeStepId === step.id;
                        return (
                            <div
                                key={step.id}
                                onClick={() => setActiveStepId(step.id)}
                                className={`
                                    relative flex items-center gap-3 py-3 px-5 cursor-pointer transition-all
                                    ${isActive
                                        ? 'bg-purple-50 text-purple-700 font-bold border-r-4 border-purple-600'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-r-4 border-transparent'
                                    }
                                `}
                            >
                                <div className="text-slate-300 cursor-grab hover:text-slate-400">
                                    <GripVertical size={16} />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="truncate">{step.name}</span>
                                        {index === 0 && (
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${isActive ? 'bg-purple-100 text-purple-600 border-purple-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                                                البداية
                                            </span>
                                        )}
                                    </div>
                                    <span className={`text-xs block mt-0.5 dir-ltr text-right truncate ${isActive ? 'text-purple-400' : 'text-slate-400 mb-0.5'}`}>
                                        /{step.path}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="p-4 border-t border-slate-100 bg-white">
                    <button className="w-full py-2.5 border border-dashed border-slate-300 rounded-lg text-slate-500 font-bold hover:border-purple-400 hover:text-purple-600 hover:bg-purple-50 transition-all flex items-center justify-center gap-2 text-sm">
                        <Plus size={16} />
                        <span>إضافة خطوة جديدة</span>
                    </button>
                </div>
            </div>

            {/* MAIN CONTENT - Active Step Details */}
            <div className="flex-1 flex flex-col overflow-hidden min-w-0 bg-white relative">
                {/* Top Action Bar */}
                <div className="bg-white border-b border-slate-100 px-8 pt-6 pb-0 z-10 sticky top-0">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 mb-2">{activeStep.name}</h1>
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                <span className="uppercase text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-600 border border-slate-200">
                                    {activeStep.type}
                                </span>
                                <span className="text-slate-300">|</span>
                                <span className="dir-ltr text-slate-400">Last updated 2 hours ago</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => window.open(getPreviewUrl(funnel.subdomain, activeStep.path), '_blank')}
                                disabled={!activeStep}
                                className="px-4 py-2.5 text-slate-500 hover:text-slate-700 font-bold hover:bg-slate-50 rounded-lg transition-colors flex items-center gap-2 border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Eye size={18} />
                                <span>معاينة</span>
                            </button>

                            <button className="px-4 py-2.5 border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 font-bold rounded-lg transition-all flex items-center gap-2">
                                <FileText size={18} />
                                <span>تغيير القالب</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleEditClick}
                                disabled={isEditorLoading}
                                className="bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-md rounded-lg px-6 py-3 flex items-center gap-2 transition-all disabled:opacity-80 disabled:cursor-wait"
                            >
                                {isEditorLoading ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : (
                                    <Wand2 size={18} />
                                )}
                                <span>تعديل الصفحة</span>
                            </button>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex gap-8 overflow-x-auto pb-0 scrollbar-hide border-b border-slate-100">
                        {TABS.map(tab => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`
                                        group flex items-center gap-2 pb-4 whitespace-nowrap transition-all border-b-2 px-1
                                        ${isActive
                                            ? 'border-brand-600 text-brand-600 font-bold'
                                            : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200 font-medium'
                                        }
                                    `}
                                >
                                    <Icon size={18} className={`${isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'} transition-colors`} />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tab Content Area */}
                <div className="flex-1 overflow-y-auto bg-white p-8">
                    <div className="max-w-5xl mx-auto pb-20">
                        {activeTab === 'config' && (
                            <ConfigurationTab
                                defaultName={activeStep.name}
                                defaultPath={activeStep.path}
                            />
                        )}

                        {activeTab === 'automation' && <AutomationTab />}

                        {activeTab !== 'config' && activeTab !== 'automation' && (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mb-5 rotate-3">
                                    <Settings size={32} className="text-slate-300" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">قريباً</h3>
                                <p className="text-slate-500 max-w-sm mx-auto">هذا القسم قيد التطوير حالياً. نحن نعمل بجد لإضافته في أقرب وقت.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

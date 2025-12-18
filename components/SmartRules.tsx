import React, { useState, useEffect } from 'react';
import { Zap, ArrowRight, Plus, Trash2, Save, Play, CheckCircle } from 'lucide-react';
import { FunnelData } from '../types';
import { funnelService } from '../services/funnelService';

interface Trigger {
    id: string;
    label: string;
    icon: string;
}

interface Action {
    id: string;
    label: string;
    icon: string;
}

interface SmartRule {
    id: string;
    name: string;
    triggerId: string;
    actionId: string;
    isActive: boolean;
    lastRun?: string;
}

const TRIGGERS: Trigger[] = [
    { id: 'purchase_completed', label: 'تم إكمال عملية شراء', icon: '💰' },
    { id: 'page_visited', label: 'تم زيارة صفحة', icon: 'eye' },
    { id: 'form_submitted', label: 'تم إرسال نموذج', icon: '📝' },
    { id: 'cart_abandoned', label: 'تم ترك السلة', icon: '🛒' },
];

const ACTIONS: Action[] = [
    { id: 'add_tag_customer', label: 'إضافة وسـم "عميل"', icon: '🏷️' },
    { id: 'send_welcome_email', label: 'إرسال بريد إلكتروني ترحيبي', icon: '📧' },
    { id: 'add_to_followup', label: 'إضافة إلى قمع "متابعة"', icon: '🔄' },
    { id: 'notify_admin', label: 'إشعار المسؤول', icon: '🔔' },
];

export const SmartRules: React.FC = () => {
    const [rules, setRules] = useState<SmartRule[]>([]);
    const [isCreating, setIsCreating] = useState(false);

    // Form State
    const [ruleName, setRuleName] = useState('');
    const [selectedTrigger, setSelectedTrigger] = useState('');
    const [selectedAction, setSelectedAction] = useState('');

    useEffect(() => {
        loadRules();
    }, []);

    const loadRules = () => {
        const stored = localStorage.getItem('webly_smart_rules');
        if (stored) {
            setRules(JSON.parse(stored));
        }
    };

    const handleSaveRule = () => {
        if (!ruleName || !selectedTrigger || !selectedAction) {
            alert('يرجى إكمال جميع الحقول');
            return;
        }

        const newRule: SmartRule = {
            id: Math.random().toString(36).substr(2, 9),
            name: ruleName,
            triggerId: selectedTrigger,
            actionId: selectedAction,
            isActive: true
        };

        const updated = [...rules, newRule];
        setRules(updated);
        localStorage.setItem('webly_smart_rules', JSON.stringify(updated));

        // Reset
        setIsCreating(false);
        setRuleName('');
        setSelectedTrigger('');
        setSelectedAction('');
    };

    const handleDelete = (id: string) => {
        if (confirm('حذف هذه القاعدة؟')) {
            const updated = rules.filter(r => r.id !== id);
            setRules(updated);
            localStorage.setItem('webly_smart_rules', JSON.stringify(updated));
        }
    };

    const toggleRule = (id: string) => {
        const updated = rules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r);
        setRules(updated);
        localStorage.setItem('webly_smart_rules', JSON.stringify(updated));
    };

    // Helper to get labels
    const getTriggerLabel = (id: string) => TRIGGERS.find(t => t.id === id)?.label || id;
    const getActionLabel = (id: string) => ACTIONS.find(a => a.id === id)?.label || id;
    const getTriggerIcon = (id: string) => TRIGGERS.find(t => t.id === id)?.icon;
    const getActionIcon = (id: string) => ACTIONS.find(a => a.id === id)?.icon;


    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen p-6 font-[Cairo]" dir="rtl">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Zap className="text-amber-500 fill-amber-500" /> القواعد الذكية
                    </h1>
                    <p className="text-gray-500 mt-1">أتمتة مهامك التسويقية بناءً على سلوك العملاء.</p>
                </div>
                {!isCreating && (
                    <button
                        onClick={() => setIsCreating(true)}
                        className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-amber-200 dark:shadow-none transition-all"
                    >
                        <Plus size={20} /> قاعدة جديدة
                    </button>
                )}
            </div>

            {isCreating && (
                <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-amber-100 dark:border-gray-700 mb-8 animate-in slide-in-from-top-4 duration-300">
                    <h2 className="text-xl font-bold mb-6 border-b pb-4 dark:border-gray-700">إنشاء أتمتة جديدة</h2>

                    <div className="space-y-6 max-w-4xl">
                        <div>
                            <label className="block font-bold text-gray-700 dark:text-gray-300 mb-2">اسم القاعدة</label>
                            <input
                                type="text"
                                value={ruleName}
                                onChange={(e) => setRuleName(e.target.value)}
                                className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                                placeholder="مثال: إرسال ترحيب عند الشراء"
                            />
                        </div>

                        <div className="flex flex-col md:flex-row items-center gap-4">
                            {/* IF SECTION */}
                            <div className="flex-1 w-full bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-800">
                                <div className="text-blue-600 dark:text-blue-400 font-bold mb-4 flex items-center gap-2">
                                    <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">AI</span>
                                    إذا (الحدث)
                                </div>
                                <select
                                    value={selectedTrigger}
                                    onChange={(e) => setSelectedTrigger(e.target.value)}
                                    className="w-full p-3 rounded-lg border-none ring-1 ring-blue-200 dark:ring-blue-800 outline-none"
                                >
                                    <option value="">اختر حدثاً...</option>
                                    {TRIGGERS.map(t => <option key={t.id} value={t.id}>{t.icon} {t.label}</option>)}
                                </select>
                            </div>

                            <ArrowRight className="hidden md:block text-gray-400 rotate-180" size={32} />

                            {/* THEN SECTION */}
                            <div className="flex-1 w-full bg-green-50 dark:bg-green-900/20 p-6 rounded-xl border border-green-100 dark:border-green-800">
                                <div className="text-green-600 dark:text-green-400 font-bold mb-4 flex items-center gap-2">
                                    <span className="bg-green-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">DO</span>
                                    إذن (الإجراء)
                                </div>
                                <select
                                    value={selectedAction}
                                    onChange={(e) => setSelectedAction(e.target.value)}
                                    className="w-full p-3 rounded-lg border-none ring-1 ring-green-200 dark:ring-green-800 outline-none"
                                >
                                    <option value="">اختر إجراءً...</option>
                                    {ACTIONS.map(a => <option key={a.id} value={a.id}>{a.icon} {a.label}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4 justify-end">
                            <button onClick={() => setIsCreating(false)} className="px-6 py-2 rounded-xl font-bold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700">إلغاء</button>
                            <button onClick={handleSaveRule} className="px-8 py-2 rounded-xl font-bold bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-200 dark:shadow-none flex items-center gap-2">
                                <Save size={18} /> حفظ القاعدة
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4">
                {rules.length === 0 && !isCreating ? (
                    <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                        <Zap size={64} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-xl font-bold text-gray-400">لا توجد قواعد ذكية حتى الآن</h3>
                        <p className="text-gray-400 mt-2">أنشئ قاعدتك الأولى لأتمتة عملك.</p>
                    </div>
                ) : (
                    rules.map(rule => (
                        <div key={rule.id} className={`bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border transaction-all flex flex-col md:flex-row items-center justify-between gap-6 ${!rule.isActive ? 'opacity-60 grayscale' : 'border-gray-200 dark:border-gray-700 hover:border-amber-300'}`}>

                            <div className="flex items-center gap-4 flex-1">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-gray-100 dark:bg-gray-700`}>
                                    ⚡
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">{rule.name}</h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
                                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100 flex items-center gap-1">
                                            {getTriggerIcon(rule.triggerId)} {getTriggerLabel(rule.triggerId)}
                                        </span>
                                        <ArrowRight size={14} className="rotate-180 text-gray-300" />
                                        <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded border border-green-100 flex items-center gap-1">
                                            {getActionIcon(rule.actionId)} {getActionLabel(rule.actionId)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2">
                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${rule.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                                        {rule.isActive ? 'نشط' : 'متوقف'}
                                    </span>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" className="sr-only peer" checked={rule.isActive} onChange={() => toggleRule(rule.id)} />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-amber-500"></div>
                                    </label>
                                </div>
                                <div className="h-8 w-[1px] bg-gray-200 dark:bg-gray-700 mx-2"></div>
                                <button onClick={() => handleDelete(rule.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                    <Trash2 size={20} />
                                </button>
                            </div>

                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

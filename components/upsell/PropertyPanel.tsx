import React, { useState } from 'react';
import { FlowNode } from '../../upsellTypes';
import { HelpCircle, Clock, CreditCard, Type, GitMerge, Zap, User, ShoppingCart, Globe, ChevronRight } from 'lucide-react';

interface PropertyPanelProps {
    node: FlowNode;
    onUpdate: (updates: any) => void;
    onDelete: () => void;
}

export const PropertyPanel: React.FC<PropertyPanelProps> = ({ node, onUpdate, onDelete }) => {
    // Advanced Rules State
    const [activeRuleTab, setActiveRuleTab] = useState<'SIMPLE' | 'ADVANCED'>('SIMPLE');

    if (node.type === 'START') {
        return (
            <div className="p-6">
                <h3 className="font-bold text-lg mb-4">نقطة البداية</h3>
                <p className="text-gray-500 text-sm mb-6">تبدأ هذه الرحلة عندما يكمل العميل الشراء من صفحة الدفع الرئيسية.</p>
                <div className="p-4 bg-green-50 text-green-700 rounded-lg text-sm border border-green-100">
                    هذه العقدة ثابتة ولا يمكن حذفها.
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full font-[Cairo]">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-1">
                    <span className={`w-3 h-3 rounded-full ${node.type === 'PAGE' ? 'bg-orange-500' : 'bg-blue-500'}`} />
                    <h3 className="font-bold text-lg text-gray-900">
                        {node.type === 'PAGE' ? 'إعدادات الصفحة' : 'إعدادات الشرط'}
                    </h3>
                </div>
                <p className="text-xs text-gray-400">ID: {node.id}</p>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">

                {/* --- PAGE NODE PROPERTIES --- */}
                {node.type === 'PAGE' && (
                    <>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">الصفحة المرتبطة</label>
                            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-center justify-between">
                                <span className="text-sm text-gray-800 font-medium truncate max-w-[150px]">{node.data.label}</span>
                                <button className="text-orange-600 text-xs font-bold hover:underline">تعديل المحتوى</button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-gray-700 flex items-center gap-2">
                                <CreditCard size={14} className="text-gray-400" /> سعر العرض (LYD)
                            </label>
                            <input
                                type="number"
                                value={node.data.price || ''}
                                onChange={(e) => onUpdate({ data: { ...node.data, price: Number(e.target.value) } })}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none font-bold"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-gray-700 flex items-center gap-2">
                                <Type size={14} className="text-gray-400" /> نص زر القبول
                            </label>
                            <input
                                type="text"
                                value={node.data.buttonText || ''}
                                onChange={(e) => onUpdate({ data: { ...node.data, buttonText: e.target.value } })}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                                placeholder="نعم، أضف هذا للعربة"
                            />
                        </div>

                        <div className="space-y-4 pt-4 border-t border-gray-100">
                            <h4 className="font-bold text-xs text-gray-500 uppercase flex items-center gap-2">
                                <Zap size={14} /> خيارات متقدمة
                            </h4>

                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium text-gray-700">الانتقال التلقائي</label>
                                <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                                    <input type="checkbox" name="toggle" id="toggle" className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer border-gray-300 checked:right-0 checked:border-green-400" />
                                    <label htmlFor="toggle" className="toggle-label block overflow-hidden h-5 rounded-full bg-gray-300 cursor-pointer"></label>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* --- CONDITION NODE PROPERTIES (ADVANCED) --- */}
                {node.type === 'CONDITION' && (
                    <>
                        {/* Tabs for Simple vs Advanced Rules */}
                        <div className="flex bg-gray-100 p-1 rounded-lg mb-4">
                            <button
                                onClick={() => setActiveRuleTab('SIMPLE')}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${activeRuleTab === 'SIMPLE' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}
                            >
                                بسيط
                            </button>
                            <button
                                onClick={() => setActiveRuleTab('ADVANCED')}
                                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1 ${activeRuleTab === 'ADVANCED' ? 'bg-white shadow text-violet-600' : 'text-gray-500'}`}
                            >
                                <Zap size={12} fill="currentColor" /> متقدم (Smart)
                            </button>
                        </div>

                        {activeRuleTab === 'SIMPLE' ? (
                            // SIMPLE RULES UI
                            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                                <div className="space-y-2">
                                    <label className="block text-sm font-bold text-gray-700 flex items-center gap-2">
                                        <GitMerge size={14} className="text-gray-400" /> نوع الشرط
                                    </label>
                                    <select
                                        value={node.data.conditionType}
                                        onChange={(e) => onUpdate({ data: { ...node.data, conditionType: e.target.value } })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none bg-white"
                                    >
                                        <option value="DECLINED">إذا رفض العرض (Declined)</option>
                                        <option value="ACCEPTED">إذا قبل العرض (Accepted)</option>
                                    </select>
                                </div>

                                <div className="p-3 bg-blue-50 text-blue-800 text-xs rounded-lg leading-relaxed">
                                    سيتم توجيه العميل عبر المسار <span className="font-bold text-green-600">الأخضر (نعم)</span> إذا تحقق الشرط، وعبر المسار <span className="font-bold text-red-500">الأحمر (لا)</span> إذا لم يتحقق.
                                </div>
                            </div>
                        ) : (
                            // ADVANCED RULES ENGINE UI
                            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2">
                                <div className="p-3 bg-violet-50 text-violet-900 text-xs rounded-lg border border-violet-100 flex gap-2">
                                    <Zap size={16} className="shrink-0 mt-0.5" />
                                    <span>
                                        القواعد الذكية تسمح لك بتغيير مسار العميل بناءً على سلوكه أو بياناته.
                                    </span>
                                </div>

                                {/* Rule 1: Cart Value */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                                        <ShoppingCart size={12} /> قيمة السلة (Initial Cart)
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <select className="w-20 px-2 py-2 border border-gray-200 rounded-lg text-sm bg-white">
                                            <option>أكبر من</option>
                                            <option>أقل من</option>
                                        </select>
                                        <input type="number" placeholder="0" className="w-20 px-2 py-2 border border-gray-200 rounded-lg text-sm" />
                                        <span className="text-sm font-bold text-gray-500">LYD</span>
                                    </div>
                                </div>

                                {/* Rule 2: Country */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                                        <Globe size={12} /> الدولة (GeoIP)
                                    </label>
                                    <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
                                        <option value="">أي دولة</option>
                                        <option value="LY">ليبيا</option>
                                        <option value="SA">السعودية</option>
                                        <option value="AE">الإمارات</option>
                                    </select>
                                </div>

                                {/* Rule 3: Previous Behavior */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                                        <User size={12} /> سلوك سابق
                                    </label>
                                    <div className="flex items-center gap-2 text-sm text-gray-700">
                                        <input type="checkbox" className="rounded border-gray-300 text-violet-600 focus:ring-violet-500" />
                                        <span>عميل VIP (اشترى أكثر من 3 مرات)</span>
                                    </div>
                                </div>

                                <button className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-lg border border-dashed border-gray-300 transition-colors">
                                    + إضافة قاعدة جديدة
                                </button>
                            </div>
                        )}
                    </>
                )}

            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-center">
                <button
                    onClick={onDelete}
                    className="text-red-500 hover:text-red-700 font-bold text-sm flex items-center gap-2 px-4 py-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                    حذف العنصر
                </button>
            </div>
        </div>
    );
};

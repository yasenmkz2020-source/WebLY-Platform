"use client";

import React, { useState } from 'react';
import {
    Settings,
    Save,
    FileDigit,
    Package,
    Check,
    AlertTriangle,
    Trash2,
    Plus,
    CreditCard,
    Tag
} from 'lucide-react';
import AddResourceModal from '../modals/AddResourceModal';

interface Resource {
    id: number | string;
    type: string;
    name: string;
}

interface PricePlan {
    id: number;
    name: string;
    price: string;
}

interface ConfigurationTabProps {
    defaultName: string;
    defaultPath: string;
}

export default function ConfigurationTab({ defaultName, defaultPath }: ConfigurationTabProps) {
    // State
    const [stepName, setStepName] = useState(defaultName);
    const [path, setPath] = useState(defaultPath);
    const [offerType, setOfferType] = useState<'digital' | 'physical'>('digital');
    const [resources, setResources] = useState<Resource[]>([
        { id: 1, type: 'course', name: 'دورة التسويق الرقمي' }
    ]);
    const [pricePlans, setPricePlans] = useState<PricePlan[]>([
        { id: 1, name: 'دفع مرة واحدة', price: '150 د.ل' }
    ]);
    const [affiliate, setAffiliate] = useState({ commission: 30, delay: 30 });
    const [selectedPhysicalProduct, setSelectedPhysicalProduct] = useState('');
    const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);

    // Handlers
    const removeResource = (id: number | string) => {
        setResources(resources.filter(r => r.id !== id));
    };

    const removePlan = (id: number) => {
        setPricePlans(pricePlans.filter(p => p.id !== id));
    };

    const handleAddResource = (resource: { type: string; id: string | number; name: string; accessType?: string }) => {
        const newResource: Resource = {
            id: resource.id,
            type: resource.type,
            name: resource.name
        };
        setResources([...resources, newResource]);
        setIsResourceModalOpen(false);
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2 text-lg">
                        <Settings size={20} className="text-slate-400" />
                        إعدادات المسار
                    </h3>
                </div>

                <div className="p-8 space-y-10">
                    {/* A. Basic Info (Name & Path) */}
                    <div className="space-y-6">
                        <div className="grid md:grid-cols-4 gap-4 items-start">
                            <label className="text-sm font-bold text-slate-700 md:pt-3">
                                اسم الخطوة
                                <span className="block text-xs font-normal text-slate-400 mt-1">الاسم الظاهر في لوحة التحكم</span>
                            </label>
                            <div className="md:col-span-3">
                                <input
                                    type="text"
                                    value={stepName}
                                    onChange={(e) => setStepName(e.target.value)}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-100 focus:border-purple-500 transition-all outline-none text-slate-800"
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-4 gap-4 items-start">
                            <label className="text-sm font-bold text-slate-700 md:pt-3">
                                رابط الصفحة
                                <span className="block text-xs font-normal text-slate-400 mt-1">الرابط المباشر للوصول لهذه الصفحة</span>
                            </label>
                            <div className="md:col-span-3">
                                <div className="flex items-center dir-ltr">
                                    <span className="bg-slate-50 border border-slate-200 border-r-0 px-4 py-2.5 rounded-l-lg text-sm font-medium select-none text-slate-600">
                                        {typeof window !== 'undefined' ? window.location.host : 'yaseen.webly.ly'}/
                                    </span>
                                    <input
                                        type="text"
                                        value={path}
                                        onChange={(e) => setPath(e.target.value)}
                                        className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-r-lg focus:ring-2 focus:ring-purple-100 focus:border-purple-500 transition-all outline-none text-left text-slate-800"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="w-full h-px bg-slate-50"></div>

                    {/* B. Affiliate Settings */}
                    <div>
                        <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-lg">
                            <Tag size={20} className="text-slate-400" />
                            إعدادات التسويق بالعمولة
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">عمولة المسوقين (%)</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={affiliate.commission}
                                        onChange={(e) => setAffiliate({ ...affiliate, commission: Number(e.target.value) })}
                                        className="w-full pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-100 focus:border-purple-500 outline-none text-slate-800"
                                    />
                                    <span className="absolute left-3 top-3 text-slate-400 text-sm font-bold">%</span>
                                </div>
                                <p className="text-xs text-slate-400 mt-1.5">النسبة التي سيحصل عليها المسوق من كل عملية بيع.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">مدة تأخير الدفع (أيام)</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={affiliate.delay}
                                        onChange={(e) => setAffiliate({ ...affiliate, delay: Number(e.target.value) })}
                                        className="w-full pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-100 focus:border-purple-500 outline-none text-slate-800"
                                    />
                                    <span className="absolute left-3 top-3 text-slate-400 text-sm font-bold">يوم</span>
                                </div>
                                <p className="text-xs text-slate-400 mt-1.5">عدد الأيام قبل أن يتمكن المسوق من سحب أرباحه.</p>
                            </div>
                        </div>
                    </div>

                    <div className="w-full h-px bg-slate-50"></div>

                    {/* C. Offer Type Selector */}
                    <div>
                        <h4 className="font-bold text-slate-800 mb-6 text-lg">نوع العرض</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <button
                                onClick={() => setOfferType('digital')}
                                className={`
                                    relative p-6 rounded-xl flex items-center gap-5 transition-all outline-none text-right group
                                    ${offerType === 'digital'
                                        ? 'bg-purple-50/50 ring-2 ring-purple-600'
                                        : 'bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                    }
                                `}
                            >
                                <div className={`
                                    w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors
                                    ${offerType === 'digital' ? 'bg-white shadow-sm text-purple-600' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:shadow-sm'}
                                `}>
                                    <FileDigit size={28} />
                                </div>
                                <div>
                                    <span className={`block font-bold text-lg mb-1 ${offerType === 'digital' ? 'text-purple-700' : 'text-slate-700'}`}>منتج رقمي</span>
                                    <span className="text-sm text-slate-500 leading-relaxed">كورسات، ملفات تحميل، اشتراكات، وخدمات رقمية</span>
                                </div>
                                {offerType === 'digital' && (
                                    <div className="absolute top-4 left-4 w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white shadow-md animate-in zoom-in duration-200">
                                        <Check size={14} strokeWidth={3} />
                                    </div>
                                )}
                            </button>

                            <button
                                onClick={() => setOfferType('physical')}
                                className={`
                                    relative p-6 rounded-xl flex items-center gap-5 transition-all outline-none text-right group
                                    ${offerType === 'physical'
                                        ? 'bg-purple-50/50 ring-2 ring-purple-600'
                                        : 'bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                    }
                                `}
                            >
                                <div className={`
                                    w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors
                                    ${offerType === 'physical' ? 'bg-white shadow-sm text-purple-600' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:shadow-sm'}
                                `}>
                                    <Package size={28} />
                                </div>
                                <div>
                                    <span className={`block font-bold text-lg mb-1 ${offerType === 'physical' ? 'text-purple-700' : 'text-slate-700'}`}>منتج ملموس</span>
                                    <span className="text-sm text-slate-500 leading-relaxed">منتجات يتم شحنها وتتطلب إدارة مخزون وتوصيل</span>
                                </div>
                                {offerType === 'physical' && (
                                    <div className="absolute top-4 left-4 w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white shadow-md animate-in zoom-in duration-200">
                                        <Check size={14} strokeWidth={3} />
                                    </div>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* D. Digital Logic */}
                    {offerType === 'digital' && (
                        <div className="space-y-10 animate-in slide-in-from-top-4 fade-in duration-300">
                            {resources.length === 0 && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-4 text-red-700">
                                    <AlertTriangle size={24} className="shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-bold">تنبيه هام</p>
                                        <p className="text-sm opacity-90 mt-1">الرجاء إضافة مورد واحد على الأقل (ملف، كورس، رابط) ليحصل عليه العميل تلقائياً بعد إتمام عملية الشراء.</p>
                                    </div>
                                </div>
                            )}

                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h4 className="font-bold text-slate-800 text-lg">الموارد (Resources)</h4>
                                </div>
                                <div className="space-y-3">
                                    {resources.length > 0 ? resources.map(resource => (
                                        <div key={resource.id} className="p-3 pl-4 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-between group hover:border-slate-200 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                                                    <FileDigit size={20} />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 mb-0.5">
                                                        <span className="font-bold text-slate-800">{resource.name}</span>
                                                    </div>
                                                    <span className="text-xs font-bold bg-white border border-slate-200 text-slate-500 px-2 py-0.5 rounded-md uppercase tracking-wide">{resource.type}</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => removeResource(resource.id)}
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                title="حذف المورد"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    )) : (
                                        <div className="p-8 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-sm">
                                            لا توجد موارد مضافة حالياً
                                        </div>
                                    )}

                                    <button
                                        onClick={() => setIsResourceModalOpen(true)}
                                        className="w-full py-3 bg-white border border-dashed border-slate-300 hover:border-purple-400 hover:text-purple-600 hover:bg-purple-50/50 text-slate-500 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 mt-4"
                                    >
                                        <Plus size={18} />
                                        إضافة مورد جديد
                                    </button>
                                </div>
                            </div>

                            <div className="w-full h-px bg-slate-50"></div>

                            {/* Price Plans */}
                            <div>
                                <h4 className="font-bold text-slate-800 mb-4 text-lg">خطط الأسعار</h4>
                                <div className="space-y-3">
                                    {pricePlans.map(plan => (
                                        <div key={plan.id} className="p-3 pl-4 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-between group hover:border-slate-200 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-lg bg-green-100/50 text-green-600 border border-green-100 flex items-center justify-center">
                                                    <CreditCard size={20} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{plan.name}</p>
                                                    <p className="text-sm text-green-600 font-bold dir-ltr text-right">{plan.price}</p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => removePlan(plan.id)}
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    ))}

                                    <button className="w-full py-3 bg-white border border-dashed border-slate-300 hover:border-purple-400 hover:text-purple-600 hover:bg-purple-50/50 text-slate-500 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 mt-4">
                                        <Plus size={18} />
                                        إضافة خطة سعر
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* E. Physical Logic */}
                    {offerType === 'physical' && (
                        <div className="animate-in slide-in-from-top-4 fade-in duration-300">
                            <label className="block font-bold text-slate-800 mb-3">اختر المنتج الملموس</label>
                            <select
                                value={selectedPhysicalProduct}
                                onChange={(e) => setSelectedPhysicalProduct(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-100 focus:border-purple-500 outline-none text-slate-800"
                            >
                                <option value="">-- اختر من المخزون --</option>
                                <option value="tshirt">تيشيرت قطني فاخر</option>
                                <option value="mug">كوب حافظ للحرارة</option>
                            </select>
                            <div className="mt-3 flex items-start gap-2 text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                <Package size={16} className="mt-0.5" />
                                <p>سيتم خصم الكمية من المخزون تلقائياً عند الشراء. يمكنك متابعة المخزون في قسم "المنتجات".</p>
                            </div>
                        </div>
                    )}

                    <div className="w-full h-px bg-slate-50"></div>

                    {/* F. Coupons */}
                    <div>
                        <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-lg">
                            <Tag size={20} className="text-slate-400" />
                            كوبونات الخصم
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">نوع الخصم</label>
                                <select className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-100 focus:border-purple-500 outline-none text-slate-800">
                                    <option value="fixed">مبلغ ثابت (Fixed)</option>
                                    <option value="percentage">نسبة مئوية (%)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">كود الكوبون</label>
                                <input
                                    type="text"
                                    placeholder="مثال: SUMMER2024"
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-100 focus:border-purple-500 outline-none uppercase font-mono text-slate-800 placeholder:text-slate-300"
                                />
                            </div>
                        </div>
                    </div>

                </div>

                {/* Footer Save Button */}
                <div className="px-8 py-5 bg-white border-t border-slate-100 flex justify-end">
                    <button className="flex items-center gap-2 bg-slate-900 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-black transition-all shadow-lg shadow-slate-200 hover:shadow-xl active:scale-95">
                        <Save size={18} />
                        <span>حفظ التغييرات</span>
                    </button>
                </div>
            </div>

            <AddResourceModal
                isOpen={isResourceModalOpen}
                onClose={() => setIsResourceModalOpen(false)}
                onAdd={handleAddResource}
            />
        </div>
    );
}

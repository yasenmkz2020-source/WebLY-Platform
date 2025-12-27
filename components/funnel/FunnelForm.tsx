'use client';

import { useState } from 'react';
import { submitFunnelData } from '@/actions/funnel-submission';
import { Loader2, CheckCircle, AlertCircle, User, Phone, MapPin, FileText, Send } from 'lucide-react';

interface FunnelFormProps {
    funnelId: string;
    ownerId: string;
    type: 'lead' | 'sale';
    title?: string;
}

export default function FunnelForm({ funnelId, ownerId, type, title }: FunnelFormProps) {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: '',
        notes: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.name.trim()) newErrors.name = 'الاسم الكامل مطلوب';
        if (!formData.phone.trim()) newErrors.phone = 'رقم الهاتف مطلوب';
        else if (formData.phone.length < 9) newErrors.phone = 'تأكد من صحة رقم الهاتف';

        if (type === 'sale') {
            if (!formData.address.trim()) newErrors.address = 'العنوان / المدينة مطلوب';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);
        setErrors({}); // Clear previous submit errors

        try {
            // Filter data based on type
            const submissionData: any = {
                name: formData.name,
                phone: formData.phone,
            };
            if (type === 'sale') {
                submissionData.address = formData.address;
                submissionData.notes = formData.notes;
            }

            const result = await submitFunnelData(funnelId, ownerId, type, submissionData);

            if (result.success) {
                setIsSuccess(true);
            } else {
                setErrors({ submit: typeof result.error === 'string' ? result.error : 'حدث خطأ أثناء الإرسال' });
            }
        } catch (e) {
            console.error(e);
            setErrors({ submit: 'خطأ في الاتصال بالخادم' });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="bg-green-50 rounded-2xl p-8 border border-green-100 text-center animate-in fade-in zoom-in duration-300">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle size={32} />
                </div>
                <h3 className="text-xl font-bold text-green-800 mb-2">شكراً لك!</h3>
                <p className="text-green-700">تم استلام طلبك بنجاح، وسنتواصل معك قريباً.</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-lg overflow-hidden w-full max-w-md mx-auto" dir="rtl">
            {/* Header */}
            <div className="bg-slate-50 p-6 border-b border-slate-100 text-center">
                <h3 className="text-xl font-bold text-slate-800">{title || (type === 'sale' ? 'إتمام الطلب' : 'سجل اهتمامك')}</h3>
                <p className="text-sm text-slate-500 mt-1">أدخل بياناتك للتواصل معك.</p>
            </div>

            <div className="p-6 space-y-4">
                {/* Global Error */}
                {errors.submit && (
                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
                        <AlertCircle size={16} />
                        {errors.submit}
                    </div>
                )}

                {/* Name */}
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">الاسم الكامل <span className="text-red-500">*</span></label>
                    <div className="relative">
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className={`w-full pl-4 pr-10 py-3 rounded-xl border outline-none transition-all ${errors.name ? 'border-red-300 focus:ring-2 focus:ring-red-200' : 'border-slate-200 focus:ring-2 focus:ring-purple-600'}`}
                            placeholder="الاسم الثلاثي"
                        />
                        <User className="absolute right-3 top-3 text-slate-400" size={18} />
                    </div>
                    {errors.name && <p className="text-xs text-red-500 mt-1 font-medium">{errors.name}</p>}
                </div>

                {/* Phone */}
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">رقم الهاتف <span className="text-red-500">*</span></label>
                    <div className="relative">
                        <input
                            type="tel"
                            dir="ltr"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className={`w-full pl-4 pr-10 py-3 rounded-xl border outline-none transition-all text-right ${errors.phone ? 'border-red-300 focus:ring-2 focus:ring-red-200' : 'border-slate-200 focus:ring-2 focus:ring-purple-600'}`}
                            placeholder="091 000 0000"
                        />
                        <Phone className="absolute right-3 top-3 text-slate-400" size={18} />
                    </div>
                    {errors.phone && <p className="text-xs text-red-500 mt-1 font-medium">{errors.phone}</p>}
                </div>

                {/* Address (Sale Only) */}
                {type === 'sale' && (
                    <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                        <label className="block text-sm font-bold text-slate-700 mb-1.5">العنوان / المدينة <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <input
                                type="text"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                className={`w-full pl-4 pr-10 py-3 rounded-xl border outline-none transition-all ${errors.address ? 'border-red-300 focus:ring-2 focus:ring-red-200' : 'border-slate-200 focus:ring-2 focus:ring-purple-600'}`}
                                placeholder="مثال: طرابلس، السياحية"
                            />
                            <MapPin className="absolute right-3 top-3 text-slate-400" size={18} />
                        </div>
                        {errors.address && <p className="text-xs text-red-500 mt-1 font-medium">{errors.address}</p>}
                    </div>
                )}

                {/* Notes (Sale Only - Optional) */}
                {type === 'sale' && (
                    <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                        <label className="block text-sm font-bold text-slate-700 mb-1.5">ملاحظات (اختياري)</label>
                        <div className="relative">
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                rows={2}
                                className="w-full pl-4 pr-10 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                                placeholder="أي تفاصيل إضافية..."
                            />
                            <FileText className="absolute right-3 top-3 text-slate-400" size={18} />
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-200 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="animate-spin" size={20} />
                            جاري الإرسال...
                        </>
                    ) : (
                        <>
                            {title || 'إرسال الطلب'}
                            <Send size={18} />
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}

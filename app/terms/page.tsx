import React from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-slate-50 font-[IBM Plex Sans Arabic]" dir="rtl">
            {/* Header */}
            <nav className="bg-white border-b border-slate-200">
                <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="font-bold text-xl text-indigo-900">WebLY</Link>
                    <Link href="/" className="flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition">
                        العودة للرئيسية <ChevronLeft size={16} />
                    </Link>
                </div>
            </nav>

            {/* Content */}
            <main className="max-w-4xl mx-auto py-12 px-6">
                <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xs border border-slate-100">
                    <h1 className="text-3xl font-black text-slate-900 mb-8 pb-4 border-b border-slate-100">الشروط والأحكام</h1>

                    <div className="space-y-8 text-slate-600 leading-relaxed">
                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">1. قبول الشروط</h2>
                            <p>باستخدامك لمنصة WebLY، فإنك توافق على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق على أي جزء منها، يرجى عدم استخدام المنصة.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">2. الحسابات والأمان</h2>
                            <p>أنت مسؤول عن الحفاظ على سرية معلومات حسابك وكلمة المرور. تتحمل المسؤولية الكاملة عن أي نشاط يحدث تحت حسابك.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">3. الاستخدام المسموح به</h2>
                            <p>يجب استخدام المنصة لأغراض قانونية فقط. يمنع استخدام الخدمة في أي نشاط ينتهك القوانين المحلية أو الدولية، أو ينتهك حقوق الآخرين.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">4. الاشتراكات والمدفوعات</h2>
                            <p className="mb-2">الخدمات المدفوعة تخضع للشروط التالية:</p>
                            <ul className="list-disc list-inside space-y-1 mr-4">
                                <li>يتم تجديد الاشتراك تلقائياً ما لم يتم إلغاؤه.</li>
                                <li>الرسوم غير قابلة للاسترداد إلا وفقاً لسياسة الاسترجاع المحددة.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">5. الملكية الفكرية</h2>
                            <p>جميع المحتويات والعلامات التجارية الموجودة على المنصة هي ملك لشركة WebLY أو مرخصيها، ومحمية بموجب قوانين حقوق النشر.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">6. التعديلات</h2>
                            <p>نحتفظ بالحق في تعديل هذه الشروط في أي وقت. سيتم إشعارك بأي تغييرات جوهرية، ويعد استمرارك في استخدام الخدمة موافقة على الشروط المعدلة.</p>
                        </section>
                    </div>

                    <div className="mt-12 pt-8 border-t border-slate-100 text-sm text-slate-400">
                        آخر تحديث: 22 ديسمبر 2025
                    </div>
                </div>
            </main>
        </div>
    );
}

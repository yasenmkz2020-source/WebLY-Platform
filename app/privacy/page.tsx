import React from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function PrivacyPage() {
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
                    <h1 className="text-3xl font-black text-slate-900 mb-8 pb-4 border-b border-slate-100">سياسة الخصوصية</h1>

                    <div className="space-y-8 text-slate-600 leading-relaxed">
                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">1. مقدمة</h2>
                            <p>نحن في WebLY ("نحن"، "الشركة") نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. توضح هذه السياسة كيفية جمعنا واستخدامنا وحمايتنا لمعلوماتك عند استخدامك لمنصتنا.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">2. المعلومات التي نجمعها</h2>
                            <p className="mb-2">قد نجمع الأنواع التالية من المعلومات:</p>
                            <ul className="list-disc list-inside space-y-1 mr-4">
                                <li>المعلومات الشخصية (الاسم، البريد الإلكتروني، رقم الهاتف) عند التسجيل.</li>
                                <li>بيانات الاستخدام (الصفحات التي تزورها، مدة الزيارة).</li>
                                <li>المعلومات التقنية (عنوان IP، نوع المتصفح).</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">3. كيف نستخدم معلوماتك</h2>
                            <p>نستخدم بياناتك لتوفير خدماتنا وتحسينها، وإدارة حسابك، والتواصل معك بشأن التحديثات أو العروض، وضمان أمان المنصة.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">4. ملفات تعريف الارتباط (Cookies)</h2>
                            <p>نستخدم ملفات تعريف الارتباط لتحسين تجربتك على الموقع. يمكنك تعطيلها من إعدادات المتصفح، ولكن قد يؤثر ذلك على عمل بعض الميزات.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-slate-800 mb-3">5. مشاركة البيانات</h2>
                            <p>لا نقوم ببيع بياناتك لأطراف ثالثة. قد نشارك المعلومات مع مقدمي الخدمات الموثوقين الذين يساعدوننا في تشغيل المنصة (مثل معالجة المدفوعات).</p>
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

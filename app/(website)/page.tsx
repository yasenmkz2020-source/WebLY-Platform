"use client";
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Rocket, CheckCircle, Zap, Layout, Users, ChevronLeft, Play, CreditCard, ArrowRight, Menu } from 'lucide-react';

export default function WebsiteHome() {
    return (
        <div className="min-h-screen bg-white font-[IBM Plex Sans Arabic] text-slate-900 selection:bg-indigo-500 selection:text-white overflow-hidden relative">

            {/* Mesh Gradients Background (Revised for subtle look) */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50/80 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-50/80 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/3 pointer-events-none"></div>

            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

                    {/* Right Side: Logo (Systeme style: Logo Left in LTR, Right in RTL) */}
                    <div className="flex items-center gap-2 shrink-0">
                        <Link href="/" className='flex items-center hover:opacity-80 transition-opacity'>
                            <Image src='/logo.png' alt='Webly' width={140} height={44} priority className="h-9 md:h-10 w-auto object-contain" />
                        </Link>
                    </div>

                    {/* Center: Navigation Links */}
                    <div className="hidden md:flex items-center gap-8 font-medium text-slate-600 text-sm">
                        <a href="#features" className="hover:text-indigo-600 transition-colors">المميزات</a>
                        <a href="#pricing" className="hover:text-indigo-600 transition-colors">الأسعار</a>
                        <a href="#testimonials" className="hover:text-indigo-600 transition-colors">آراء العملاء</a>
                    </div>

                    {/* Left Side: Actions */}
                    <div className="flex items-center gap-3">
                        {/* Mobile Menu Icon */}
                        <button className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                            <Menu size={24} />
                        </button>

                        <div className="hidden md:flex items-center gap-3">
                            <Link href="/login" className="text-slate-600 font-medium hover:text-indigo-600 text-sm px-4 py-2 transition-colors">
                                دخول
                            </Link>
                            <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-5 py-2 rounded-full font-bold shadow-lg shadow-indigo-200 transition-all hover:scale-105 active:scale-95">
                                ابدأ مجاناً
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="relative z-10 pt-40 pb-32 text-center max-w-5xl mx-auto px-6">

                {/* Trust Banner - Top */}
                <div className="inline-flex items-center gap-2 bg-white border border-slate-200 px-4 py-1.5 rounded-full text-sm font-bold text-slate-600 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 shadow-sm">
                    <span className="p-1 bg-green-100 text-green-700 rounded-full"><CheckCircle size={12} /></span>
                    يدعم أكثر من +500 رائد أعمال وشركة ناشئة
                </div>

                <h1 className="text-5xl md:text-7xl font-black leading-tight mb-8 text-slate-900 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
                    أنشئ مسارات مبيعاتك<br />
                    <span className="bg-clip-text text-transparent bg-linear-to-r from-indigo-600 to-purple-600">واطلق مشروعك في دقائق.</span>
                </h1>

                <p className="text-xl md:text-2xl text-slate-500 max-w-3xl mx-auto leading-relaxed mb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
                    المنصة الليبية الأولى لبناء صفحات الهبوط وإدارة العملاء دون الحاجة لخبرة تقنية.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
                    <Link href="/signup" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold px-8 py-4 rounded-xl shadow-xl shadow-indigo-500/30 flex items-center justify-center gap-2 transition-all hover:-translate-y-1">
                        ابدأ تجربتك المجانية
                        <ChevronLeft size={20} />
                    </Link>
                    <button className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-bold flex items-center gap-3 w-full sm:w-auto justify-center transition-all hover:shadow-lg">
                        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                            <Play size={14} fill="currentColor" />
                        </div>
                        شاهد كيف تعمل
                    </button>
                </div>

                {/* Dashboard Preview / Key Visual */}
                <div className="mt-20 relative px-4 animate-in fade-in zoom-in duration-1000 delay-500 perspective-1000">
                    <div className="absolute inset-x-0 -top-40 -z-10 h-[500px] bg-linear-to-t from-white via-transparent to-transparent"></div> {/* Fade Bottom of Hero */}

                    {/* 3D Tilted Container Mockup */}
                    <div className="bg-white rounded-2xl border-4 border-slate-100 shadow-2xl shadow-indigo-500/10 rotate-x-12 transform transition-transform duration-700 hover:rotate-x-0 overflow-hidden mx-auto max-w-6xl aspect-[16/10] relative group">
                        {/* Mock Header */}
                        <div className="h-12 bg-slate-50 border-b border-slate-200 flex items-center px-4 gap-2">
                            <div className="flex gap-1.5 ">
                                <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                                <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                            </div>
                        </div>
                        {/* Mock Content Area - Placeholder for Dashboard Screenshot */}
                        <div className="absolute inset-0 top-12 bg-slate-50 flex items-center justify-center">
                            <div className="text-center p-8">
                                <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                    <Layout size={40} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-400">لقطة شاشة لوحة التحكم</h3>
                                <p className="text-slate-400 text-sm">Dashboard Screen Visualization</p>
                            </div>
                        </div>

                        {/* Overlay Gradient */}
                        <div className="absolute inset-0 bg-linear-to-t from-white/20 to-transparent pointer-events-none mix-blend-overlay"></div>
                    </div>
                </div>
            </header>

            {/* Social Proof Section */}
            <section className="py-12 bg-slate-50 border-y border-slate-200">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <p className="text-sm font-bold text-slate-400 mb-8 tracking-wider">يستخدمه أكثر من 500 مسوق في ليبيا</p>
                    <div className="flex flex-wrap justify-center items-center gap-12 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                        {/* Dummy Logo Placeholders */}
                        <div className="h-8 font-black text-2xl text-slate-800 flex items-center gap-2"><div className="w-6 h-6 bg-slate-800 rounded"></div>Alpha</div>
                        <div className="h-8 font-black text-2xl text-slate-800 flex items-center gap-2"><div className="w-6 h-6 bg-slate-800 rounded-full"></div>Vertex</div>
                        <div className="h-8 font-black text-2xl text-slate-800 flex items-center gap-2"><div className="w-6 h-6 bg-slate-800 rotate-45 rounded-sm"></div>Elevate</div>
                        <div className="h-8 font-black text-2xl text-slate-800 flex items-center gap-2"><div className="w-6 h-6 bg-slate-800 rounded-tr-xl"></div>Nova</div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 relative overflow-hidden bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16 max-w-2xl mx-auto">
                        <span className="text-indigo-600 font-bold tracking-wide uppercase text-sm mb-2 block">لماذا ويبلي؟</span>
                        <h2 className="text-4xl font-bold mb-4 text-slate-900">كل ما تحتاجه للنجاح في مكان واحد</h2>
                        <p className="text-xl text-slate-500">تخلص من تشتت الأدوات المتعددة وركز على نمو عملك.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Feature 1 */}
                        <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-2 transition-all duration-300 group">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                                <Layout size={28} />
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-slate-900">بناء صفحات الهبوط</h3>
                            <p className="text-slate-500 leading-relaxed">
                                صمم صفحات هبوط احترافية ومسارات مبيعات عالية التحويل باستخدام محرر السحب والإفلات البسيط. لا يتطلب أي كود.
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-purple-500/10 hover:-translate-y-2 transition-all duration-300 group">
                            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-6 group-hover:bg-purple-600 group-hover:text-white transition-colors duration-300">
                                <Users size={28} />
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-slate-900">نظام التسويق بالعمولة</h3>
                            <p className="text-slate-500 leading-relaxed">
                                أنشئ جيشاً من المسوقين لتسويق منتجاتك. تتبع المبيعات، العمولات، والأداء بكل دقة وشفافية.
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-2 transition-all duration-300 group">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                                <CreditCard size={28} />
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-slate-900">دفع إلكتروني محلي</h3>
                            <p className="text-slate-500 leading-relaxed">
                                استقبل مدفوعاتك بسهولة من خلال بوابات الدفع المحلية والعالمية. دعم كامل للدينار الليبي والبطاقات المصرفية.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer Simple */}
            <footer className="py-12 border-t border-slate-100 bg-slate-50">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-slate-500 text-sm">
                    <p>© 2025 WebLY Platform. جميع الحقوق محفوظة.</p>
                    <div className="flex gap-6 mt-4 md:mt-0">
                        <a href="#" className="hover:text-indigo-600">الشروط والأحكام</a>
                        <a href="#" className="hover:text-indigo-600">سياسة الخصوصية</a>
                        <a href="#" className="hover:text-indigo-600">تواصل معنا</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

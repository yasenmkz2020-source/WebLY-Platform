"use client";
import React from 'react';
import Link from 'next/link';

import { Rocket, CheckCircle, Zap, Layout, Users, ChevronLeft, Play, CreditCard, ArrowRight, Menu, Facebook, Instagram, Linkedin } from 'lucide-react';
import PricingSection from '@/components/landing/PricingSection';
import SocialProofToast from '@/components/landing/SocialProofToast';

export default function Home() {
    return (
        <div className="flex flex-col bg-white font-[IBM Plex Sans Arabic] text-slate-900 selection:bg-indigo-500 selection:text-white relative">

            {/* Mesh Gradients Background (Revised for subtle look) */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50/80 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-50/80 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/3 pointer-events-none"></div>

            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-xl shadow-slate-200 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    { /* ... unchanged ... */}
                    {/* Right Side: Logo (Systeme style: Logo Left in LTR, Right in RTL) */}
                    <div className="flex items-center gap-2 shrink-0">
                        <Link href="/" className='flex items-center hover:opacity-80 transition-opacity'>
                            <img src="/logo.png" alt="Webly Logo" width="150" height="50" className="h-9 md:h-10 w-auto object-contain" />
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
            <header className="relative z-10 pt-40 pb-32 text-center max-w-5xl mx-auto px-6 overflow-hidden">

                {/* Trust Banner - Top */}
                <div className="inline-flex items-center gap-2 bg-white border border-slate-200 px-4 py-1.5 rounded-full text-sm font-bold text-slate-600 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 shadow-sm">
                    <span className="p-1 bg-green-100 text-green-700 rounded-full"><CheckCircle size={12} /></span>
                    يدعم أكثر من +500 رائد أعمال وشركة ناشئة
                </div>

                <h1 className="text-5xl md:text-7xl font-black leading-tight mb-8 text-slate-900 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
                    حول تجارتك إلى<br />
                    <span className="bg-clip-text text-transparent bg-linear-to-r from-indigo-600 to-purple-600">نظام آلي يعمل من أجلك.</span>
                </h1>

                <p className="text-xl md:text-2xl text-slate-500 max-w-3xl mx-auto leading-relaxed mb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
                    أنشئ موقعك بنفسك باستخدام تقنية <span className="text-slate-900 font-bold">السحب والإفلات</span> واختر من مكتبة <span className="text-slate-900 font-bold">القوالب الجاهزة</span>.<br className="hidden md:block" /> صمم <span className="text-slate-900 font-bold">مسارات بيع</span> (Sales Funnels) احترافية وضاعف أرباحك.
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
                    <div className="relative mx-auto max-w-5xl mt-12 perspective-[2000px]">

                        {/* 1. The Purple Glow Behind (Atmosphere) */}
                        <div className="absolute -inset-1 bg-linear-to-r from-indigo-500 to-purple-600 rounded-3xl blur-lg opacity-40 animate-pulse"></div>

                        {/* 2. The Image Container (The 3D Glass Slab) */}
                        <div className="relative rounded-2xl bg-gray-900/5 ring-1 ring-inset ring-gray-900/10 lg:rounded-3xl transform rotate-x-6 -rotate-y-2 hover:rotate-0 transition-transform duration-700 ease-out">
                            <img
                                src="/dashboard-mockup.png"
                                alt="Webly Dashboard"
                                width="1200"
                                height="675"
                                className="relative z-10 rounded-xl shadow-2xl w-full h-auto block"
                            />
                        </div>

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
            <section id="features" className="py-24 relative overflow-hidden bg-white scroll-mt-32">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16 max-w-2xl mx-auto">
                        <span className="text-indigo-600 font-bold tracking-wide uppercase text-sm mb-2 block">لماذا ويبلي؟</span>
                        <h2 className="text-4xl font-bold mb-4 text-slate-900">كل ما تحتاجه للنجاح في مكان واحد</h2>
                        <p className="text-xl text-slate-500">تخلص من تشتت الأدوات المتعددة وركز على نمو عملك.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Feature 1 */}
                        <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/60 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-2 transition-all duration-300 group">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                                <Layout size={28} />
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-slate-900">بناء صفحات الهبوط</h3>
                            <p className="text-slate-500 leading-relaxed">
                                صمم صفحات هبوط احترافية ومسارات مبيعات عالية التحويل باستخدام محرر السحب والإفلات البسيط. لا يتطلب أي كود.
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/60 hover:shadow-2xl hover:shadow-purple-500/10 hover:-translate-y-2 transition-all duration-300 group">
                            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-6 group-hover:bg-purple-600 group-hover:text-white transition-colors duration-300">
                                <Users size={28} />
                            </div>
                            <h3 className="text-2xl font-bold mb-3 text-slate-900">نظام التسويق بالعمولة</h3>
                            <p className="text-slate-500 leading-relaxed">
                                أنشئ جيشاً من المسوقين لتسويق منتجاتك. تتبع المبيعات، العمولات، والأداء بكل دقة وشفافية.
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/60 hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-2 transition-all duration-300 group">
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

            {/* Pricing Section */}
            <div id="pricing">
                <PricingSection />
            </div>

            {/* Footer Professional - Final Fix */}
            <footer className="w-full bg-slate-100 border-t border-slate-300 pt-16 pb-8 mt-auto">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-8 text-right">

                        {/* Col 1: Brand & Slogan */}
                        <div className="col-span-1 md:col-span-1">
                            <div className="flex items-center gap-2 mb-4">
                                <img src="/logo.png" alt="Webly Logo" width="150" height="50" className="h-8 w-auto opacity-90" />
                            </div>
                            <p className="text-gray-500 leading-relaxed mb-6 text-sm">
                                منصتك الأولى لبناء مسارات البيع، إدارة العملاء، واستلام المدفوعات في ليبيا.
                            </p>
                            {/* Social Icons (Placeholders) */}
                            <div className="flex gap-4 opacity-60">
                                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 hover:bg-indigo-600 hover:text-white transition cursor-pointer">
                                    <Facebook className="w-5 h-5" />
                                </div>
                                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 hover:bg-indigo-600 hover:text-white transition cursor-pointer">
                                    <Instagram className="w-5 h-5" />
                                </div>
                                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 hover:bg-indigo-600 hover:text-white transition cursor-pointer">
                                    <Linkedin className="w-5 h-5" />
                                </div>
                            </div>
                        </div>

                        {/* Col 2: Product */}
                        <div>
                            <h3 className="font-bold text-gray-900 mb-4">المنتج</h3>
                            <ul className="space-y-3 text-gray-600 text-sm">
                                <li><a href="#features" className="hover:text-indigo-600 transition">المميزات</a></li>
                                <li><a href="/upgrade" className="hover:text-indigo-600 transition">الأسعار</a></li>
                                <li><a href="/coming-soon" className="hover:text-indigo-600 transition">القوالب</a></li>
                            </ul>
                        </div>

                        {/* Col 3: Resources */}
                        <div>
                            <h3 className="font-bold text-gray-900 mb-4">المصادر</h3>
                            <ul className="space-y-3 text-gray-600 text-sm">
                                <li><a href="/coming-soon" className="hover:text-indigo-600 transition">المدونة</a></li>
                                <li><a href="/coming-soon" className="hover:text-indigo-600 transition">مجتمع المسوقين</a></li>
                                <li><a href="/coming-soon" className="hover:text-indigo-600 transition">مركز المساعدة</a></li>
                            </ul>
                        </div>

                        {/* Col 4: Legal */}
                        <div>
                            <h3 className="font-bold text-gray-900 mb-4">قانوني</h3>
                            <ul className="space-y-3 text-gray-600 text-sm">
                                <li><a href="/terms" className="hover:text-indigo-600 transition">الشروط والأحكام</a></li>
                                <li><a href="/privacy" className="hover:text-indigo-600 transition">سياسة الخصوصية</a></li>
                            </ul>
                        </div>
                    </div>

                    {/* Copyright Section */}
                    <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                        {/* Arabic on Right (Start in RTL) */}
                        <span className="text-sm text-gray-500 order-1 md:order-1">
                            صنع بكل ❤️ في ليبيا
                        </span>

                        {/* English on Left (End in RTL) */}
                        <span className="text-sm text-gray-500 order-2 md:order-2" dir="ltr">
                            © 2025 Webly Platform
                        </span>
                    </div>
                </div>
            </footer>
            <SocialProofToast />
        </div>
    );
}

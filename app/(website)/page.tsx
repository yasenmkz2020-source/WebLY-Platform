import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Rocket, CheckCircle, Zap, Layout, Users, ChevronLeft, Play } from 'lucide-react';

export default function WebsiteHome() {
    redirect('/dashboard');
    return (
        <div className="min-h-screen bg-white font-[IBM Plex Sans Arabic] text-slate-900 selection:bg-purple-500 selection:text-white overflow-hidden relative">

            {/* Mesh Gradients Background */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-200/50 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-100/60 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/3 pointer-events-none"></div>

            {/* Navbar */}
            <nav className="relative z-50 max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-violet-500/20">
                        <Rocket size={20} fill="currentColor" />
                    </div>
                    <span className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-700 to-indigo-900">
                        WebLY
                    </span>
                </div>

                <div className="hidden md:flex items-center gap-8 font-medium text-slate-600">
                    <a href="#features" className="hover:text-violet-600 transition-colors">المميزات</a>
                    <a href="#pricing" className="hover:text-violet-600 transition-colors">الأسعار</a>
                    <a href="#testimonials" className="hover:text-violet-600 transition-colors">آراء العملاء</a>
                </div>

                <div className="flex items-center gap-4">
                    <Link href="/login" className="text-slate-600 font-bold hover:text-violet-600 px-4 py-2 transition-colors">
                        دخول
                    </Link>
                    <Link href="/signup" className="bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-slate-500/20 hover:shadow-slate-500/40 transition-all hover:-translate-y-0.5 active:scale-95">
                        ابدأ مجاناً
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="relative z-10 pt-16 pb-32 text-center max-w-5xl mx-auto px-6">

                {/* Trust Banner - Top */}
                <div className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-md border border-slate-200 px-4 py-1.5 rounded-full text-sm font-bold text-slate-600 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <span className="p-1 bg-green-100 text-green-700 rounded-full"><CheckCircle size={12} /></span>
                    يدعم أكثر من +500 رائد أعمال وشركة ناشئة
                </div>

                <h1 className="text-5xl md:text-7xl font-black leading-tight mb-8 bg-clip-text text-transparent bg-gradient-to-b from-slate-900 to-slate-700 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
                    توقف عن استئجار الأدوات.<br />
                    <span className="text-violet-600">ابدأ بامتلاك نظامك المتكامل.</span>
                </h1>

                <p className="text-xl md:text-2xl text-slate-500 max-w-3xl mx-auto leading-relaxed mb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
                    المنصة العربية الأولى التي تجمع بين بناء الأقماع، الأتمتة، والـ CRM في مكان واحد.
                    استبدل 5 أدوات بمنصة واحدة قوية.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
                    <Link href="/signup" className="btn-primary w-full sm:w-auto text-lg px-8 py-4 flex items-center justify-center gap-2 group">
                        جرب ويبلي مجاناً
                        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    </Link>
                    <button className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-bold flex items-center gap-3 w-full sm:w-auto justify-center transition-all hover:shadow-lg">
                        <div className="w-8 h-8 bg-violet-100 rounded-full flex items-center justify-center text-violet-600">
                            <Play size={14} fill="currentColor" />
                        </div>
                        شاهد كيف تعمل
                    </button>
                </div>

                {/* Dashboard Preview / Floating UI */}
                <div className="mt-20 relative animate-in fade-in zoom-in duration-1000 delay-500">
                    <div className="absolute inset-x-0 -top-40 -z-10 h-[500px] bg-gradient-to-t from-white via-transparent to-transparent"></div> {/* Fade Bottom of Hero */}

                    <div className="glass-panel p-2 rounded-3xl max-w-5xl mx-auto border-4 border-white/50 shadow-2xl shadow-violet-500/10 rotate-1 hover:rotate-0 transition-transform duration-700">
                        {/* Mock UI Header */}
                        <div className="h-10 bg-slate-50 rounded-t-2xl border-b border-slate-100 flex items-center px-4 gap-2">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                            </div>
                            <div className="flex-1 text-center text-xs text-slate-400 font-mono">webly.ly/dashboard</div>
                        </div>
                        {/* Mock UI Content Placeholder */}
                        <div className="bg-slate-50/50 aspect-[16/9] rounded-b-2xl flex items-center justify-center relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-tr from-violet-50/50 via-indigo-50/50 to-white/50"></div>
                            <div className="text-center relative z-10">
                                <div className="w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center mx-auto mb-6 text-violet-600 animate-bounce">
                                    <Zap size={48} fill="currentColor" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-800">بيئة عمل متكاملة</h3>
                                <p className="text-slate-500">كل ما تحتاجه للنجاح في مكان واحد</p>
                            </div>
                        </div>
                    </div>

                    {/* Checkmarks Floating */}
                    <div className="absolute -left-4 top-1/3 glass-card p-4 rounded-xl flex items-center gap-3 animate-pulse-slow hidden md:flex">
                        <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                            <CheckCircle size={20} />
                        </div>
                        <div>
                            <div className="font-bold text-sm">مبيعات جديدة</div>
                            <div className="text-xs text-slate-500">منذ 5 دقيقة</div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Features Glassmorphism Section */}
            <section id="features" className="py-24 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold mb-4 text-slate-900">أدوات قوية. تصميم بسيط.</h2>
                        <p className="text-xl text-slate-500">لقد أعدنا تصميم كل أداة لتكون بديهية وجميلة.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { title: "باني الأقماع", desc: "سحب وإفلات بسيط لبناء صفحات هبوط عالية التحويل.", icon: Layout, color: "violet" },
                            { title: "التسويق عبر البريد", desc: "أتمتة كاملة لرسائل البريد والمتابعة مع العملاء.", icon: Rocket, color: "blue" },
                            { title: "CRM ذكي", desc: "تتبع كل تفاعل مع عملائك وقم بزيادة ولاءهم.", icon: Users, color: "emerald" }
                        ].map((feature, i) => (
                            <div key={i} className="glass-card p-8 rounded-3xl hover:-translate-y-2 group">
                                <div className={`w-14 h-14 rounded-2xl bg-${feature.color}-100 text-${feature.color}-600 flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                                    <feature.icon size={28} />
                                </div>
                                <h3 className="text-2xl font-bold mb-3 text-slate-800">{feature.title}</h3>
                                <p className="text-slate-500 leading-relaxed">
                                    {feature.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}

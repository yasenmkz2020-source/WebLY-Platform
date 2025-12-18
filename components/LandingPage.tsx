import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Check, Zap, BarChart3, Layout, MousePointer2,
  Menu, X, ChevronDown, ChevronUp, Star, Shield, Users, Layers, ArrowRight
} from 'lucide-react';
import { StatusIndicator } from './StatusIndicator';

interface LandingPageProps {
  onStart: () => void;
  onLogin: () => void;
}

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

export const LandingPage: React.FC<LandingPageProps> = ({ onStart, onLogin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState<number | null>(0);
  const [pricingPeriod, setPricingPeriod] = useState<'annual' | 'monthly'>('annual');

  const toggleAccordion = (index: number) => {
    setActiveAccordion(activeAccordion === index ? null : index);
  };

  return (
    <div className="font-[Cairo] text-gray-900 bg-white selection:bg-fuchsia-100 selection:text-violet-900 overflow-x-hidden" dir="rtl">

      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-violet-900 cursor-pointer" onClick={() => window.scrollTo(0, 0)}>
            <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-fuchsia-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-violet-200">
              <Layers size={18} />
            </div>
            FunnelAI
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
            <a href="#features" className="hover:text-violet-600 transition-colors">المميزات</a>
            <a href="#how-it-works" className="hover:text-violet-600 transition-colors">كيف يعمل</a>
            <a href="#templates" className="hover:text-violet-600 transition-colors">القوالب</a>
            <a href="#pricing" className="hover:text-violet-600 transition-colors">الأسعار</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button onClick={onLogin} className="text-sm font-semibold text-gray-600 hover:text-violet-600 transition-colors">
              تسجيل الدخول
            </button>
            <button
              onClick={onStart}
              className="px-5 py-2.5 bg-violet-600 text-white text-sm font-semibold rounded-lg hover:bg-violet-700 transition-all shadow-lg shadow-violet-200 hover:shadow-violet-300 hover:-translate-y-0.5 active:translate-y-0"
            >
              ابدأ مجاناً
            </button>
          </div>

          {/* Mobile Toggle */}
          <button className="md:hidden text-gray-600" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-gray-100 overflow-hidden"
            >
              <div className="flex flex-col p-6 space-y-4 font-medium text-gray-600">
                <a href="#features" onClick={() => setMobileMenuOpen(false)}>المميزات</a>
                <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>كيف يعمل</a>
                <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>الأسعار</a>
                <button onClick={() => { setMobileMenuOpen(false); onLogin(); }} className="text-right">تسجيل الدخول</button>
                <div className="h-px bg-gray-100 my-2"></div>
                <button onClick={() => { setMobileMenuOpen(false); onStart(); }} className="w-full py-3 bg-violet-600 text-white rounded-lg font-bold">
                  ابدأ مجاناً
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* --- HERO SECTION --- */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-fuchsia-200 rounded-full blur-[100px] opacity-30 animate-pulse"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-violet-200 rounded-full blur-[100px] opacity-30"></div>
          <div className="absolute top-[20%] left-[20%] w-[300px] h-[300px] bg-blue-200 rounded-full blur-[80px] opacity-20"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center lg:text-right"
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 border border-violet-100 text-violet-700 text-xs font-bold uppercase tracking-wider mb-6">
              <span className="flex h-2 w-2 rounded-full bg-fuchsia-500 animate-pulse"></span>
              الإصدار v2.0 متاح الآن
            </motion.div>

            <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 leading-[1.1] mb-6 tracking-tight">
              أنشئ أقماع مبيعات <span className="text-transparent bg-clip-text bg-gradient-to-l from-violet-600 to-fuchsia-500">احترافية</span> في ثوانٍ.
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-xl text-gray-500 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
              توقف عن المعاناة مع الأدوات المعقدة. دع الذكاء الاصطناعي يكتب المحتوى، يصمم الصفحة، ويحسن عملية الدفع فوراً.
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <button
                onClick={onStart}
                className="w-full sm:w-auto px-8 py-4 bg-violet-600 text-white text-lg font-bold rounded-xl hover:bg-violet-700 transition-all shadow-xl shadow-violet-200 hover:shadow-violet-300 hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                أنشئ قمعك الآن <ArrowLeft size={20} />
              </button>
              <button className="w-full sm:w-auto px-8 py-4 bg-white text-gray-700 font-bold rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-violet-50 transition-all flex items-center justify-center gap-2">
                <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center text-violet-600">
                  <div className="w-0 h-0 border-t-[4px] border-t-transparent border-r-[6px] border-r-current border-b-[4px] border-b-transparent mr-0.5"></div>
                </div>
                شاهد العرض
              </button>
            </motion.div>

            <motion.div variants={fadeInUp} className="mt-8 flex items-center justify-center lg:justify-start gap-6 text-sm text-gray-500 font-medium">
              <span className="flex items-center gap-1"><Check size={16} className="text-green-500" /> لا حاجة لبطاقة ائتمان</span>
              <span className="flex items-center gap-1"><Check size={16} className="text-green-500" /> تجربة مجانية 14 يوم</span>
            </motion.div>
          </motion.div>

          {/* Hero Visual */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative z-10 bg-white rounded-2xl shadow-2xl shadow-violet-900/10 border border-gray-100 overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-500">
              <div className="bg-gray-50 border-b border-gray-100 p-4 flex items-center gap-2" dir="ltr">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <div className="bg-white px-3 py-1 rounded-md text-xs text-gray-400 flex-1 text-center shadow-sm">ai-funnel-builder.com/preview</div>
              </div>
              <div className="aspect-[4/3] bg-gray-50 relative p-6">
                {/* Abstract UI representation */}
                <div className="space-y-4">
                  <div className="h-32 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl shadow-lg flex items-center justify-center text-white/50 text-4xl font-bold opacity-80">القسم الرئيسي</div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="h-24 bg-white rounded-lg shadow-sm"></div>
                    <div className="h-24 bg-white rounded-lg shadow-sm"></div>
                    <div className="h-24 bg-white rounded-lg shadow-sm"></div>
                  </div>
                  <div className="h-12 bg-gray-900 rounded-lg shadow-sm w-1/3 mx-auto"></div>
                </div>

                {/* Floating Elements */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-20 left-10 bg-white p-4 rounded-lg shadow-xl border border-gray-100 z-20 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <Users size={20} />
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500 font-bold uppercase">عميل جديد</div>
                    <div className="font-bold text-gray-900">سارة انضمت للتو</div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 15, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-20 right-10 bg-white p-4 rounded-lg shadow-xl border border-gray-100 z-20 text-right"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="text-xs font-bold text-gray-500">معدل التحويل</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900">12.4% <span className="text-green-500 text-sm me-1">↑ 2.1%</span></div>
                  <div className="w-32 h-1 bg-gray-100 rounded-full mt-2 overflow-hidden">
                    <div className="w-2/3 h-full bg-green-500 rounded-full"></div>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* --- FEATURES --- */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-sm font-bold text-fuchsia-600 uppercase tracking-widest mb-3">المميزات الأساسية</h2>
            <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">كل ما تحتاجه للبيع عبر الإنترنت.</h3>
            <p className="text-xl text-gray-500 font-light">جمعنا لك قوة منشئ صفحات الهبوط، وعربة التسوق، وكاتب المحتوى الذكي في مكان واحد.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: <Zap size={24} />, title: "كاتب محتوى ذكي", desc: "أنشئ عناوين وفوائد ورسائل بيعية تحول الزوار إلى عملاء فوراً." },
              { icon: <Layout size={24} />, title: "أقماع بضغطة زر", desc: "اختر من قوالب مجربة أو دع الذكاء الاصطناعي يبني لك تصميماً مخصصاً." },
              { icon: <MousePointer2 size={24} />, title: "صفحات دفع احترافية", desc: "نماذج طلب محسنة مع عروض إضافية (Bump Offers) مدمجة تلقائياً." },
              { icon: <BarChart3 size={24} />, title: "تحليلات فورية", desc: "تتبع المشاهدات والتحويلات والأرباح دون إعدادات معقدة." },
              { icon: <Shield size={24} />, title: "دفع آمن ومحمي", desc: "تكامل سلس مع Stripe و PayPal. شهادة SSL مضمنة تلقائياً." },
              { icon: <Users size={24} />, title: "اختبارات A/B", desc: "دع الذكاء الاصطناعي يقترح تحسينات على المحتوى والتصميم لزيادة المبيعات." },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:border-violet-100 hover:bg-white hover:shadow-xl hover:shadow-violet-900/5 transition-all group"
              >
                <div className="w-12 h-12 bg-white rounded-lg border border-gray-200 shadow-sm flex items-center justify-center text-gray-600 mb-6 group-hover:bg-violet-600 group-hover:text-white group-hover:border-violet-600 transition-colors">
                  {feature.icon}
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h4>
                <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section id="how-it-works" className="py-24 bg-gray-900 text-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#8b5cf6_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">من الفكرة إلى الأرباح في 3 خطوات</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connector Line */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gray-800 z-0"></div>

            {[
              { step: "01", title: "صف منتجك", desc: "أدخل اسم المنتج، السعر، ووصفاً قصيراً." },
              { step: "02", title: "الذكاء الاصطناعي", desc: "يقوم محركنا بكتابة المحتوى، وبناء التصميم، وإعداد صفحة الدفع." },
              { step: "03", title: "انشر واربح", desc: "انشر فوراً على نطاق مخصص وابدأ في استقبال المدفوعات." }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.2 }}
                className="relative z-10 text-center"
              >
                <div className="w-24 h-24 mx-auto bg-gray-800 rounded-full border-4 border-gray-900 flex items-center justify-center text-3xl font-bold text-fuchsia-400 mb-8 shadow-xl shadow-fuchsia-900/20">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold mb-4">{item.title}</h3>
                <p className="text-gray-400 max-w-xs mx-auto">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- COMPARISON SECTION --- */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">لماذا تختار WebLY؟</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">شاهد الفرق بنفسك. ودّع التشتت والتكاليف الباهظة، واستقبل البساطة والنتائج.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto">
            {/* Left Column: Old Way */}
            <div className="bg-gray-50 border border-gray-200 rounded-3xl p-8 lg:p-10 flex flex-col">
              <div className="text-center mb-10">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">التكلفة بدون ويبلي (WebLY)</h3>
                <p className="text-gray-500">أدوات عديدة، ووقت, وجهد عالي..</p>
              </div>

              <ul className="space-y-6 flex-1 mb-10">
                {[
                  { item: "منشئ صفحات هبوط (Landing Page) منفصل", cost: "20-40 دولار/شهر" },
                  { item: "منصة مدفوعات (Payment Gateway) منفصلة", cost: "رسوم معاملات + اشتراك شهري" },
                  { item: "أدوات بريد إالكتروني وتسويق (Email/Automation)", cost: "15-50 دولار/شهر" },
                  { item: "مصمم أو مبرمج للتكامل والتخصيص", cost: "600-5,000 دينار (للموقع الواحد)" },
                  { item: "منصة استضافة وربط النطاق", cost: "10-30 دولار/شهر" },
                  { item: "تحليلات مشتتة عبر منصات متعددة", cost: "تضييع للوقت، صورة غير واضحة" },
                ].map((point, idx) => (
                  <li key={idx} className="flex items-start gap-4 text-gray-700">
                    <div className="min-w-6 mt-1 flex justify-center">
                      <X className="text-red-500" size={24} />
                    </div>
                    <div>
                      <div className="font-bold">{point.item}</div>
                      <div className="text-sm text-red-500 font-medium">{point.cost}</div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="pt-8 border-t border-gray-200 text-center">
                <div className="text-sm text-gray-500 mb-2">التكلفة الشهرية الإجمالية التقريبية</div>
                <div className="text-3xl font-extrabold text-gray-800">١٠٠+ دولار <span className="text-xl font-normal text-gray-500">+ وقت وجهد هائل</span></div>
              </div>
            </div>

            {/* Right Column: WebLY Way */}
            <div className="bg-gradient-to-br from-violet-900 to-fuchsia-900 text-white rounded-3xl p-8 lg:p-10 flex flex-col relative overflow-hidden shadow-2xl shadow-violet-900/20 transform lg:scale-105 z-10">
              {/* Background Glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-500 rounded-full blur-[100px] opacity-20 pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-500 rounded-full blur-[100px] opacity-20 pointer-events-none"></div>

              <div className="text-center mb-10 relative z-10">
                <div className="inline-block bg-white/20 backdrop-blur-sm px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-white/10">الخيار الأذكى</div>
                <h3 className="text-2xl font-bold mb-2">كل ما تحتاجه مع ويبلي (WebLY)</h3>
                <p className="text-violet-200">منصة واحدة متكاملة، لبناء قمع مبيعات كاملة بسهولة.</p>
              </div>

              <ul className="space-y-6 flex-1 mb-10 relative z-10">
                {[
                  "منشئ قمع المبيعات المتكامل: مُضمن",
                  "بوابة دفع مدمجة وآمنة: مُضمنة",
                  "أدوات البريد الإلكتروني والتسويق والعملاء المتوقعين: مُضمنة",
                  "تحكم كامل في التصميم بدون حاجة لمبرمج: مُضمن",
                  "استضافة موثوقة وإدارة نطاق: مُضمنة",
                  "لوحة تحليلات موحدة وموثوقة: مُضمنة",
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-4">
                    <div className="min-w-6 flex justify-center">
                      <div className="bg-green-500 rounded-full p-1">
                        <Check className="text-white" size={14} strokeWidth={3} />
                      </div>
                    </div>
                    <div className="font-bold text-lg">{item}</div>
                  </li>
                ))}
              </ul>

              <div className="pt-8 border-t border-white/20 text-center relative z-10">
                <div className="text-sm text-violet-200 mb-2">السعر السنوي البسيط والمتفوق</div>
                <div className="text-3xl font-extrabold text-white">تبدأ من 297 دينار ليبي فقط <span className="text-xl font-normal text-violet-200">لكل شيء</span></div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-20 text-center relative z-10">
            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 max-w-2xl mx-auto">لا تضيع وقتك وأموالك. ابدأ ببناء قمع مبيعات يحقق أرباحًا حقيقية.</h3>
            <button onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} className="px-10 py-5 bg-violet-600 text-white text-xl font-bold rounded-2xl hover:bg-violet-700 transition-all shadow-xl shadow-violet-200 hover:shadow-violet-300 hover:-translate-y-1">
              إختر الباقة التي تناسبك
            </button>
          </div>
        </div>
      </section>




      {/* --- PRICING --- */}
      <section id="pricing" className="py-24 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">أسعار تناسب كل مشروع ليبي</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-8">استثمر في أداة تزيد مبيعاتك. ابدأ بالشوية، واكبر كيف ماتبي.</p>

            {/* Toggle */}
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setPricingPeriod('annual')}
                className={`relative px-6 py-2 rounded-full text-sm font-bold transition-all ${pricingPeriod === 'annual' ? 'bg-violet-600 text-white shadow-lg shadow-violet-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
              >
                سنوي (وفر 40% !!)
                {pricingPeriod === 'annual' && (
                  <motion.div layoutId="pricing-active" className="absolute inset-0 bg-violet-600 rounded-full -z-10" />
                )}
              </button>
              <button
                onClick={() => setPricingPeriod('monthly')}
                className={`relative px-6 py-2 rounded-full text-sm font-bold transition-all ${pricingPeriod === 'monthly' ? 'bg-violet-600 text-white shadow-lg shadow-violet-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
              >
                شهري
                {pricingPeriod === 'monthly' && (
                  <motion.div layoutId="pricing-active" className="absolute inset-0 bg-violet-600 rounded-full -z-10" />
                )}
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-start">
            {/* Basic - Start */}
            <div className="p-8 border border-gray-100 rounded-2xl bg-white hover:border-violet-100 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 mb-2">البداية</h3>

              <div className="mb-6">
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-4xl font-bold text-gray-900">{pricingPeriod === 'annual' ? '295' : '39'}</span>
                  <span className="text-lg font-bold text-gray-900">ل.د</span>
                  <span className="text-gray-400 font-medium mb-1">/{pricingPeriod === 'annual' ? 'سنوياً' : 'شهرياً'}</span>
                </div>
                {pricingPeriod === 'annual' ? (
                  <>
                    <div className="inline-block bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-md mb-1">وفر 173 ل.د</div>
                    <p className="text-xs text-gray-500">فقط ≈ 0.8 ل.د في اليوم</p>
                  </>
                ) : (
                  <p className="text-xs text-gray-400">(المعادل: 468 ل.د/سنة)</p>
                )}
              </div>

              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-sm text-gray-600"><Check size={16} className="text-green-500" /> 3 أقماع مبيعات</li>
                <li className="flex items-center gap-3 text-sm text-gray-600"><Check size={16} className="text-green-500" /> تحليلات أساسية</li>
                <li className="flex items-center gap-3 text-sm text-gray-600"><Check size={16} className="text-green-500" /> قوالب قياسية</li>
              </ul>

              <button onClick={onStart} className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-violet-100">ابدأ خطة البداية</button>
            </div>

            {/* Pro - Growth (Recommended) */}
            <div className="p-8 border-2 border-violet-600 rounded-2xl bg-white shadow-xl shadow-violet-900/10 relative transform md:-translate-y-4 z-10">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-lg">الأكثر اختياراً</div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">النمو</h3>

              <div className="mb-6">
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-5xl font-bold text-gray-900">{pricingPeriod === 'annual' ? '497' : '69'}</span>
                  <span className="text-xl font-bold text-gray-900">ل.د</span>
                  <span className="text-gray-400 font-medium mb-1">/{pricingPeriod === 'annual' ? 'سنوياً' : 'شهرياً'}</span>
                </div>
                {pricingPeriod === 'annual' ? (
                  <>
                    <div className="inline-block bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-md mb-1"><Check size={10} className="inline me-1" /> وفر 331 ل.د</div>
                    <p className="text-xs text-gray-500">فقط ≈ 1.3 ل.د في اليوم</p>
                    <p className="text-[10px] text-gray-400 mt-1">بما فيه الاستضافة والدعم</p>
                  </>
                ) : (
                  <p className="text-xs text-gray-400">(المعادل: 828 ل.د/سنة)</p>
                )}
              </div>

              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-sm text-gray-900 font-bold"><Check size={16} className="text-violet-600" /> 10 أقماع مبيعات</li>
                <li className="flex items-center gap-3 text-sm text-gray-900 font-bold"><Check size={16} className="text-violet-600" /> نطاق مخصص (Custom Domain)</li>
                <li className="flex items-center gap-3 text-sm text-gray-600"><Check size={16} className="text-violet-600" /> إزالة شعار المنصة</li>
                <li className="flex items-center gap-3 text-sm text-gray-600"><Check size={16} className="text-violet-600" /> تحليلات متقدمة</li>
              </ul>

              <button onClick={onStart} className="w-full py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:to-fuchsia-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-violet-200 hover:-translate-y-0.5">ابدأ خطة النمو</button>
            </div>

            {/* Enterprise - Pro */}
            <div className="p-8 border border-gray-100 rounded-2xl bg-white hover:border-violet-100 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 mb-2">الاحتراف</h3>

              <div className="mb-6">
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-4xl font-bold text-gray-900">{pricingPeriod === 'annual' ? '995' : '139'}</span>
                  <span className="text-lg font-bold text-gray-900">ل.د</span>
                  <span className="text-gray-400 font-medium mb-1">/{pricingPeriod === 'annual' ? 'سنوياً' : 'شهرياً'}</span>
                </div>
                {pricingPeriod === 'annual' ? (
                  <>
                    <div className="inline-block bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-md mb-1">وفر 673 ل.د</div>
                    <p className="text-xs text-gray-500">فقط ≈ 2.7 ل.د في اليوم</p>
                  </>
                ) : (
                  <p className="text-xs text-gray-400">(المعادل: 1,668 ل.د/سنة)</p>
                )}
              </div>

              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-sm text-gray-600"><Check size={16} className="text-gray-400" /> 50 قمع مبيعات</li>
                <li className="flex items-center gap-3 text-sm text-gray-600"><Check size={16} className="text-gray-400" /> كل مميزات النمو</li>
                <li className="flex items-center gap-3 text-sm text-gray-600"><Check size={16} className="text-gray-400" /> حسابات فريق متعددة</li>
                <li className="flex items-center gap-3 text-sm text-gray-600"><Check size={16} className="text-gray-400" /> دعم ذو أولوية</li>
              </ul>

              <button onClick={onStart} className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-violet-100">ابدأ خطة الاحتراف</button>
            </div>
          </div>

          {/* Trust Elements */}
          <div className="mt-16 pt-8 border-t border-gray-100 text-center">
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-12 text-sm font-medium text-gray-500 mb-6">
              <div className="flex items-center gap-2">
                <Shield size={18} className="text-green-500" /> مدفوعات آمنة محلية
              </div>
              <div className="flex items-center gap-2">
                <Users size={18} className="text-violet-500" /> فريق دعم ليبي
              </div>
              <div className="flex items-center gap-2">
                <Check size={18} className="text-blue-500" /> ضمان استعادة الأموال لمدة 14 يوم
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-gray-600 bg-green-50 inline-block px-4 py-2 rounded-full mx-auto border border-green-100">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              أسئلة؟ تحدث معنا مباشرة على واتساب: <span className="font-bold font-mono" dir="ltr">0917771153</span>
            </div>
          </div>
        </div>
      </section>

      {/* --- TEMPLATES SHOWCASE --- */}
      <section id="templates" className="py-24 bg-gray-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">صممت لزيادة المبيعات</h2>
              <p className="text-xl text-gray-500">اختر من بين قوالب مصممة باحترافية تتكيف مع هوية علامتك التجارية.</p>
            </div>
            <button className="text-violet-600 font-bold hover:text-violet-700 flex items-center gap-2">
              عرض كل القوالب <ArrowLeft size={20} />
            </button>
          </div>

          <div className="flex gap-8 overflow-x-auto pb-12 snap-x px-4 -mx-4 scrollbar-hide">
            {[
              { name: "أعمال نظيف", color: "bg-blue-500", image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=2426" },
              { name: "أزياء عصرية", color: "bg-pink-500", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=2070" },
              { name: "تقنية وساس", color: "bg-indigo-600", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2070" }
            ].map((tmpl, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -10 }}
                className="min-w-[300px] md:min-w-[400px] bg-white rounded-2xl shadow-xl overflow-hidden snap-center group cursor-pointer"
              >
                <div className="h-64 overflow-hidden relative">
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10"></div>
                  <img src={tmpl.image} alt={tmpl.name} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute bottom-4 right-4 z-20 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg text-sm font-bold text-gray-900">
                    {tmpl.name}
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} className="text-yellow-400" fill="currentColor" />)}
                    </div>
                    <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">تحويل عالي</span>
                  </div>
                  <button className="w-full py-3 border border-gray-200 rounded-lg text-gray-600 font-medium hover:bg-gray-50 hover:text-violet-600 transition-colors">معاينة القالب</button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FAQ --- */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">الأسئلة الشائعة</h2>
          <div className="space-y-4">
            {[
              { q: "هل أحتاج لمهارات تصميم؟", a: "لا! الذكاء الاصطناعي يقوم بكل العمل الشاق من أجلك. فقط أدخل اسم منتجك." },
              { q: "هل يمكنني استخدام نطاقي الخاص؟", a: "نعم، في خطة النمو يمكنك ربط نطاقك الخاص بسهولة." },
              { q: "كيف يتم استلام المدفوعات؟", a: "نحن نتكامل مباشرة مع Stripe و PayPal. الأموال تذهب لحسابك مباشرة." },
              { q: "هل هناك عمولة على المبيعات؟", a: "نحن لا نأخذ أي عمولة على مبيعاتك. أنت تحتفظ بـ 100% من أرباحك." }
            ].map((item, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <button
                  onClick={() => toggleAccordion(idx)}
                  className="w-full flex items-center justify-between p-6 text-right font-bold text-gray-800 hover:bg-gray-50 transition-colors"
                >
                  {item.q}
                  {activeAccordion === idx ? <ChevronUp size={20} className="text-violet-600" /> : <ChevronDown size={20} className="text-gray-400" />}
                </button>
                <AnimatePresence>
                  {activeAccordion === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-6 pb-6 text-gray-500 leading-relaxed"
                    >
                      {item.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-gray-900 text-gray-400 py-16 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 font-bold text-2xl text-white mb-6">
              <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-lg flex items-center justify-center text-white">
                <Layers size={18} />
              </div>
              FunnelAI
            </div>
            <p className="max-w-sm mb-6">المنصة الأولى عربياً لبناء أقماع المبيعات باستخدام الذكاء الاصطناعي. ابدأ اليوم وارفع مبيعاتك.</p>
            <div className="flex gap-4">
              {/* Social Icons placeholders */}
              <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-violet-600 transition-colors cursor-pointer text-white">𝕏</div>
              <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-violet-600 transition-colors cursor-pointer text-white">in</div>
              <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-violet-600 transition-colors cursor-pointer text-white">fb</div>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">المنتج</h4>
            <ul className="space-y-4 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">المميزات</a></li>
              <li><a href="#" className="hover:text-white transition-colors">الأسعار</a></li>
              <li><a href="#" className="hover:text-white transition-colors">القوالب</a></li>
              <li><a href="#" className="hover:text-white transition-colors">التحديثات</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">الشركة</h4>
            <ul className="space-y-4 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">عن FunnelAI</a></li>
              <li><a href="#" className="hover:text-white transition-colors">المدونة</a></li>
              <li><a href="#" className="hover:text-white transition-colors">الوظائف</a></li>
              <li><a href="#" className="hover:text-white transition-colors">اتصل بنا</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
          <div className="flex items-center gap-6">
            <p>© 2024 FunnelAI. جميع الحقوق محفوظة.</p>
            <StatusIndicator />
          </div>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white transition-colors">سياسة الخصوصية</a>
            <a href="#" className="hover:text-white transition-colors">شروط الاستخدام</a>
          </div>
        </div>
      </footer>

    </div>
  );
};

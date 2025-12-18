import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, CheckCircle, Sparkles, HelpCircle } from 'lucide-react';

interface OnboardingTourProps {
    onNavigate?: (page: string) => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({ onNavigate }) => {
    const [status, setStatus] = useState<'idle' | 'welcome' | 'tour'>('idle');
    const [currentStep, setCurrentStep] = useState(0);
    const [spotlightStyle, setSpotlightStyle] = useState<React.CSSProperties>({});
    const [tooltipPosition, setTooltipPosition] = useState<React.CSSProperties>({});

    // Canvas ref for full control
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const confettiInstance = useRef<any>(null);

    // Check initial status
    useEffect(() => {
        const completed = localStorage.getItem('webly_onboarding_complete');
        if (!completed) {
            // Small delay to ensure layout is ready
            const timer = setTimeout(() => setStatus('welcome'), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    // Listen for manual tour start via custom event
    useEffect(() => {
        const handleStartTour = () => {
            setStatus('tour');
            setCurrentStep(0);
            if (onNavigate) onNavigate('لوحة التحكم');
        };
        window.addEventListener('webly:start-onboarding', handleStartTour);
        window.addEventListener('webly:start-tour', handleStartTour); // Alias for safety
        return () => {
            window.removeEventListener('webly:start-onboarding', handleStartTour);
            window.removeEventListener('webly:start-tour', handleStartTour);
        };
    }, [onNavigate]);

    const completeOnboarding = () => {
        localStorage.setItem('webly_onboarding_complete', 'true');
        setStatus('idle');
    };

    // Confetti Logic
    useEffect(() => {
        if (status === 'welcome' && canvasRef.current) {
            const confetti = (window as any).confetti;

            if (confetti && !confettiInstance.current) {
                // Initialize custom instance on our specific canvas
                confettiInstance.current = confetti.create(canvasRef.current, {
                    resize: true,
                    useWorker: true
                });
            }

            if (confettiInstance.current) {
                const duration = 3000;
                const end = Date.now() + duration;

                // WebLY Brand Colors + Celebration
                const colors = ['#1e3a8a', '#0d9488', '#fbbf24', '#ffffff', '#8b5cf6'];

                const frame = () => {
                    // Left burst
                    confettiInstance.current({
                        particleCount: 5,
                        angle: 60,
                        spread: 55,
                        origin: { x: 0.1, y: 0.8 },
                        colors: colors
                    });

                    // Right burst
                    confettiInstance.current({
                        particleCount: 5,
                        angle: 120,
                        spread: 55,
                        origin: { x: 0.9, y: 0.8 },
                        colors: colors
                    });

                    if (Date.now() < end) {
                        requestAnimationFrame(frame);
                    }
                };

                frame();
            }
        }

        // Cleanup if status changes away from welcome? 
        // We might want to keep instance but maybe reset?
        // Actually, just firing it is enough.
    }, [status]);

    const steps = [
        {
            id: 'dashboard',
            targetSelector: '[data-tour-target="dashboard"]',
            title: 'لوحة التحكم',
            text: 'مرحباً بك في مركز قيادة أعمالك. هنا ترى نظرة عامة على أدائك.',
            position: 'left',
            action: null
        },
        {
            id: 'funnels',
            targetSelector: '[data-tour-target="nav-funnels"]',
            title: 'قمع المبيعات',
            text: 'من هنا تبدأ رحلتك. اضغط على "قمع المبيعات" لبناء أول قمع مبيعات لك في دقائق.',
            position: 'left',
            action: 'navigate-funnels'
        },
        {
            id: 'create-funnel',
            targetSelector: '[data-tour-target="create-funnel-btn"]',
            title: 'إنشاء قمع',
            text: 'انقر على هذا الزر لفتح نافذة إنشاء القمع، حيث يمكنك اختيار قالب وإطلاق مسار مبيعاتك الجديد.',
            position: 'bottom',
            action: null
        },
        {
            id: 'sales',
            targetSelector: '[data-tour-target="nav-sales"]',
            title: 'تتبع أرباحك',
            text: 'راقب جميع معاملاتك وتحليلاتك المالية في مكان واحد.',
            position: 'left',
            action: 'navigate-sales'
        },
        {
            id: 'market',
            targetSelector: '[data-tour-target="nav-market"]',
            title: 'سوق القوالب',
            text: 'اشترِ قوالب جاهزة أو بعِ تصاميمك المميزة لآلاف المستخدمين.',
            position: 'left',
            action: 'navigate-market'
        },
        {
            id: 'settings',
            targetSelector: '[data-tour-target="nav-settings"]',
            title: 'إعداداتك',
            text: 'من هنا تدير حسابك، فريقك، ومركز المساعدة.',
            position: 'top',
            action: null
        }
    ];

    const updateSpotlight = useCallback(() => {
        if (status !== 'tour') return;

        const step = steps[currentStep];
        // Retry logic for elements that might render late
        const findElement = () => {
            const element = document.querySelector(step.targetSelector);
            if (element) {
                const rect = element.getBoundingClientRect();
                const padding = 8;

                setSpotlightStyle({
                    top: rect.top - padding,
                    left: rect.left - padding,
                    width: rect.width + (padding * 2),
                    height: rect.height + (padding * 2),
                    opacity: 1
                });

                // Calculate Tooltip Position
                let top = rect.bottom + 20;
                let left = rect.left + (rect.width / 2) - 150;

                if (step.position === 'left') {
                    left = rect.left - 330;
                    top = rect.top;
                } else if (step.position === 'top') {
                    top = rect.top - 280;
                    left = rect.left + (rect.width / 2) - 160;
                } else if (step.position === 'bottom') {
                    top = rect.bottom + 20;
                    left = rect.left + (rect.width / 2) - 160;
                }

                // Boundary Checks
                if (left < 20) left = 20;
                if (top < 20) top = 20;

                setTooltipPosition({
                    top,
                    left
                });

                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                // console.warn(`Element ${step.targetSelector} not found`);
            }
        }

        // Try immediately and retry briefly
        findElement();
        setTimeout(findElement, 100);
        setTimeout(findElement, 300);

    }, [currentStep, status]);

    useEffect(() => {
        if (status === 'tour') {
            // Wait for render/transition
            const timer = setTimeout(updateSpotlight, 300);
            window.addEventListener('resize', updateSpotlight);
            return () => {
                window.removeEventListener('resize', updateSpotlight);
                clearTimeout(timer);
            };
        }
    }, [currentStep, status, updateSpotlight]);

    const handleNext = () => {
        const step = steps[currentStep];
        const nextStepIndex = currentStep + 1;

        if (step.action === 'navigate-funnels') {
            if (onNavigate) onNavigate('قمع المبيعات');
            setTimeout(() => setCurrentStep(nextStepIndex), 500);
        } else if (step.action === 'navigate-sales') {
            if (onNavigate) onNavigate('المبيعات');
            setTimeout(() => setCurrentStep(nextStepIndex), 500);
        } else if (step.action === 'navigate-market') {
            if (onNavigate) onNavigate('السوق');
            setTimeout(() => setCurrentStep(nextStepIndex), 500);
        } else {
            if (nextStepIndex < steps.length) {
                setCurrentStep(nextStepIndex);
            } else {
                completeOnboarding();
            }
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    if (status === 'idle') return null;

    return (
        <AnimatePresence>
            {/* WELCOME POPUP */}
            {status === 'welcome' && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm"
                    >
                        {/* Confetti Canvas - Direct child of backdrop, full screen */}
                        <canvas
                            ref={canvasRef}
                            className="fixed inset-0 w-full h-full pointer-events-none"
                            style={{ zIndex: 99999 }} // High z-index but pointer-events-none allows clicks through? 
                        // Wait, if it's INSIDE the backdrop div which is effectively z-0 relative to modal content?
                        // No, backdrop is absolute inset-0.
                        // If I use fixed here inside the absolute, it positions relative to viewport.
                        // The prompt says: "direct child of the modal's backdrop div".
                        // And styles: position: fixed; ...
                        // "z-index: between backdrop and modal".
                        // Modal content is z-10 below.
                        // Let's ensure layering.
                        />
                    </motion.div>

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden relative z-[100000] font-[Cairo] text-center"
                    >
                        {/* Confetti BG Pattern inside modal */}
                        <div className="absolute inset-0 opacity-10 pointer-events-none"
                            style={{ backgroundImage: 'radial-gradient(circle, #8b5cf6 2px, transparent 2.5px)', backgroundSize: '24px 24px' }}
                        />

                        <div className="p-8 relative">
                            <div className="w-20 h-20 bg-violet-100 dark:bg-violet-900/30 rounded-2xl mx-auto flex items-center justify-center mb-6 text-4xl shadow-lg shadow-violet-200 dark:shadow-none animate-bounce">
                                🎉
                            </div>

                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                                مرحباً بك!
                            </h2>

                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-8 whitespace-pre-line">
                                ويبلي هي منصة ليبية تُمكّنك من إنشاء صفحات بيع احترافية وفتح متجرك الإلكتروني خلال دقائق.
                                <br /><br />
                                جاهز لبدء تحقيق المبيعات؟
                            </p>

                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={() => setStatus('tour')}
                                    className="w-full py-3.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold shadow-lg shadow-violet-200 dark:shadow-none transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                                >
                                    🚀 ابدأ الجولة التعريفية
                                </button>
                                <button
                                    onClick={completeOnboarding}
                                    className="w-full py-3 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400 rounded-xl font-bold transition-colors"
                                >
                                    تخطي، أريد الاستكشاف بنفسي
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* TOUR OVERLAY */}
            {status === 'tour' && (
                <div className="fixed inset-0 z-[100] pointer-events-none font-[Cairo]">
                    {/* Backdrop with hole */}
                    <div className="absolute inset-0 bg-gray-900/50 transition-all duration-500"
                        style={{
                            clipPath: `polygon(
                                 0% 0%, 
                                 0% 100%, 
                                 100% 100%, 
                                 100% 0%, 
                                 0% 0%, 
                                 ${spotlightStyle.left}px ${spotlightStyle.top}px, 
                                 ${Number(spotlightStyle.left) + Number(spotlightStyle.width)}px ${spotlightStyle.top}px, 
                                 ${Number(spotlightStyle.left) + Number(spotlightStyle.width)}px ${Number(spotlightStyle.top) + Number(spotlightStyle.height)}px, 
                                 ${spotlightStyle.left}px ${Number(spotlightStyle.top) + Number(spotlightStyle.height)}px, 
                                 ${spotlightStyle.left}px ${spotlightStyle.top}px
                             )`
                        }}
                    />

                    {/* Spotlight Border */}
                    <motion.div
                        initial={false}
                        animate={spotlightStyle as any}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="absolute border-2 border-violet-500 rounded-xl box-content shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] pointer-events-none"
                    />

                    {/* Tooltip */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0, ...tooltipPosition } as any}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className={`absolute w-[320px] pointer-events-auto ${steps[currentStep].id === 'settings' ? 'max-w-[280px]' : ''}`}
                    >
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border border-white/20 relative">
                            {/* Arrow - simplified placement */}

                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-violet-500 bg-violet-50 dark:bg-violet-900/30 px-2 py-1 rounded-lg">
                                    خطوة {currentStep + 1} من {steps.length}
                                </span>
                                <button onClick={completeOnboarding} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
                            </div>

                            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                                {steps[currentStep].title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
                                {steps[currentStep].text}
                            </p>

                            <div className="flex items-center justify-between">
                                <div className="flex gap-2">
                                    {Array.from({ length: steps.length }).map((_, i) => (
                                        <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i === currentStep ? 'bg-violet-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    {currentStep > 0 && (
                                        <button onClick={handleBack} className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-lg">
                                            السابق
                                        </button>
                                    )}
                                    <button
                                        onClick={handleNext}
                                        className="px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-bold shadow-lg shadow-violet-200 dark:shadow-none transition-colors"
                                    >
                                        {currentStep === steps.length - 1 ? 'إنهاء الجولة' : (steps[currentStep].action ? 'الانتقال إلى القسم ›' : 'التالي')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

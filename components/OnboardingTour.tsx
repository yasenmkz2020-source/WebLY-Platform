"use client";
import React, { useEffect, useState } from 'react';

// Steps definition
const TOUR_STEPS = [
    {
        targetId: 'tour-dashboard-title',
        title: 'أهلاً بك في ويبلي!',
        description: 'هذه هي لوحة التحكم الخاصة بك، المركز الرئيسي لإدارة ومتابعة أداء عملك.'
    },
    {
        targetId: 'tour-sales-card',
        title: 'متابعة المبيعات',
        description: 'راقب إجمالي المبيعات، النمو، وأداء متجرك بشكل لحظي ومباشر من هنا.'
    },
    {
        targetId: 'tour-create-funnel-btn',
        title: 'نقطة الانطلاق',
        description: 'عندما تكون مستعداً، اضغط هنا لإنشاء أول قمع مبيعات لك والبدء في تحقيق الأرباح.'
    }
];

interface OnboardingTourProps {
    onNavigate?: (page: string) => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({ onNavigate }) => {
    const [currentStep, setCurrentStep] = useState(-1);
    const [rect, setRect] = useState<DOMRect | null>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [windowHeight, setWindowHeight] = useState(0);

    // Initial check & Event Listener
    useEffect(() => {
        const checkStorage = () => {
            const hasCompleted = localStorage.getItem('webly_onboarding_completed');
            if (!hasCompleted) {
                // Delay start to allow rendering
                const timer = setTimeout(() => {
                    setCurrentStep(0);
                    setIsVisible(true);
                }, 1000);
                return () => clearTimeout(timer);
            }
        };

        checkStorage();
        setWindowHeight(window.innerHeight);

        const handleStartEvent = () => {
            localStorage.removeItem('webly_onboarding_completed');
            setCurrentStep(0);
            setIsVisible(true);
        };

        window.addEventListener('webly_start_onboarding', handleStartEvent);
        return () => window.removeEventListener('webly_start_onboarding', handleStartEvent);
    }, []);

    // Update position on step change or resize
    useEffect(() => {
        if (currentStep >= 0 && currentStep < TOUR_STEPS.length) {
            const updateRect = () => {
                const step = TOUR_STEPS[currentStep];
                const element = document.getElementById(step.targetId);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    setRect(element.getBoundingClientRect());
                    setWindowHeight(window.innerHeight);
                }
            };

            // Initial update
            updateRect();
            // Checking again after delay for scroll
            setTimeout(updateRect, 500);

            window.addEventListener('resize', updateRect);
            window.addEventListener('scroll', updateRect);
            return () => {
                window.removeEventListener('resize', updateRect);
                window.removeEventListener('scroll', updateRect);
            };
        } else {
            setRect(null);
        }
    }, [currentStep]);

    const handleNext = () => {
        if (currentStep < TOUR_STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            handleComplete();
        }
    };

    const handleComplete = () => {
        setIsVisible(false);
        localStorage.setItem('webly_onboarding_completed', 'true');
    };

    if (!isVisible || currentStep < 0 || !rect) return null;

    const step = TOUR_STEPS[currentStep];
    const isBottom = rect.top > windowHeight / 2;

    // Tooltip inline styles
    const tooltipStyle: React.CSSProperties = {
        position: 'absolute',
        left: Math.max(20, Math.min(rect.left + (rect.width / 2) - 160, window.innerWidth - 340)), // Center but clamp in viewport
    };

    if (isBottom) {
        // Place above
        tooltipStyle.bottom = windowHeight - rect.top + 20;
    } else {
        // Place below
        tooltipStyle.top = rect.bottom + 20;
    }

    return (
        <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden font-[Cairo]">

            {/* Spotlight Hole */}
            <div
                className="absolute transition-all duration-500 ease-in-out bg-transparent rounded-xl"
                style={{
                    top: rect.top,
                    left: rect.left,
                    width: rect.width,
                    height: rect.height,
                    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.75)'
                }}
            >
                {/* Purple Ring Pulse */}
                <div className="absolute -inset-1 border-2 border-purple-500 rounded-xl animate-pulse ring-4 ring-purple-500/20"></div>
            </div>

            {/* Tooltip */}
            <div
                className="bg-white rounded-2xl shadow-2xl p-6 w-80 pointer-events-auto transition-all duration-500 ease-in-out animate-in fade-in zoom-in-95"
                style={tooltipStyle}
                dir="rtl"
            >
                {/* Arrow */}
                <div
                    className={`absolute w-4 h-4 bg-white rotate-45 left-1/2 -translate-x-1/2 ${isBottom ? '-bottom-2' : '-top-2'}`}
                ></div>

                <div className="relative z-10">
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{step.title}</h3>
                    <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                        {step.description}
                    </p>

                    <div className="flex justify-between items-center">
                        <button
                            onClick={handleComplete}
                            className="text-slate-400 text-sm font-bold hover:text-slate-600 px-2 transition-colors"
                        >
                            تخطي
                        </button>

                        <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-300 font-mono tracking-widest leading-none mt-1">
                                {currentStep + 1} / {TOUR_STEPS.length}
                            </span>
                            <button
                                onClick={handleNext}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-purple-200 transition-all hover:scale-105 active:scale-95"
                            >
                                {currentStep === TOUR_STEPS.length - 1 ? 'ابدأ !' : 'التالي'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
};

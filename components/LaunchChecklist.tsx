import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle, Circle, ArrowLeft, Trophy, PartyPopper } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Step {
    id: string;
    label: string;
    link?: string;
    onClick?: () => void;
    isCompleted: boolean;
}

interface LaunchChecklistProps {
    hasCreatedSite?: boolean;
    hasConfiguredPayments?: boolean;
    siteIsPublished?: boolean;
}

export const LaunchChecklist = ({
    hasCreatedSite = false,
    hasConfiguredPayments = false,
    siteIsPublished = false
}: LaunchChecklistProps) => {
    // State to track steps
    const [steps, setSteps] = useState<Step[]>([
        { id: 'create_site', label: 'أنشئ موقعك الأول', link: '/dashboard/sites', isCompleted: hasCreatedSite },
        { id: 'connect_domain', label: 'اربط نطاقك الخاص', link: '/dashboard/sites/demo/domains', isCompleted: false },
        { id: 'add_payment', label: 'أضف وسيلة دفع', link: '/dashboard/settings/payments', isCompleted: hasConfiguredPayments },
        { id: 'publish_site', label: 'انشر موقعك', onClick: () => { }, isCompleted: siteIsPublished },
    ]);

    // Update steps when props change
    useEffect(() => {
        setSteps(prev => prev.map(step => {
            if (step.id === 'create_site') return { ...step, isCompleted: hasCreatedSite };
            if (step.id === 'add_payment') return { ...step, isCompleted: hasConfiguredPayments };
            if (step.id === 'publish_site') return { ...step, isCompleted: siteIsPublished };
            return step;
        }));
    }, [hasCreatedSite, hasConfiguredPayments, siteIsPublished]);

    const [isCelebration, setIsCelebration] = useState(false);

    // Calculate progress
    const completedCount = steps.filter(s => s.isCompleted).length;
    const progress = Math.round((completedCount / steps.length) * 100);

    // Handle Publish Action (Mock)
    const handlePublish = () => {
        // Toggle publish step for demo
        setSteps(prev => prev.map(s => s.id === 'publish_site' ? { ...s, isCompleted: true } : s));
    };

    // Effect to check if all completed
    useEffect(() => {
        if (progress === 100 && !isCelebration) {
            setIsCelebration(true);
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#8b5cf6', '#d946ef', '#f59e0b']
            });
        }
    }, [progress, isCelebration]);


    if (isCelebration) {
        return (
            <div className="bg-linear-to-br from-violet-600 to-fuchsia-600 rounded-xl shadow-lg p-8 text-white text-center mb-8 relative overflow-hidden animate-in fade-in zoom-in duration-500">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mb-4 text-yellow-300 animate-bounce">
                        <Trophy size={32} />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">مبروك! موقعك جاهز للانطلاق 🚀</h2>
                    <p className="text-violet-100 max-w-md mx-auto mb-6">لقد أكملت جميع خطوات الإطلاق بنجاح. حان الوقت لمشاركة إبداعك مع العالم!</p>
                    <button className="bg-white text-violet-600 px-8 py-3 rounded-full font-bold shadow-lg hover:bg-violet-50 hover:scale-105 transition-all flex items-center gap-2">
                        <PartyPopper size={20} />
                        شارك موقعك الآن
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8 group hover:border-violet-200 transition-colors">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 mb-1">قائمة الإطلاق 🚀</h2>
                    <p className="text-sm text-slate-500">أنت على بعد خطوات قليلة من إطلاق مشروعك!</p>
                </div>

                {/* Circular Progress */}
                <div className="relative w-14 h-14 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="28" cy="28" r="24"
                            stroke="#f1f5f9" strokeWidth="4" fill="transparent"
                        />
                        <circle
                            cx="28" cy="28" r="24"
                            stroke="#8b5cf6" strokeWidth="4" fill="transparent"
                            strokeDasharray={150.72} // 2 * pi * 24
                            strokeDashoffset={150.72 - (150.72 * progress) / 100}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                        />
                    </svg>
                    <span className="absolute text-xs font-bold text-violet-600">{progress}%</span>
                </div>
            </div>

            {/* List */}
            <div className="space-y-3">
                {steps.map((step) => (
                    step.isCompleted ? (
                        /* Completed Item */
                        <div key={step.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg text-slate-400 border border-transparent transition-all">
                            <CheckCircle size={20} className="text-green-500 shrink-0" />
                            <span className="line-through decoration-slate-300 text-sm font-medium">{step.label}</span>
                        </div>
                    ) : (
                        /* Pending Item */
                        <Wrapper
                            key={step.id}
                            link={step.link}
                            onClick={step.onClick}
                            className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg shadow-sm cursor-pointer hover:border-violet-500 hover:shadow-md hover:bg-violet-50/50 transition-all group/item"
                        >
                            <div className="flex items-center gap-3">
                                <Circle size={20} className="text-slate-300 group-hover/item:text-violet-500 transition-colors shrink-0" />
                                <span className="text-sm font-bold text-slate-700 group-hover/item:text-violet-700 transition-colors">{step.label}</span>
                            </div>
                            <ArrowLeft size={16} className="text-slate-300 group-hover/item:text-violet-500 group-hover/item:-translate-x-1 transition-all" />
                        </Wrapper>
                    )
                ))}
            </div>
        </div>
    );
};

// Helper Wrapper to handle both Link and onClick
const Wrapper = ({ link, onClick, children, className }: any) => {
    if (link) {
        return <Link href={link} className={className}>{children}</Link>;
    }
    return <div onClick={onClick} className={className}>{children}</div>;
};

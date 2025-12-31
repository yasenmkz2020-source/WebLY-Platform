"use client";
import React, { useState, useEffect } from 'react';
import { CheckCircle, X } from 'lucide-react';

const NAMES = [
    { name: "أحمد المرغني", city: "طرابلس" },
    { name: "سالم الورفلي", city: "بنغازي" },
    { name: "فاطمة الزهراء", city: "مصراتة" },
    { name: "محمد الكوني", city: "الزاوية" },
    { name: "علي التاجوري", city: "تاجوراء" },
    { name: "سارة بن عامر", city: "سبها" },
    { name: "Khaled Al-Faitori", city: "Benghazi" },
    { name: "Amani Yusuf", city: "Tripoli" }
];

export default function SocialProofToast() {
    const [visible, setVisible] = useState(false);
    const [currentProof, setCurrentProof] = useState(NAMES[0]);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);

        // Randomly pick a name initially or from local storage if available
        const savedName = localStorage.getItem('webly_signup_name');
        if (savedName) {
            setCurrentProof({ name: savedName, city: "انضم الآن" });
            localStorage.removeItem('webly_signup_name'); // Show once
            setVisible(true);
            setTimeout(() => setVisible(false), 6000);
        } else {
            // Initial delay
            const timer = setTimeout(() => {
                triggerProof();
            }, 5000);
            return () => clearTimeout(timer);
        }

        const interval = setInterval(() => {
            triggerProof();
        }, 30000); // Every 30 seconds

        return () => clearInterval(interval);
    }, []);

    const triggerProof = () => {
        const random = NAMES[Math.floor(Math.random() * NAMES.length)];
        setCurrentProof(random);
        setVisible(true);

        setTimeout(() => {
            setVisible(false);
        }, 6000); // Show for 6 seconds
    };

    if (!mounted || !visible) return null;

    return (
        <div
            className="fixed bottom-6 right-6 z-50 bg-white border border-slate-100 shadow-2xl shadow-indigo-500/10 p-4 rounded-2xl flex items-center gap-4 max-w-sm w-auto animate-in slide-in-from-bottom-5 fade-in duration-500"
            style={{ direction: 'rtl' }}
        >
            <button
                onClick={() => setVisible(false)}
                className="absolute top-2 left-2 text-slate-300 hover:text-slate-500 transition-colors"
            >
                <X size={14} />
            </button>

            <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-600 shrink-0 ring-4 ring-green-50/50">
                <CheckCircle size={20} className="drop-shadow-sm" />
            </div>

            <div className="pl-4">
                <p className="text-sm font-bold text-slate-900 leading-tight">
                    {currentProof.name}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                    {currentProof.city === "انضم الآن" ? "انضم الآن إلى ويبلي" : `من ${currentProof.city} انضم إلى ويبلي`}
                </p>
            </div>
        </div>
    );
}

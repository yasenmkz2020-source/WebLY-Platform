"use client";
import React, { useState, useEffect } from 'react';
import { CheckCircle, X } from 'lucide-react';

const NAMES = [
    { arabic: "أحمد المرغني", english: "Ahmed Almarghini", city: "طرابلس" },
    { arabic: "سالم الورفلي", english: "Salem Al-Warfali", city: "بنغازي" },
    { arabic: "فاطمة الزهراء", english: "Fatima Al-Zahra", city: "مصراتة" },
    { arabic: "محمد الكوني", english: "Mohammed Al-Koni", city: "الزاوية" },
    { arabic: "علي التاجوري", english: "Ali Al-Tajouri", city: "تاجوراء" },
    { arabic: "سارة بن عامر", english: "Sara Ben Amer", city: "سبها" },
    { arabic: "خالد الفيتوري", english: "Khaled Al-Faitori", city: "بنغازي" },
    { arabic: "أماني يوسف", english: "Amani Yusuf", city: "طرابلس" },
    { arabic: "مصطفى قدور", english: "Mustafa Qaddour", city: "مصراتة" },
    { arabic: "ناجي الشيباني", english: "Naji Al-Shaibani", city: "طرابلس" },
    { arabic: "هدى العبيدي", english: "Huda Al-Obeidi", city: "بنغازي" },
    { arabic: "عمر المختار", english: "Omar Mukhtar", city: "طبرق" },
    { arabic: "ياسين الفلاني", english: "Yaseen Al-Fulani", city: "طرابلس" },
    { arabic: "رانيا الكيب", english: "Rania Al-Keib", city: "صبراتة" },
    { arabic: "محمود الديب", english: "Mahmoud Al-Deeb", city: "زليتن" },
    { arabic: "ليلى المغربي", english: "Laila Al-Maghrabi", city: "أجدابيا" },
    { arabic: "طارق السويحلي", english: "Tariq Al-Swehli", city: "مصراتة" },
    { arabic: "نور الدين", english: "Nour Al-Din", city: "غريان" },
    { arabic: "جمال بن حليم", english: "Jamal Ben Halim", city: "درنة" },
    { arabic: "سميرة القذافي", english: "Samira Al-Gaddafi", city: "سرت" },
    { arabic: "وليد الرجباني", english: "Walid Al-Rajbani", city: "الزنتان" }
];

export default function SocialProofToast() {
    const [visible, setVisible] = useState(false);
    const [currentProof, setCurrentProof] = useState<{ name: string; city: string } | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);

        // Check for recent signup
        const savedName = localStorage.getItem('recentSignup');
        if (savedName) {
            setCurrentProof({ name: savedName, city: "انضم الآن" });
            localStorage.removeItem('recentSignup'); // Show once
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
        setCurrentProof({
            name: `${random.arabic} | ${random.english}`,
            city: random.city
        });
        setVisible(true);

        setTimeout(() => {
            setVisible(false);
        }, 6000); // Show for 6 seconds
    };

    if (!mounted || !visible || !currentProof) return null;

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

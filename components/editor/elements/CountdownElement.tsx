'use client';
import React, { useEffect, useState } from 'react';

export const CountdownElement = ({ content, style }: any) => {
    const targetDate = content?.date ? new Date(content.date).getTime() : new Date().setHours(new Date().getHours() + 24);
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    function calculateTimeLeft() {
        const difference = targetDate - new Date().getTime();
        if (difference <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
        return {
            days: Math.floor(difference / (1000 * 60 * 60 * 24)),
            hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
            minutes: Math.floor((difference / 1000 / 60) % 60),
            seconds: Math.floor((difference / 1000) % 60),
        };
    }

    useEffect(() => {
        const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    const Box = ({ val, label }: any) => (
        <div className="flex flex-col items-center bg-slate-900 text-white p-3 rounded-md min-w-[70px]">
            <span className="text-2xl font-bold font-mono" dir="ltr">{String(val).padStart(2, '0')}</span>
            <span className="text-[10px] uppercase text-slate-400 pt-1">{label}</span>
        </div>
    );

    return (
        <div className="flex justify-center gap-3 p-4 w-full" style={style}>
            <Box val={timeLeft.days} label="أيام" />
            <Box val={timeLeft.hours} label="ساعات" />
            <Box val={timeLeft.minutes} label="دقائق" />
            <Box val={timeLeft.seconds} label="ثواني" />
        </div>
    );
};

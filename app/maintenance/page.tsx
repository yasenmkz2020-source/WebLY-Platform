import React from 'react';
import { Wrench } from 'lucide-react';

export const metadata = {
    title: 'Site Under Maintenance',
    robots: 'noindex, nofollow',
};

export default function MaintenancePage() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center font-[IBM Plex Sans Arabic]" dir="rtl">
            <div className="bg-white p-10 rounded-3xl shadow-xl max-w-lg border border-slate-100 flex flex-col items-center">
                <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-6">
                    <Wrench size={40} className="animate-pulse" />
                </div>
                <h1 className="text-3xl font-black text-slate-800 mb-4">الموقع تحت الصيانة حالياً</h1>
                <p className="text-slate-500 text-lg leading-relaxed">
                    نحن نقوم حالياً بتحديث الخوادم لخدمتكم بشكل أفضل. سنعود للعمل خلال فترة قصيرة جداً.
                </p>
                <div className="mt-8 pt-6 border-t border-slate-100 w-full">
                    <p className="text-sm text-slate-400 font-bold" dir="ltr">We are currently under maintenance</p>
                </div>
            </div>
        </div>
    );
}

'use client';

import React from 'react';

export default function BillingPage() {
    return (
        <div className="p-10 text-center min-h-screen flex flex-col items-center justify-center bg-white" dir="ltr">
            <div className="border-4 border-indigo-600 p-12 rounded-3xl shadow-2xl max-w-md w-full">
                <h1 className="text-3xl font-black text-slate-900 mb-2">Webly Admin Billing Control</h1>
                <div className="bg-indigo-50 text-indigo-700 py-2 px-4 rounded-full font-bold text-sm mb-6 inline-block">
                    Admin: yasinzlitni@gmail.com
                </div>

                <p className="text-xl font-bold text-slate-600 mb-8">
                    Status: <span className="text-green-600">God Mode Active 🛡️</span>
                </p>

                <div className="space-y-4">
                    <a
                        href="/templates"
                        className="block w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                    >
                        Go to Templates
                    </a>
                    <a
                        href="/dashboard"
                        className="block w-full bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-all"
                    >
                        Back to Dashboard
                    </a>
                </div>

                <p className="mt-8 text-[10px] text-slate-400 font-mono italic">
                    Emergency Bypass protocol successfully engaged.
                </p>
            </div>
        </div>
    );
}

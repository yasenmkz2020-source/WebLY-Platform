'use client';

import React, { useState, useEffect } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { updateNotificationSettings } from '@/actions/update-notifications';
import { Users, BadgeDollarSign, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

// ToggleSwitch: Renders a hidden checkbox for the form data + visual toggle
const ToggleSwitch = ({ checked, onChange, name }: { checked: boolean; onChange: (c: boolean) => void, name: string }) => (
    <div className="relative inline-flex items-center cursor-pointer">
        {/* Actual Checkbox for Form Submission */}
        {/* Using standard checkbox ensures 'on' is sent only when checked, matching boolean logic on server */}
        <input
            type="checkbox"
            name={name}
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="hidden"
        />

        {/* Visual Toggle */}
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-600 ${checked ? 'bg-purple-600' : 'bg-slate-200'}`}
        >
            <span
                className={`${checked ? '-translate-x-6' : '-translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
            />
        </button>
    </div>
);

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
        >
            {pending && <Loader2 className="animate-spin" size={18} />}
            حفظ التغييرات
        </button>
    );
}

export default function NotificationsTab({ initialPrefs }: { initialPrefs: any }) {
    // Initialize state from props (preferences from DB)
    const [leads, setLeads] = useState(initialPrefs?.notify_leads ?? true);
    const [sales, setSales] = useState(initialPrefs?.notify_sales ?? true);

    // Setup server action state
    const [state, formAction] = useFormState(updateNotificationSettings, { success: false, message: '' });

    // Show toast feedback
    useEffect(() => {
        if (state?.message) {
            if (state.success) {
                toast.success(state.message);
            } else {
                toast.error(state.message);
            }
        }
    }, [state]);

    return (
        <form action={formAction} className="max-w-2xl animate-in fade-in duration-300">
            <div className="bg-white border boundary-slate-200 rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-lg text-slate-800 mb-6">تفضيلات الإشعارات</h3>

                <div className="space-y-6">
                    {/* Lead Alerts */}
                    <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                                <Users size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800">تنبيهات العملاء المحتملين</h3>
                                <p className="text-xs text-slate-500">Receive an email when someone fills out a form on your funnel.</p>
                            </div>
                        </div>
                        <ToggleSwitch checked={leads} onChange={setLeads} name="notify_leads" />
                    </div>

                    {/* Sale Alerts */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                <BadgeDollarSign size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800">تنبيهات المبيعات الجديدة</h3>
                                <p className="text-xs text-slate-500">Receive an email when a new order is placed via Cash on Delivery.</p>
                            </div>
                        </div>
                        <ToggleSwitch checked={sales} onChange={setSales} name="notify_sales" />
                    </div>
                </div>

                <div className="mt-8 flex justify-end">
                    <SubmitButton />
                </div>
            </div>
        </form>
    );
}

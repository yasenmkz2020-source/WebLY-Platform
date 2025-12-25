'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Power, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SystemStatus() {
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const { data, error } = await supabase
                .from('system_settings')
                .select('value')
                .eq('key', 'maintenance_mode')
                .single();

            if (data) {
                setMaintenanceMode(data.value);
            }
        } catch (error) {
            console.error('Error fetching system status:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleMaintenance = async () => {
        if (!confirm(maintenanceMode
            ? 'هل أنت متأكد من إيقاف وضع الصيانة؟ سيصبح الموقع متاحاً للجميع.'
            : 'تحذير: هل أنت متأكد من تفعيل وضع الصيانة؟ سيتم منع دخول جميع المستخدمين فوراً.')) {
            return;
        }

        setIsUpdating(true);
        try {
            const newValue = !maintenanceMode;
            // Retrieve current user to ensure we have auth for RLS
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                toast.error('يجب أن تكون مسجلاً كمسؤول');
                return;
            }

            const { error } = await supabase
                .from('system_settings')
                .upsert({ key: 'maintenance_mode', value: newValue });

            if (error) throw error;

            setMaintenanceMode(newValue);
            toast.success(newValue ? 'تم تفعيل وضع الصيانة 🔴' : 'تم تفعيل الوضع المباشر 🟢');

        } catch (error: any) {
            console.error('Update error:', error);
            toast.error('حدث خطأ في تحديث الحالة');
        } finally {
            setIsUpdating(false);
        }
    };

    if (isLoading) return null;

    return (
        <div className={`rounded-2xl border p-6 flex items-center justify-between transition-all ${maintenanceMode ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${maintenanceMode ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    <Power size={24} />
                </div>
                <div>
                    <h3 className="font-bold text-slate-800 text-lg">حالة النظام (System Status)</h3>
                    <p className={`text-sm font-medium ${maintenanceMode ? 'text-red-600' : 'text-emerald-600'}`}>
                        {maintenanceMode ? 'وضع الصيانة نشط (الموقع مغلق)' : 'الموقع يعمل بشكل طبيعي'}
                    </p>
                </div>
            </div>

            <button
                onClick={toggleMaintenance}
                disabled={isUpdating}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white transition-all shadow-md active:scale-95 ${maintenanceMode
                        ? 'bg-red-600 hover:bg-red-700 shadow-red-200'
                        : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200'
                    }`}
            >
                {isUpdating ? <Loader2 className="animate-spin" /> : <Power size={20} />}
                <span>{maintenanceMode ? 'إيقاف الصيانة' : 'تفعيل الصيانة'}</span>
            </button>

            {maintenanceMode && (
                <div className="flex items-center gap-2 absolute top-2 left-4 bg-white/50 px-2 py-1 rounded text-[10px] text-red-600 font-bold border border-red-100">
                    <AlertTriangle size={10} />
                    Users Blocked
                </div>
            )}
        </div>
    );
}

'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';

export default function ExportButton() {
    const [isExporting, setIsExporting] = useState(false);
    const supabase = createClient();

    const handleExport = async () => {
        setIsExporting(true);
        try {
            // 1. Fetch pending requests
            const { data: requests, error: reqError } = await supabase
                .from('upgrade_requests')
                .select('*')
                .eq('status', 'pending');

            if (reqError) throw reqError;

            if (!requests || requests.length === 0) {
                toast.info('لا توجد طلبات معلقة للتصدير');
                setIsExporting(false);
                return;
            }

            // 2. Fetch User Names
            const userIds = requests.map(r => r.user_id);
            const { data: profiles, error: profError } = await supabase
                .from('profiles')
                .select('id, full_name')
                .in('id', userIds);

            if (profError) throw profError;

            // 3. Build CSV Data
            // Headers: Customer Name, Phone, Address, Amount, Date
            const headers = ['Customer Name', 'Phone', 'Address', 'Amount', 'Date'];
            const csvRows = [headers.join(',')];

            requests.forEach(req => {
                const profile = profiles?.find(p => p.id === req.user_id);
                // Escape CSV Function
                const escape = (str: string) => `"${String(str || '').replace(/"/g, '""')}"`;

                const name = profile?.full_name || 'Unknown';
                const phone = req.phone_number || 'N/A';
                const address = req.location_details || 'N/A';
                const amount = req.amount_due || 0;
                const date = new Date(req.created_at).toLocaleDateString();

                csvRows.push([
                    escape(name),
                    escape(phone),
                    escape(address),
                    amount,
                    escape(date)
                ].join(','));
            });

            // Add BOM for correct Arabic encoding in Excel
            const csvContent = '\uFEFF' + csvRows.join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `delivery_list_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            toast.success('تم تصدير ملف التوصيل');

        } catch (error) {
            console.error('Export Error:', error);
            toast.error('حدث خطأ أثناء التصدير');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <button
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50 hover:text-slate-900 transition-colors disabled:opacity-50 shadow-sm"
        >
            <FileSpreadsheet size={16} className="text-emerald-600" />
            <span>{isExporting ? 'جاري التصدير...' : 'تصدير قائمة التوصيل'}</span>
        </button>
    );
}

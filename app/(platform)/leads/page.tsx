import { createClient } from '@/lib/supabase/server';
import LeadsClientView from '@/components/leads/LeadsClientView';
import { BadgeDollarSign, Users, Vote } from 'lucide-react';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function LeadsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Fetch submissions
    const { data: rawSubmissions } = await supabase
        .from('funnel_submissions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    const safeSubmissions = rawSubmissions || [];

    // Manual Join for Funnel Names (Robustness)
    const funnelIds = Array.from(new Set(safeSubmissions.map(s => s.funnel_id))).filter(Boolean);
    let funnelMap: Record<string, string> = {};

    if (funnelIds.length > 0) {
        try {
            const { data: funnels } = await supabase.from('funnels').select('id, name').in('id', funnelIds);
            if (funnels) {
                funnels.forEach(f => funnelMap[f.id] = f.name);
            }
        } catch (e) {
            // Ignore if funnels table not found
        }
    }

    const submissions = safeSubmissions.map((s) => ({
        ...s,
        funnels: { name: funnelMap[s.funnel_id] || 'Unknown Funnel' }
    }));

    const total = submissions.length;
    const leads = submissions.filter(s => s.type === 'lead').length;
    const sales = submissions.filter(s => s.type === 'sale').length;

    return (
        <div className="flex-1 w-full max-w-7xl mx-auto p-6 md:p-8 mt-[140px] pb-20 rtl" dir="rtl">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800 mb-2">طلبات قمع المبيعات</h1>
                <p className="text-slate-500">Track all leads and orders generated from your funnels.</p>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Total */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 font-medium mb-1">إجمالي الطلبات</p>
                        <h3 className="text-3xl font-bold text-slate-800">{total}</h3>
                    </div>
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                        <Vote size={24} />
                    </div>
                </div>

                {/* Leads */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 font-medium mb-1">العملاء المحتملين (Leads)</p>
                        <h3 className="text-3xl font-bold text-slate-800">{leads}</h3>
                    </div>
                    <div className="w-12 h-12 bg-pink-50 text-pink-600 rounded-xl flex items-center justify-center">
                        <Users size={24} />
                    </div>
                </div>

                {/* Sales */}
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 font-medium mb-1">المبيعات (Sales)</p>
                        <h3 className="text-3xl font-bold text-slate-800">{sales}</h3>
                    </div>
                    <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
                        <BadgeDollarSign size={24} />
                    </div>
                </div>
            </div>

            {/* Table */}
            <LeadsClientView submissions={submissions} />
        </div>
    );
}

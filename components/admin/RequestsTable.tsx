"use client";
import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle, XCircle } from 'lucide-react';

type RequestItem = {
    id: string;
    user_id: string;
    plan_id: string;
    target_plan?: string;
    status: string;
    created_at: string;
    amount_due?: number;
    profile?: {
        full_name: string;
        subscription_tier: string;
    };
};

export default function RequestsTable() {
    const [data, setData] = useState<RequestItem[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        fetchEverything();
    }, []);

    const fetchEverything = async () => {
        try {
            setLoading(true);
            // 1. Fetch ALL requests
            const { data: requests, error: reqError } = await supabase
                .from('upgrade_requests')
                .select('*')
                .order('created_at', { ascending: false });

            if (reqError) throw reqError;

            // 2. Fetch ALL profiles
            const { data: profiles, error: profError } = await supabase
                .from('profiles')
                .select('id, full_name, subscription_tier');

            if (profError) throw profError;

            // 3. Merge
            const combined = requests?.map(r => {
                const profile = profiles?.find(p => p.id === r.user_id);
                return {
                    ...r,
                    profile
                };
            }) || [];

            setData(combined);
        } catch (e) {
            console.error(e);
            // alert('Error fetching data'); // Optional: Keeps UI clean if just loading
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (req: RequestItem) => {
        const target = req.target_plan || req.plan_id;
        if (!confirm(`Upgrade ${req.profile?.full_name || 'User'} to ${target}?`)) return;

        try {
            const { error: e1 } = await supabase.from('upgrade_requests').update({ status: 'approved' }).eq('id', req.id);
            if (e1) throw e1;

            const { error: e2 } = await supabase.from('profiles').update({ subscription_tier: target }).eq('id', req.user_id);
            if (e2) throw e2;

            alert('Success');
            window.location.reload();
        } catch (e: any) {
            alert('Error: ' + e.message);
        }
    };

    const handleReject = async (id: string) => {
        if (!confirm('Reject request?')) return;
        try {
            const { error } = await supabase.from('upgrade_requests').update({ status: 'rejected' }).eq('id', id);
            if (error) throw error;
            alert('Rejected');
            window.location.reload();
        } catch (e: any) {
            alert('Error: ' + e.message);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading requests...</div>;

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">All Requests ({data.length})</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                        <tr>
                            <th className="p-4 font-bold">Date</th>
                            <th className="p-4 font-bold">User</th>
                            <th className="p-4 font-bold">Current Tier</th>
                            <th className="p-4 font-bold">Requested</th>
                            <th className="p-4 font-bold">Status</th>
                            <th className="p-4 font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {data.map(item => {
                            const status = (item.status || '').toLowerCase();
                            const isPending = status === 'pending';
                            return (
                                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 font-mono text-slate-500" dir="ltr">{new Date(item.created_at).toLocaleDateString()}</td>
                                    <td className="p-4 font-bold text-slate-700">{item.profile?.full_name || 'Unknown'}</td>
                                    <td className="p-4">
                                        <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-mono">
                                            {item.profile?.subscription_tier || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="p-4 font-black text-indigo-600 uppercase">{item.target_plan || item.plan_id}</td>
                                    <td className="p-4">
                                        {status === 'pending' && <span className="bg-yellow-100 text-yellow-800 px-2.5 py-1 rounded-full text-xs font-bold">Pending</span>}
                                        {status === 'approved' && <span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full text-xs font-bold">Done</span>}
                                        {status === 'rejected' && <span className="bg-red-100 text-red-800 px-2.5 py-1 rounded-full text-xs font-bold">Rejected</span>}
                                        {!['pending', 'approved', 'rejected'].includes(status) && <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">{status}</span>}
                                    </td>
                                    <td className="p-4 flex gap-2">
                                        {isPending ? (
                                            <>
                                                <button onClick={() => handleApprove(item)} className="p-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition" title="Approve"><CheckCircle size={18} /></button>
                                                <button onClick={() => handleReject(item.id)} className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition" title="Reject"><XCircle size={18} /></button>
                                            </>
                                        ) : (
                                            <span className="text-slate-300 text-xs">-</span>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                        {data.length === 0 && (
                            <tr><td colSpan={6} className="p-8 text-center text-slate-400">No requests found in database.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

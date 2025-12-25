'use client';
import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { X, Globe, DollarSign, MapPin, Phone, User, Calendar } from 'lucide-react';

interface UserInspectorProps {
    user: any; // Using any to be flexible with the profile object text
    onClose: () => void;
}

const UserInspector = ({ user, onClose }: UserInspectorProps) => {
    const [details, setDetails] = useState<any>({
        phoneNumber: null,
        location: null,
        sites: [],
        totalSpent: 0
    });
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchDetails = async () => {
            if (!user?.id) return;
            try {
                // 1. Fetch Contact Info from latest upgrade request (regardless of status for contact info)
                const { data: requestData } = await supabase
                    .from('upgrade_requests')
                    .select('phone_number, location_details, amount_due, status')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });

                // Get latest for contact info
                const latest: any = requestData?.[0] || {};

                // 2. Calculate Total Spent (only approved requests)
                const spent = requestData
                    ?.filter(r => r.status === 'approved')
                    .reduce((sum, r) => sum + (Number(r.amount_due) || 0), 0) || 0;

                // 3. Fetch Sites
                const { data: sitesData } = await supabase
                    .from('sites')
                    .select('*')
                    .eq('user_id', user.id);

                setDetails({
                    phoneNumber: latest.phone_number || 'N/A',
                    location: latest.location_details || 'N/A',
                    sites: sitesData || [],
                    totalSpent: spent
                });

            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [user?.id, supabase]);

    if (!user) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >

                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50 px-8">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 mb-1">{user.full_name}</h2>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <span>{user.email}</span>
                            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${user.subscription_tier === 'vip' ? 'bg-indigo-100 text-indigo-700' :
                                user.subscription_tier === 'business' ? 'bg-purple-100 text-purple-700' : 'bg-slate-200 text-slate-600'
                                }`}>
                                {user.subscription_tier || 'Free'}
                            </span>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                    {loading ? (
                        <div className="space-y-6 animate-pulse">
                            <div className="h-8 bg-slate-100 rounded w-1/3"></div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                                    <div className="h-4 bg-slate-100 rounded w-1/2"></div>
                                    <div className="h-4 bg-slate-100 rounded w-2/3"></div>
                                </div>
                                <div className="h-32 bg-slate-100 rounded-xl"></div>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

                            {/* Left Col: Personal */}
                            <div className="space-y-6">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 border-b border-slate-100 pb-2">المعلومات الشخصية</h3>

                                <div className="space-y-5">
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                                            <Phone size={18} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400 font-bold mb-0.5">رقم الهاتف</p>
                                            <p className="font-bold text-slate-800 text-lg" dir="ltr">{details.phoneNumber}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                                            <MapPin size={18} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400 font-bold mb-0.5">العنوان / الموقع</p>
                                            <p className="font-medium text-slate-800 leading-snug">{details.location}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                                            <Calendar size={18} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400 font-bold mb-0.5">تاريخ الانضمام</p>
                                            <p className="font-medium text-slate-800" dir="ltr">
                                                {new Date(user.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-slate-50">
                                        <div className="flex items-center gap-2 mb-2">
                                            <User size={14} className="text-slate-400" />
                                            <span className="text-xs text-slate-400">System ID</span>
                                        </div>
                                        <code className="block bg-slate-50 p-2 rounded text-[10px] text-slate-400 break-all font-mono select-all border border-slate-100">
                                            {user.id}
                                        </code>
                                    </div>
                                </div>
                            </div>

                            {/* Right Col: Activity */}
                            <div className="space-y-6">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 border-b border-slate-100 pb-2">النشاط</h3>

                                {/* Total Spent */}
                                <div className="bg-linear-to-br from-emerald-50 to-white p-5 rounded-2xl border border-emerald-100 shadow-sm flex flex-col gap-1 items-center justify-center text-center">
                                    <div className="p-2 bg-emerald-100 rounded-full text-emerald-600 mb-1">
                                        <DollarSign size={20} />
                                    </div>
                                    <p className="text-xs font-bold text-emerald-800/70">إجمالي المدفوعات المستلمة</p>
                                    <p className="text-3xl font-black text-emerald-600 tracking-tight" dir="ltr">
                                        {details.totalSpent.toLocaleString()} <span className="text-sm">LYD</span>
                                    </p>
                                </div>

                                {/* Websites */}
                                <div>
                                    <p className="text-xs font-bold text-slate-400 mb-3 flex items-center gap-2">
                                        <Globe size={14} />
                                        <span>المواقع المملوكة ({details.sites.length})</span>
                                    </p>

                                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1 custom-scrollbar">
                                        {details.sites.length === 0 ? (
                                            <div className="text-sm text-slate-400 italic bg-slate-50 p-4 rounded-xl text-center border border-dashed border-slate-200">
                                                لا توجد مواقع منشأة بعد.
                                            </div>
                                        ) : (
                                            details.sites.map((site: any) => (
                                                <div key={site.id} className="group flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-md transition-all">
                                                    <div>
                                                        <p className="font-bold text-slate-800 text-sm group-hover:text-indigo-700 transition-colors">{site.name || 'موقع بلا عنوان'}</p>
                                                        {site.subdomain && (
                                                            <a href={`https://${site.subdomain}.webly.ly`} target="_blank" className="text-[10px] text-slate-400 hover:text-indigo-500 hover:underline dir-ltr block text-left">
                                                                {site.subdomain}.webly.ly
                                                            </a>
                                                        )}
                                                    </div>
                                                    <span className={`w-2 h-2 rounded-full ${site.published ? 'bg-green-500' : 'bg-slate-300'}`} title={site.published ? 'Published' : 'Draft'}></span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-5 bg-slate-50/80 border-t border-slate-200 flex justify-end backdrop-blur">
                    <button onClick={onClose} className="px-8 py-2.5 bg-white border border-slate-200 shadow-sm rounded-xl text-slate-700 font-bold hover:bg-slate-50 hover:text-slate-900 transition-all text-sm">
                        إغلاق النافذة
                    </button>
                </div>

            </div>
        </div>
    );
};

export default UserInspector;

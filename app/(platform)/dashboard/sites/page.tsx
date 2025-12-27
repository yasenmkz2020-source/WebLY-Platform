"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Search, Filter, MoreHorizontal, Globe, Eye, FileText, ExternalLink, Edit3, Layout, Settings, Box } from 'lucide-react';
import { LaunchChecklist } from '@/components/LaunchChecklist';
import { CreateSiteWizard } from '@/components/sites/CreateSiteWizard';
import { EditSiteModal } from '@/components/sites/EditSiteModal';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';

export default function SitesPage() {
    const router = useRouter();
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // State
    const [sites, setSites] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasPayments, setHasPayments] = useState(false); // Can be updated with real check later
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedSite, setSelectedSite] = useState<any>(null);

    // Fetch Real Data
    useEffect(() => {
        const fetchSites = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                const { data: sitesData, error } = await supabase
                    .from('sites')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });

                if (error) throw error;

                // Map DB data to UI Model (adding defaults for missing fields)
                const mappedSites = (sitesData || []).map(site => ({
                    ...site,
                    url: `${site.subdomain}.webly.ly`,
                    status: site.status || 'draft',
                    stats: site.stats || { views: 0, pages: 1 },
                    thumbnail: site.thumbnail_url || null // Handle Supabase snake_case vs camelCase if needed, or just use what's there
                }));

                setSites(mappedSites);
            } catch (error) {
                console.error('Error fetching sites:', error);
                toast.error('حدث خطأ أثناء تحميل المواقع');
            } finally {
                setLoading(false);
            }
        };

        fetchSites();
    }, [supabase]);

    const handleSaveSite = async (updatedSite: any) => {
        try {
            const { error } = await supabase
                .from('sites')
                .update({
                    name: updatedSite.name,
                    subdomain: updatedSite.subdomain
                })
                .eq('id', updatedSite.id);

            if (error) throw error;

            setSites(sites.map(site => site.id === updatedSite.id ? { ...site, ...updatedSite, url: `${updatedSite.subdomain}.webly.ly` } : site));
            toast.success('تم تحديث بيانات الموقع بنجاح');
            setIsEditModalOpen(false);
        } catch (error) {
            console.error('Error updating site:', error);
            toast.error('فشل تحديث بيانات الموقع');
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-slate-400">جاري تحميل المواقع...</div>;
    }

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8">
            <CreateSiteWizard
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />

            <EditSiteModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSave={handleSaveSite}
                initialData={selectedSite}
            />

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">مواقعك الإلكترونية</h1>
                    <p className="text-slate-500">قم بإدارة وتصميم واجهة موقعك الإلكتروني لتعزيز علامتك التجارية.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-violet-500/20 transition-all hover:-translate-y-0.5"
                    >
                        <Plus size={20} strokeWidth={2.5} />
                        <span>إنشاء موقع جديد</span>
                    </button>
                </div>
            </div>

            {/* Content Area */}
            {sites.length > 0 ? (
                <>
                    {/* Filters & Search - Optional but good for dashboards */}
                    <div className="flex items-center gap-4 bg-white p-2 rounded-xl border border-slate-200 shadow-sm w-fit">
                        <div className="relative">
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="بحث عن موقع..."
                                className="pr-10 pl-4 py-2 text-sm bg-transparent border-none outline-none focus:ring-0 w-64 text-slate-600 placeholder:text-slate-400"
                            />
                        </div>
                        <div className="w-px h-6 bg-slate-200"></div>
                        <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">
                            <Filter size={18} />
                        </button>
                    </div>

                    {/* Sites Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sites.map((site) => (
                            <div key={site.id} className="group bg-white rounded-2xl border border-slate-200 shadow-md hover:shadow-xl hover:border-violet-200 transition-all duration-300 overflow-hidden flex flex-col">
                                {/* Thumbnail Section */}
                                <div className="aspect-video bg-slate-100 relative overflow-hidden border-b border-slate-100">
                                    {site.thumbnail_url ? (
                                        <img src={site.thumbnail_url} alt={site.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="absolute inset-0 bg-linear-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-300 group-hover:scale-105 transition-transform duration-500">
                                            <Layout size={48} className="opacity-50" />
                                        </div>
                                    )}

                                    {/* Status Badge */}
                                    <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md border ${site.status === 'published'
                                        ? 'bg-emerald-500/90 text-white border-emerald-400'
                                        : 'bg-amber-500/90 text-white border-amber-400'
                                        }`}>
                                        {site.status === 'published' ? 'منشور' : 'مسودة'}
                                    </div>

                                    {/* Overlay Actions */}
                                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-all duration-300 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                                        <Link
                                            href={`/editor/site/${site.id}`}
                                            className="bg-white text-slate-900 rounded-lg px-4 py-2 font-bold shadow-lg hover:scale-105 transition-transform flex items-center gap-2"
                                        >
                                            <Edit3 size={16} />
                                            <span>تعديل</span>
                                        </Link>
                                        <a
                                            href={`https://${site.url}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bg-white/20 backdrop-blur-md text-white border border-white/50 rounded-lg p-2 hover:bg-white/30 transition-colors"
                                            title="معاينة الموقع"
                                        >
                                            <ExternalLink size={20} />
                                        </a>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-5 flex-1 flex flex-col">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h3 className="font-bold text-lg text-slate-900 group-hover:text-violet-700 transition-colors">{site.name}</h3>
                                            <a href={`https://${site.url}`} target="_blank" className="text-sm text-slate-400 hover:text-violet-500 flex items-center gap-1 transition-colors dir-ltr">
                                                <Globe size={12} />
                                                {site.url}
                                            </a>
                                        </div>
                                        <div className="flex gap-1">
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => {
                                                        setSelectedSite(site);
                                                        setIsEditModalOpen(true);
                                                    }}
                                                    className="text-slate-300 hover:text-slate-600 transition-colors p-1"
                                                    title="إعدادات الموقع"
                                                >
                                                    <Settings size={20} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-auto pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                                                <Eye size={12} />
                                                عدد الزيارات
                                            </span>
                                            <span className="text-slate-700 font-bold font-mono">{site.stats.views}</span>
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                                                <FileText size={12} />
                                                عدد الصفحات
                                            </span>
                                            <span className="text-slate-700 font-bold font-mono">{site.stats.pages}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                /* Empty State */
                <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8 border border-slate-200 rounded-3xl bg-white shadow-sm">
                    <div className="w-32 h-32 bg-violet-100 rounded-full flex items-center justify-center mb-6 text-violet-600">
                        <Layout size={64} strokeWidth={1.5} />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 mb-3">لم تقم بإنشاء أي موقع بعد</h2>
                    <p className="text-slate-500 max-w-lg mb-10 text-lg leading-relaxed">
                        صمم واجهتك الرقمية وابدأ في استقبال العملاء اليوم.
                    </p>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-violet-600 hover:bg-violet-700 text-white px-10 py-4 rounded-xl font-bold shadow-xl shadow-violet-500/30 transition-all hover:scale-105 animate-wiggle text-lg flex items-center gap-3"
                    >
                        <Plus size={24} />
                        إنشاء موقع جديد
                    </button>
                </div>
            )}

            {/* Launch Checklist */}
            <div className="mt-12 mb-8">
                <LaunchChecklist
                    hasCreatedSite={sites.length > 0}
                    hasConfiguredPayments={hasPayments}
                    siteIsPublished={false}
                />
            </div>
        </div>
    );
}

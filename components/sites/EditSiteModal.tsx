"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Copy, Check, ChevronDown, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { createBrowserClient } from '@supabase/ssr';

interface EditSiteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData: any;
}

export const EditSiteModal: React.FC<EditSiteModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
    const router = useRouter();
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const [name, setName] = useState('');
    const [domain, setDomain] = useState('');
    const [username, setUsername] = useState('');
    const [slug, setSlug] = useState('');
    const [copied, setCopied] = useState(false);

    // Fetch User Profile
    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('username')
                    .eq('id', user.id)
                    .single();
                if (profile) {
                    setUsername(profile.username || 'user');
                }
            }
        };
        if (isOpen) fetchProfile();
    }, [isOpen]);

    // Initialize Form Data
    useEffect(() => {
        if (initialData) {
            setName(initialData.name || '');

            // Logic: If custom_domain is present in settings, use that.
            // Otherwise, use the username as the domain (default).
            // Map the 'subdomain' field to the slug.
            const customDomain = initialData.settings?.custom_domain;

            if (customDomain) {
                setDomain(customDomain);
            } else {
                // We rely on the username fetched above, but if it's not ready yet, 
                // we might need to wait or use a placeholder. 
                // We will update domain when username loads if it's currently empty/default.
                // For now, if username is ready, set it.
                if (username) setDomain(username);
            }

            setSlug(initialData.subdomain || '');
        }
    }, [initialData, isOpen, username]);

    // Ensure domain is set when username loads if we are in default mode
    useEffect(() => {
        if (username && (!domain || domain === 'system')) {
            // Only override if we don't have a custom domain detected (basic heuristic)
            if (!initialData?.settings?.custom_domain) {
                setDomain(username);
            }
        }
    }, [username]);


    if (!isOpen) return null;

    // Construct Display URL
    const isCustomDomain = domain && domain.includes('.');
    const baseUrl = isCustomDomain ? `https://${domain}/` : `https://${domain || username || '...'}.webly.ly/`;
    const fullUrl = `${baseUrl}${slug}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(fullUrl);
        setCopied(true);
        toast.success('تم نسخ الرابط بنجاح');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleSave = () => {
        onSave({
            ...initialData,
            name,
            // In this new model, we save the SLUG to the subdomain column
            subdomain: slug,
            settings: {
                ...initialData?.settings,
                custom_domain: isCustomDomain ? domain : null
            }
        });
        onClose();
    };

    const handleDomainChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        if (value === 'CONNECT_NEW') {
            router.push('/dashboard/settings/domains');
            return;
        }
        setDomain(value);
    };

    return (
        <div className="fixed inset-0 z-[9999] h-screen w-screen flex items-center justify-center font-sans" dir="rtl">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            ></div>

            {/* Modal Card */}
            <div className="relative z-10 bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200 m-4">

                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                    <h2 className="text-xl font-bold text-slate-800">تعديل الموقع</h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 p-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5">

                    {/* Input 1: Name */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">الاسم</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-700 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 transition-all"
                            placeholder="اسم الموقع"
                        />
                    </div>

                    {/* Input 2: Domain (Smart Dropdown) */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">اسم النطاق</label>
                        <div className="relative">
                            <select
                                value={domain}
                                onChange={handleDomainChange}
                                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-slate-700 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 transition-all appearance-none cursor-pointer"
                            >
                                <option value={username}>{username}.webly.ly (Webly Subdomain)</option>
                                {/* Future: Map Custom Domains Here */}
                                <option value="CONNECT_NEW" className="text-violet-600 font-bold bg-violet-50">+ ربط نطاق خاص</option>
                            </select>
                            <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                        </div>
                        <p className="text-xs text-slate-400 mt-1.5">اختر النطاق الذي تريد استخدامه لهذا الموقع.</p>
                    </div>

                    {/* Input 3: Split URL Path */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">مسار الصفحة الرئيسية</label>
                        <div className="flex items-stretch rounded-lg border border-slate-300 overflow-hidden focus-within:ring-4 focus-within:ring-violet-500/10 focus-within:border-violet-500 transition-all">
                            {/* Copy Button */}
                            <button
                                onClick={handleCopy}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-3 flex items-center justify-center transition-colors border-l border-blue-700"
                                title="نسخ الرابط"
                            >
                                {copied ? <Check size={18} /> : <Copy size={18} />}
                            </button>

                            {/* Editable Slug (Right) */}
                            <input
                                type="text"
                                value={slug}
                                onChange={(e) => setSlug(e.target.value)}
                                className="flex-1 min-w-0 bg-white px-4 py-3 text-slate-800 outline-none text-right dir-rtl placeholder:text-slate-300"
                                placeholder="slug"
                            />

                            {/* Read-only Base URL (Left) */}
                            <div className="bg-slate-100 px-4 py-3 text-slate-500 text-sm font-mono border-r border-slate-200 flex items-center dir-ltr whitespace-nowrap overflow-hidden text-ellipsis max-w-[200px]">
                                {baseUrl}
                            </div>
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex justify-start">
                    <button
                        onClick={handleSave}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-lg shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-0.5"
                    >
                        حفظ
                    </button>
                </div>

            </div>
        </div>
    );
};

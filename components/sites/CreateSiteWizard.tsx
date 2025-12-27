"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { CreateSiteModal } from '@/components/CreateSiteModal';

interface CreateSiteWizardProps {
    isOpen: boolean;
    onClose: () => void;
}

export const CreateSiteWizard: React.FC<CreateSiteWizardProps> = ({ isOpen, onClose }) => {
    const router = useRouter();

    // Initialize Supabase Client
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const handleCreateSite = async (siteData: any) => {
        // 1. Close Modal immediately or keep open with loading state?
        // standard pattern: show loading, keep modal open or close it.
        // The previous implementation closed it immediately.
        onClose();

        const loadingToast = toast.loading('جاري إنشاء موقعك الجديد...');

        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                toast.dismiss(loadingToast);
                toast.error('جلسة المستخدم غير صالحة');
                router.push('/login');
                return;
            }

            const { data, error } = await supabase
                .from('sites')
                .insert({
                    name: siteData.name,
                    subdomain: siteData.subdomain,
                    user_id: user.id,
                    settings: {
                        template: siteData.templateId,
                        language: siteData.language
                    },
                })
                .select()
                .single();

            if (error) {
                toast.dismiss(loadingToast);
                if (error.code === '23505') {
                    // Unique violation code
                    toast.error('هذا الرابط (Subdomain) مستخدم بالفعل، حاول مرة أخرى.');
                    // Optionally re-open modal here if we wanted to be fancy
                } else {
                    console.error("Create Site Error:", error);
                    toast.error('حدث خطأ أثناء إنشاء الموقع.');
                }
                return;
            }

            toast.dismiss(loadingToast);
            toast.success(`تم إنشاء "${siteData.name}" بنجاح! 🚀`);

            // Redirect to editor
            router.push(`/editor/site/${data.id}`);

        } catch (err) {
            console.error('Unexpected Error:', err);
            toast.dismiss(loadingToast);
            toast.error('حدث خطأ غير متوقع.');
        }
    };

    return (
        <CreateSiteModal
            isOpen={isOpen}
            onClose={onClose}
            onCreate={handleCreateSite}
        />
    );
};

import { createClient } from '@/lib/supabase/server';
import FunnelForm from '@/components/funnel/FunnelForm';
import { redirect } from 'next/navigation';

export default async function TestFormPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        // For testing purposes, if no user is logged in, use a dummy redirect or show error
        // But request said redirect to /login
        redirect('/login');
    }

    return (
        <div className="min-h-screen bg-slate-50 p-8 pt-20 flex flex-col items-center justify-start rtl" dir="rtl">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">اختبار نماذج الأقماع</h1>
            <p className="text-slate-500 mb-12">الصفحة مخصصة لاختبار مكون الفلتر قبل نشره.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full max-w-5xl items-start">
                {/* Column 1: Lead Form */}
                <div className="space-y-4">
                    <div className="text-center mb-4">
                        <span className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-xs font-bold">Lead (عميل محتمل)</span>
                    </div>
                    <FunnelForm
                        type="lead"
                        title="انضم لقائمتنا البريدية"
                        funnelId="test-funnel-1"
                        ownerId={user.id}
                    />
                    <p className="text-center text-xs text-slate-400">حقول: الاسم، الهاتف</p>
                </div>

                {/* Column 2: Sale Form */}
                <div className="space-y-4">
                    <div className="text-center mb-4">
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">Sale (مبيعة)</span>
                    </div>
                    <FunnelForm
                        type="sale"
                        title="اشترِ المنتج الآن (50 د.ل)"
                        funnelId="test-funnel-2"
                        ownerId={user.id}
                    />
                    <p className="text-center text-xs text-slate-400">حقول: الاسم، الهاتف، العنوان، ملاحظات</p>
                </div>
            </div>
        </div>
    );
}

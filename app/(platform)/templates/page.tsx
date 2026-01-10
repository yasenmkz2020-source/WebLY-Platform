// import { db } from "@/lib/db";
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Edit } from 'lucide-react';

// NOTE: Since the user is mixing Prisma/Supabase instructions,
// We will try BOTH to be extremely robust. 
// If `db` (Prisma) fails, we fallback to Supabase Client.

export default async function TemplatesGallery() {
    let templates: any[] = [];
    let fetchMethod = "Prisma";

    // try {
    //     // Attempt 1: Prisma
    //     console.log("🔍 Fetching Templates via Prisma...");
    //     templates = await db.funnelTemplate.findMany({
    //         orderBy: { createdAt: 'asc' }
    //     });
    //     console.log(`✅ Prisma found ${templates.length} templates.`);
    // } catch (prismaError) {
    //     console.warn("⚠️ Prisma Fetch Failed (Table might be missing or schema mismatch). Falling back to Supabase Client.", prismaError);
    fetchMethod = "Supabase";

    // Attempt 2: Supabase
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from('funnel_templates')
            .select('*')
            .eq('is_system', true)
            .order('created_at', { ascending: true });

        if (error) throw error;
        console.log(`✅ Supabase found ${data?.length} templates.`);
        templates = data || [];
    } catch (sbError: any) {
        console.error("❌ All Fetch Methods Failed:", sbError);
        return (
            <div className="p-10 text-red-500 border border-red-200 bg-red-50 rounded-lg m-8">
                <h3 className="font-bold">Database Error</h3>
                <p>Could not load templates via Prisma OR Supabase.</p>
                <p className="font-mono text-xs mt-2 text-red-800">{sbError.message}</p>
            </div>
        );
    }
    // }

    return (
        <div className="p-8 flex flex-col gap-6 font-sans text-right" dir="rtl">
            <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-dashed border-blue-200">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">قوالب النظام (Master Templates)</h1>
                    <p className="text-gray-500">
                        {fetchMethod === 'Prisma' ? '⚡ loaded via Prisma' : '☁️ loaded via Supabase'} — Total: {templates.length}
                    </p>
                </div>
                <div className="text-4xl">🛠️</div>
            </div>

            {templates.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-20 bg-slate-50 border-2 border-dashed border-gray-300 rounded-xl gap-6">
                    <div className="text-6xl text-gray-200">📭</div>
                    <div className="text-center">
                        <p className="text-xl font-bold text-gray-700 mb-2">لا توجد قوالب حالياً</p>
                        <p className="text-gray-500 mb-6">قاعدة البيانات فارغة. يرجى تشغيل عملية التنشيط.</p>
                        <Link
                            href="/api/admin/reset-templates"
                            target="_blank"
                            className="bg-orange-500 text-white px-8 py-3 rounded-lg hover:bg-orange-600 transition font-bold shadow-lg shadow-orange-200"
                        >
                            ⚡ تشغيل التنشيط (Run Seeder)
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {templates.map((template) => (
                        <div
                            key={template.id}
                            className="flex flex-col bg-white border-2 border-slate-100 hover:border-blue-500 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl group"
                        >
                            {/* Thumbnail Area */}
                            <div className="aspect-video bg-slate-100 flex items-center justify-center relative overflow-hidden">
                                {template.thumbnail && !template.thumbnail.includes("placeholder") ? (
                                    <img src={template.thumbnail} alt={template.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-5xl opacity-30 group-hover:scale-110 transition-transform duration-500">
                                        {template.name.includes("Lead") ? "📧" : (template.name.includes("Launch") ? "🚀" : "📦")}
                                    </span>
                                )}
                                <div className="absolute top-2 right-2 bg-blue-600/90 text-white text-[10px] px-2 py-0.5 rounded shadow backdrop-blur-sm">
                                    MASTER
                                </div>
                            </div>

                            <div className="p-5 flex flex-col flex-1">
                                <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1" title={template.name}>{template.name}</h3>
                                <p className="text-sm text-gray-500 mb-5 line-clamp-2 h-10">{template.description}</p>

                                <Link
                                    // href={`/editor/template/${template.id}`} 
                                    // Based on previous step, user asked for /editor/template/[id] sometimes, 
                                    // but earlier we built /funnels/template/[id]. 
                                    // Let's stick to the route we actually created: app/(builder)/funnels/template/[id]
                                    href={`/funnels/template/${template.id}`}
                                    className="mt-auto block w-full bg-slate-900 text-white text-center py-2.5 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Edit size={16} />
                                    <span>تصميم (Design)</span>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

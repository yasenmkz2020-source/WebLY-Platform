import { db } from "@/lib/db";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function TemplatesPage() {
    // Simple, direct fetch
    const templates = await db.funnelTemplate.findMany();

    return (
        <div className="p-10" dir="rtl">
            <h1 className="text-3xl font-bold mb-6">قوالب النظام ({templates.length})</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {templates.map((t) => (
                    <div key={t.id} className="border-2 rounded-xl p-6 hover:border-blue-500 bg-white shadow-sm">
                        <h2 className="font-bold text-xl">{t.name}</h2>
                        <p className="text-gray-500 text-sm mb-4">{t.description}</p>
                        <Link
                            href={`/editor/template/${t.id}`}
                            className="block w-full bg-blue-600 text-white text-center py-2 rounded font-bold"
                        >
                            تصميم (Design)
                        </Link>
                    </div>
                ))}
            </div>

            {templates.length === 0 && (
                <div className="text-red-500 font-bold border-2 border-red-200 p-4 rounded bg-red-50">
                    ⚠ Connected to DB, but table is empty.
                    (Go to Supabase &gt; Table Editor to verify rows exist)
                </div>
            )}
        </div>
    );
}

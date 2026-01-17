import { db } from "@/lib/db";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function TemplatesGallery() {
    let templates: any[] = [];
    let debugError = "";

    try {
        // Try Prisma Fetch first
        templates = await db.funnelTemplate.findMany();
    } catch (e: any) {
        debugError = e.message;
        // Fallback to absolute Raw SQL if Prisma fails
        try {
            templates = await db.$queryRawUnsafe('SELECT * FROM "FunnelTemplate"');
        } catch (innerE: any) {
            debugError += " | Raw SQL also failed: " + innerE.message;
        }
    }

    return (
        <div className="p-8 flex flex-col gap-6" dir="rtl">
            <h1 className="text-3xl font-bold font-sans text-right">قوالب النظام (Master Templates)</h1>

            {templates.length === 0 ? (
                <div className="p-10 border-2 border-dashed rounded-xl text-center bg-gray-50">
                    <p className="text-red-500 font-bold mb-2">Error Debug: {debugError}</p>
                    <p className="text-gray-600">إذا كانت الجداول موجودة في Supabase، يرجى تشغيل الأمر التالي في Terminal:</p>
                    <code className="block bg-black text-green-400 p-4 rounded mt-4 text-left">
                        npx prisma generate
                    </code>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {templates.map((template: any) => (
                        <div key={template.id} className="p-4 border-2 flex flex-col gap-4 hover:shadow-lg transition bg-white rounded-xl">
                            <div className="aspect-video bg-blue-50 flex items-center justify-center text-4xl">📐</div>
                            <h3 className="font-bold text-lg text-right">{template.name}</h3>
                            <Link
                                href={`/editor/template/${template.id}`}
                                className="bg-blue-600 text-white text-center py-2 rounded-md font-bold"
                            >
                                فتح المحرر (Design)
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

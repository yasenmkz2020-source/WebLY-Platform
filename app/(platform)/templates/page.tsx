import { db } from "@/lib/db";

export default async function Page() {
    const data = await db.funnelTemplate.findMany();

    return (
        <div className="p-10" dir="rtl">
            <h1 className="text-2xl font-bold mb-4">قوالب النظام ({data.length})</h1>
            <div className="bg-slate-900 rounded-lg p-6 overflow-auto">
                <pre className="text-blue-400 text-xs font-mono">
                    {JSON.stringify(data, null, 2)}
                </pre>
            </div>
        </div>
    )
}

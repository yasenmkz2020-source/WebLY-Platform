import { db } from "@/lib/db";

export default async function Page() {
    const data = await db.funnelTemplate.findMany();
    return (
        <div className="p-10" dir="rtl">
            <h1 className="text-2xl font-bold">قوالب النظام ({data.length})</h1>
            <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
    )
}

import { NextResponse } from 'next/server';

// import { db } from '@/lib/db'; // UNCOMMENT THIS when you link your DB

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { id, content } = body;

        console.log(`Saving page ${id}...`);

        // 🛑 TODO: CONNECT TO YOUR ACTUAL DATABASE HERE
        // Example with Prisma:
        // await db.page.update({
        //   where: { id: id },
        //   data: { content: content } // content column should be type JSON or TEXT
        // });

        // For now, we simulate a success so the UI works:
        return NextResponse.json({ success: true, message: 'Page saved to database' });

    } catch (error) {
        console.error('[PAGE_SAVE_ERROR]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

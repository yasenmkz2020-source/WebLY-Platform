import { NextResponse } from 'next/server';
// import { db } from '@/lib/db';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { full_name, email, phone, funnelId } = body;

        console.log('🎉 New Lead Received:', body);

        // 🛑 TODO: CONNECT TO YOUR DASHBOARD DB
        // await db.contact.create({
        //   data: {
        //     name: full_name,
        //     email: email,
        //     phone: phone,
        //     source: funnelId,
        //     tags: ['New Lead']
        //   }
        // });

        return NextResponse.json({ success: true });

    } catch (error) {
        return new NextResponse('Error', { status: 500 });
    }
}

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const period = await db.period.findUnique({
            where: { id },
            include: {
                income: {
                    orderBy: {
                        date: 'desc',
                    },
                },
                expenses: {
                    include: {
                        category: true,
                    },
                    orderBy: {
                        date: 'desc',
                    },
                },
            },
        });

        if (!period) {
            return NextResponse.json(
                { error: 'Period not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(period);
    } catch (error) {
        console.error('Error fetching period:', error);
        return NextResponse.json(
            { error: 'Failed to fetch period' },
            { status: 500 }
        );
    }
}

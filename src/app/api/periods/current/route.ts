import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Get the current period (period that includes today's date)
export async function GET() {
    try {
        const today = new Date();

        const currentPeriod = await db.period.findFirst({
            where: {
                AND: [
                    { startDate: { lte: today } },
                    { endDate: { gte: today } },
                ],
            },
            include: {
                income: true,
                expenses: {
                    include: {
                        category: true,
                    },
                },
            },
        });

        if (!currentPeriod) {
            return NextResponse.json(
                { error: 'No current period found' },
                { status: 404 }
            );
        }

        return NextResponse.json(currentPeriod);
    } catch (error) {
        console.error('Error fetching current period:', error);
        return NextResponse.json(
            { error: 'Failed to fetch current period' },
            { status: 500 }
        );
    }
}

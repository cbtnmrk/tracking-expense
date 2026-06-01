import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - List all periods (optionally filter by date range)
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const periods = await db.period.findMany({
            where: {
                ...(startDate && endDate && {
                    // Check for date overlap: period overlaps if it starts before or on query endDate
                    // and ends on or after query startDate
                    startDate: { lte: new Date(endDate) },
                    endDate: { gte: new Date(startDate) },
                }),
            },
            orderBy: {
                startDate: 'desc',
            },
            include: {
                _count: {
                    select: {
                        income: true,
                        expenses: true,
                    },
                },
            },
        });

        return NextResponse.json(periods);
    } catch (error) {
        console.error('Error fetching periods:', error);
        return NextResponse.json(
            { error: 'Failed to fetch periods' },
            { status: 500 }
        );
    }
}

// POST - Create a new period
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { startDate, endDate } = body;

        if (!startDate || !endDate) {
            return NextResponse.json(
                { error: 'startDate and endDate are required' },
                { status: 400 }
            );
        }

        const period = await db.period.create({
            data: {
                startDate: new Date(startDate),
                endDate: new Date(endDate),
            },
        });

        return NextResponse.json(period, { status: 201 });
    } catch (error) {
        console.error('Error creating period:', error);
        return NextResponse.json(
            { error: 'Failed to create period' },
            { status: 500 }
        );
    }
}

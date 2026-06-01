import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { findOrCreatePeriod } from '@/lib/periodHelpers';

// GET - List income entries (optionally filtered by period)
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const periodId = searchParams.get('periodId');

        const income = await db.income.findMany({
            where: periodId ? { periodId } : undefined,
            orderBy: {
                date: 'desc',
            },
            include: {
                period: true,
            },
        });

        return NextResponse.json(income);
    } catch (error) {
        console.error('Error fetching income:', error);
        return NextResponse.json(
            { error: 'Failed to fetch income' },
            { status: 500 }
        );
    }
}

// POST - Create a new income entry
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { source, amount, date } = body;

        if (!source || !amount || !date) {
            return NextResponse.json(
                { error: 'source, amount, and date are required' },
                { status: 400 }
            );
        }

        // Auto-generate or find period based on date
        const transactionDate = new Date(date);
        const period = await findOrCreatePeriod(transactionDate);

        const income = await db.income.create({
            data: {
                periodId: period.id,
                source,
                amount: parseFloat(amount),
                date: transactionDate,
            },
            include: {
                period: true,
            },
        });

        return NextResponse.json(income, { status: 201 });
    } catch (error) {
        console.error('Error creating income:', error);
        return NextResponse.json(
            { error: 'Failed to create income' },
            { status: 500 }
        );
    }
}

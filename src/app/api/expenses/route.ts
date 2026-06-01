import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { findOrCreatePeriod } from '@/lib/periodHelpers';

// GET - List expenses (optionally filtered by period or category)
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const periodId = searchParams.get('periodId');
        const categoryId = searchParams.get('categoryId');

        const expenses = await db.expense.findMany({
            where: {
                ...(periodId && { periodId }),
                ...(categoryId && { categoryId }),
            },
            orderBy: {
                date: 'desc',
            },
            include: {
                category: true,
                period: true,
            },
        });

        return NextResponse.json(expenses);
    } catch (error) {
        console.error('Error fetching expenses:', error);
        return NextResponse.json(
            { error: 'Failed to fetch expenses' },
            { status: 500 }
        );
    }
}

// POST - Create a new expense
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            categoryId,
            description,
            amount,
            date,
            paidBy,
            isRecurring,
            notes
        } = body;

        if (!categoryId || !description || !amount || !date) {
            return NextResponse.json(
                { error: 'categoryId, description, amount, and date are required' },
                { status: 400 }
            );
        }

        // Auto-generate or find period based on date
        const transactionDate = new Date(date);
        const period = await findOrCreatePeriod(transactionDate);

        const expense = await db.expense.create({
            data: {
                periodId: period.id,
                categoryId,
                description,
                amount: parseFloat(amount),
                date: transactionDate,
                paidBy: paidBy || null,
                isRecurring: isRecurring || false,
                notes: notes || null,
            },
            include: {
                category: true,
                period: true,
            },
        });

        return NextResponse.json(expense, { status: 201 });
    } catch (error) {
        console.error('Error creating expense:', error);
        return NextResponse.json(
            { error: 'Failed to create expense' },
            { status: 500 }
        );
    }
}

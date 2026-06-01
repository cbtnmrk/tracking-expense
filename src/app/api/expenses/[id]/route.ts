import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Get a single expense
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const expense = await db.expense.findUnique({
            where: { id },
            include: {
                category: true,
                period: true,
            },
        });

        if (!expense) {
            return NextResponse.json(
                { error: 'Expense not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(expense);
    } catch (error) {
        console.error('Error fetching expense:', error);
        return NextResponse.json(
            { error: 'Failed to fetch expense' },
            { status: 500 }
        );
    }
}

// PATCH - Update an expense
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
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

        const expense = await db.expense.update({
            where: { id },
            data: {
                ...(categoryId && { categoryId }),
                ...(description && { description }),
                ...(amount && { amount: parseFloat(amount) }),
                ...(date && { date: new Date(date) }),
                ...(paidBy !== undefined && { paidBy }),
                ...(isRecurring !== undefined && { isRecurring }),
                ...(notes !== undefined && { notes }),
            },
            include: {
                category: true,
                period: true,
            },
        });

        return NextResponse.json(expense);
    } catch (error) {
        console.error('Error updating expense:', error);
        return NextResponse.json(
            { error: 'Failed to update expense' },
            { status: 500 }
        );
    }
}

// DELETE - Delete an expense
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await db.expense.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting expense:', error);
        return NextResponse.json(
            { error: 'Failed to delete expense' },
            { status: 500 }
        );
    }
}

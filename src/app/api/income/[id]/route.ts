import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Get a single income entry
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const income = await db.income.findUnique({
            where: { id },
            include: {
                period: true,
            },
        });

        if (!income) {
            return NextResponse.json(
                { error: 'Income entry not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(income);
    } catch (error) {
        console.error('Error fetching income:', error);
        return NextResponse.json(
            { error: 'Failed to fetch income' },
            { status: 500 }
        );
    }
}

// PATCH - Update an income entry
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { source, amount, date } = body;

        const income = await db.income.update({
            where: { id },
            data: {
                ...(source && { source }),
                ...(amount && { amount: parseFloat(amount) }),
                ...(date && { date: new Date(date) }),
            },
            include: {
                period: true,
            },
        });

        return NextResponse.json(income);
    } catch (error) {
        console.error('Error updating income:', error);
        return NextResponse.json(
            { error: 'Failed to update income' },
            { status: 500 }
        );
    }
}

// DELETE - Delete an income entry
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await db.income.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting income:', error);
        return NextResponse.json(
            { error: 'Failed to delete income' },
            { status: 500 }
        );
    }
}

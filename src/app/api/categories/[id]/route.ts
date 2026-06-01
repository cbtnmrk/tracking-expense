import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Get a single category
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const category = await db.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        expenses: true,
                    },
                },
            },
        });

        if (!category) {
            return NextResponse.json(
                { error: 'Category not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(category);
    } catch (error) {
        console.error('Error fetching category:', error);
        return NextResponse.json(
            { error: 'Failed to fetch category' },
            { status: 500 }
        );
    }
}

// PATCH - Update a category
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { name, icon, color, isRecurring, defaultAmount } = body;

        const category = await db.category.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(icon !== undefined && { icon }),
                ...(color !== undefined && { color }),
                ...(isRecurring !== undefined && { isRecurring }),
                ...(defaultAmount !== undefined && {
                    defaultAmount: defaultAmount ? parseFloat(defaultAmount) : null
                }),
            },
        });

        return NextResponse.json(category);
    } catch (error) {
        console.error('Error updating category:', error);
        return NextResponse.json(
            { error: 'Failed to update category' },
            { status: 500 }
        );
    }
}

// DELETE - Delete a category
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        // Check if category has expenses
        const category = await db.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        expenses: true,
                    },
                },
            },
        });

        if (!category) {
            return NextResponse.json(
                { error: 'Category not found' },
                { status: 404 }
            );
        }

        if (category._count.expenses > 0) {
            return NextResponse.json(
                { error: 'Cannot delete category with existing expenses' },
                { status: 400 }
            );
        }

        await db.category.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting category:', error);
        return NextResponse.json(
            { error: 'Failed to delete category' },
            { status: 500 }
        );
    }
}

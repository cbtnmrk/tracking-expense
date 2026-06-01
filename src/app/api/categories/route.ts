import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - List all categories
export async function GET() {
    try {
        const categories = await db.category.findMany({
            orderBy: {
                name: 'asc',
            },
            include: {
                _count: {
                    select: {
                        expenses: true,
                    },
                },
            },
        });

        return NextResponse.json(categories);
    } catch (error) {
        console.error('Error fetching categories:', error);
        return NextResponse.json(
            { error: 'Failed to fetch categories' },
            { status: 500 }
        );
    }
}

// POST - Create a new category
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, icon, color, isRecurring, defaultAmount } = body;

        if (!name) {
            return NextResponse.json(
                { error: 'name is required' },
                { status: 400 }
            );
        }

        const category = await db.category.create({
            data: {
                name,
                icon: icon || null,
                color: color || null,
                isRecurring: isRecurring || false,
                defaultAmount: defaultAmount ? parseFloat(defaultAmount) : null,
            },
        });

        return NextResponse.json(category, { status: 201 });
    } catch (error) {
        console.error('Error creating category:', error);
        return NextResponse.json(
            { error: 'Failed to create category' },
            { status: 500 }
        );
    }
}

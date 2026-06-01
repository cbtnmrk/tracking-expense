import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const periodId = searchParams.get('periodId');

        if (!periodId) {
            return NextResponse.json(
                { error: 'periodId is required' },
                { status: 400 }
            );
        }

        // Get period details
        const period = await db.period.findUnique({
            where: { id: periodId },
            include: {
                income: true,
                expenses: {
                    include: {
                        category: true,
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

        // Calculate category breakdown
        const categoryBreakdown = period.expenses.reduce((acc, expense) => {
            const categoryId = expense.category.id;
            const categoryName = expense.category.name;
            const categoryIcon = expense.category.icon;
            const categoryColor = expense.category.color;

            if (!acc[categoryId]) {
                acc[categoryId] = {
                    id: categoryId,
                    name: categoryName,
                    icon: categoryIcon,
                    color: categoryColor,
                    total: 0,
                    count: 0,
                    expenses: [],
                };
            }

            acc[categoryId].total += Number(expense.amount);
            acc[categoryId].count += 1;
            acc[categoryId].expenses.push(expense);

            return acc;
        }, {} as Record<string, any>);

        // Convert to array and sort by total
        const categoryBreakdownArray = Object.values(categoryBreakdown).sort(
            (a: any, b: any) => b.total - a.total
        );

        // Calculate totals
        const totalIncome = period.income.reduce(
            (sum, item) => sum + Number(item.amount),
            0
        );
        const totalExpenses = period.expenses.reduce(
            (sum, item) => sum + Number(item.amount),
            0
        );

        return NextResponse.json({
            period: {
                id: period.id,
                startDate: period.startDate,
                endDate: period.endDate,
            },
            totalIncome,
            totalExpenses,
            balance: totalIncome - totalExpenses,
            categoryBreakdown: categoryBreakdownArray,
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        return NextResponse.json(
            { error: 'Failed to fetch analytics' },
            { status: 500 }
        );
    }
}

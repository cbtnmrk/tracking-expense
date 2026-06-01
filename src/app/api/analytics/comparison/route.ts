import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentPeriod, getPreviousPeriod } from '@/lib/periodUtils';

export async function GET(request: Request) {
    try {
        // Get periodId from query params if provided
        const { searchParams } = new URL(request.url);
        const periodId = searchParams.get('periodId');

        let targetPeriod;
        let targetPeriodDates;

        if (periodId) {
            // Use specified period
            targetPeriod = await db.period.findUnique({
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

            if (!targetPeriod) {
                return NextResponse.json(
                    { error: 'Period not found' },
                    { status: 404 }
                );
            }

            targetPeriodDates = {
                startDate: targetPeriod.startDate,
                endDate: targetPeriod.endDate,
            };
        } else {
            // Use current period (backward compatibility)
            targetPeriodDates = getCurrentPeriod();
            targetPeriod = await db.period.findFirst({
                where: {
                    startDate: { lte: targetPeriodDates.endDate },
                    endDate: { gte: targetPeriodDates.startDate },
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
        }

        // Get previous period dates
        const previousPeriodDates = getPreviousPeriod(targetPeriodDates);

        // Find previous period from database using date overlap
        const previousPeriod = await db.period.findFirst({
            where: {
                startDate: { lte: previousPeriodDates.endDate },
                endDate: { gte: previousPeriodDates.startDate },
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

        // Calculate current period stats
        const currentIncome = targetPeriod?.income.reduce(
            (sum, item) => sum + Number(item.amount),
            0
        ) || 0;
        const currentExpenses = targetPeriod?.expenses.reduce(
            (sum, item) => sum + Number(item.amount),
            0
        ) || 0;

        // Calculate previous period stats
        const previousIncome = previousPeriod?.income.reduce(
            (sum, item) => sum + Number(item.amount),
            0
        ) || 0;
        const previousExpenses = previousPeriod?.expenses.reduce(
            (sum, item) => sum + Number(item.amount),
            0
        ) || 0;

        // Calculate changes
        const incomeChange = currentIncome - previousIncome;
        const expensesChange = currentExpenses - previousExpenses;
        const balanceChange =
            (currentIncome - currentExpenses) - (previousIncome - previousExpenses);

        return NextResponse.json({
            current: {
                period: targetPeriodDates,
                income: currentIncome,
                expenses: currentExpenses,
                balance: currentIncome - currentExpenses,
            },
            previous: {
                period: previousPeriodDates,
                income: previousIncome,
                expenses: previousExpenses,
                balance: previousIncome - previousExpenses,
            },
            changes: {
                income: incomeChange,
                expenses: expensesChange,
                balance: balanceChange,
                incomePercent:
                    previousIncome > 0 ? (incomeChange / previousIncome) * 100 : 0,
                expensesPercent:
                    previousExpenses > 0 ? (expensesChange / previousExpenses) * 100 : 0,
            },
        });
    } catch (error) {
        console.error('Error fetching period comparison:', error);
        return NextResponse.json(
            { error: 'Failed to fetch period comparison' },
            { status: 500 }
        );
    }
}

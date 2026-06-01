import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentPeriod, getPreviousPeriod } from '@/lib/periodUtils';

export async function GET() {
    try {
        // Get current and previous period dates
        const currentPeriodDates = getCurrentPeriod();
        const previousPeriodDates = getPreviousPeriod(currentPeriodDates);

        // Find or get periods from database
        const currentPeriod = await db.period.findFirst({
            where: {
                startDate: currentPeriodDates.startDate,
                endDate: currentPeriodDates.endDate,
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

        const previousPeriod = await db.period.findFirst({
            where: {
                startDate: previousPeriodDates.startDate,
                endDate: previousPeriodDates.endDate,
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
        const currentIncome = currentPeriod?.income.reduce(
            (sum, item) => sum + Number(item.amount),
            0
        ) || 0;
        const currentExpenses = currentPeriod?.expenses.reduce(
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
                period: currentPeriodDates,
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

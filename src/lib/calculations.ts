import { Decimal } from '@prisma/client/runtime/library'

/**
 * Calculate total income for a period
 */
export function calculateTotalIncome(incomeSources: { amount: Decimal }[]): Decimal {
    return incomeSources.reduce(
        (total, source) => total.add(source.amount),
        new Decimal(0)
    )
}

/**
 * Calculate total expenses for a period
 */
export function calculateTotalExpenses(expenses: { amount: Decimal }[]): Decimal {
    return expenses.reduce(
        (total, expense) => total.add(expense.amount),
        new Decimal(0)
    )
}

/**
 * Calculate remaining balance
 */
export function calculateBalance(totalIncome: Decimal, totalExpenses: Decimal): Decimal {
    return totalIncome.sub(totalExpenses)
}

/**
 * Format currency (Philippine Peso)
 */
export function formatCurrency(amount: Decimal | number | string): string {
    const value = typeof amount === 'number' || typeof amount === 'string'
        ? new Decimal(amount)
        : amount

    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(value.toNumber())
}

/**
 * Calculate percentage of total
 */
export function calculatePercentage(amount: Decimal, total: Decimal): number {
    if (total.isZero()) return 0
    return amount.div(total).mul(100).toNumber()
}

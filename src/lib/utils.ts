import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

/**
 * Get bi-monthly period dates based on day (5th or 20th)
 */
export function getBiMonthlyPeriod(date: Date = new Date()): { startDate: Date; endDate: Date } {
    const year = date.getFullYear()
    const month = date.getMonth()
    const day = date.getDate()

    let startDate: Date
    let endDate: Date

    if (day < 20) {
        // First period (5th to 19th)
        startDate = new Date(year, month, 5)
        endDate = new Date(year, month, 19, 23, 59, 59)
    } else {
        // Second period (20th to 4th of next month)
        startDate = new Date(year, month, 20)
        endDate = new Date(year, month + 1, 4, 23, 59, 59)
    }

    return { startDate, endDate }
}

/**
 * Format date to readable string
 */
export function formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date
    return new Intl.DateTimeFormat('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(d)
}

/**
 * Format date to short string
 */
export function formatShortDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date
    return new Intl.DateTimeFormat('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(d)
}

/**
 * Format currency (Philippine Peso)
 */
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(amount)
}

/**
 * Utility functions for period management
 * Bi-monthly periods: 5th-19th and 20th-4th of each month
 */

export interface PeriodDates {
    startDate: Date;
    endDate: Date;
    label: string;
}

/**
 * Calculate period dates for a given date
 * Period 1: 5th to 19th
 * Period 2: 20th to 4th of next month
 */
export function getPeriodForDate(date: Date): PeriodDates {
    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();

    if (day >= 5 && day <= 19) {
        // First period: 5th to 19th of current month
        const startDate = new Date(year, month, 5, 0, 0, 0);
        const endDate = new Date(year, month, 19, 23, 59, 59);
        const label = `${formatMonthYear(startDate)} (5th-19th)`;
        return { startDate, endDate, label };
    } else if (day >= 20) {
        // Second period: 20th of current month to 4th of next month
        const startDate = new Date(year, month, 20, 0, 0, 0);
        const endDate = new Date(year, month + 1, 4, 23, 59, 59);
        const label = `${formatMonthYear(startDate)} (20th-4th)`;
        return { startDate, endDate, label };
    } else {
        // 1st to 4th: belongs to previous period (20th of previous month to 4th)
        const startDate = new Date(year, month - 1, 20, 0, 0, 0);
        const endDate = new Date(year, month, 4, 23, 59, 59);
        const label = `${formatMonthYear(startDate)} (20th-4th)`;
        return { startDate, endDate, label };
    }
}

/**
 * Get the current period dates
 */
export function getCurrentPeriod(): PeriodDates {
    return getPeriodForDate(new Date());
}

/**
 * Get the next period dates
 */
export function getNextPeriod(currentPeriod?: PeriodDates): PeriodDates {
    const basePeriod = currentPeriod || getCurrentPeriod();
    // Add one day after current period ends to get into next period
    const nextPeriodDate = new Date(basePeriod.endDate);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + 1);
    return getPeriodForDate(nextPeriodDate);
}

/**
 * Get the previous period dates
 */
export function getPreviousPeriod(currentPeriod?: PeriodDates): PeriodDates {
    const basePeriod = currentPeriod || getCurrentPeriod();
    // Subtract one day before current period starts to get into previous period
    const prevPeriodDate = new Date(basePeriod.startDate);
    prevPeriodDate.setDate(prevPeriodDate.getDate() - 1);
    return getPeriodForDate(prevPeriodDate);
}

/**
 * Format a date as "Month Year" (e.g., "January 2026")
 */
function formatMonthYear(date: Date): string {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Generate an array of period dates for a given year
 */
export function getPeriodsForYear(year: number): PeriodDates[] {
    const periods: PeriodDates[] = [];

    for (let month = 0; month < 12; month++) {
        // First period: 5th to 19th
        periods.push({
            startDate: new Date(year, month, 5, 0, 0, 0),
            endDate: new Date(year, month, 19, 23, 59, 59),
            label: `${new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} (5th-19th)`,
        });

        // Second period: 20th to 4th of next month
        periods.push({
            startDate: new Date(year, month, 20, 0, 0, 0),
            endDate: new Date(year, month + 1, 4, 23, 59, 59),
            label: `${new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} (20th-4th)`,
        });
    }

    return periods;
}

/**
 * Check if a period already exists in the database
 */
export function periodsMatch(period1: { startDate: Date; endDate: Date }, period2: { startDate: Date; endDate: Date }): boolean {
    return (
        period1.startDate.getTime() === period2.startDate.getTime() &&
        period1.endDate.getTime() === period2.endDate.getTime()
    );
}

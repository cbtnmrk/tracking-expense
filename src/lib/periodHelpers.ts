import { db } from '@/lib/db';
import { getPeriodForDate } from '@/lib/periodUtils';

/**
 * Find or create a period for the given date
 * Automatically creates periods based on the fixed 5th-19th and 20th-4th schedule
 */
export async function findOrCreatePeriod(date: Date) {
    const periodDates = getPeriodForDate(date);

    // Try to find existing period
    let period = await db.period.findFirst({
        where: {
            startDate: periodDates.startDate,
            endDate: periodDates.endDate,
        },
    });

    // Create if doesn't exist
    if (!period) {
        period = await db.period.create({
            data: {
                startDate: periodDates.startDate,
                endDate: periodDates.endDate,
            },
        });
    }

    return period;
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getBiMonthlyPeriod, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export function PeriodSelector() {
    const { startDate, endDate } = getBiMonthlyPeriod()

    return (
        <Card>
            <CardHeader>
                <CardTitle>Period</CardTitle>
                <CardDescription>Select or view current period</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                    <Button variant="outline" size="sm">
                        ← Previous
                    </Button>
                    <div className="text-center">
                        <p className="text-sm font-medium">
                            {formatDate(startDate)} - {formatDate(endDate)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">Current Period</p>
                    </div>
                    <Button variant="outline" size="sm">
                        Next →
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

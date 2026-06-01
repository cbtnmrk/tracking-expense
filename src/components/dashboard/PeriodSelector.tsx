'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { getCurrentPeriod, getNextPeriod, getPreviousPeriod, type PeriodDates } from '@/lib/periodUtils'

export function PeriodSelector() {
    const [currentPeriodDates, setCurrentPeriodDates] = useState<PeriodDates>(getCurrentPeriod())
    const [isCurrentPeriod, setIsCurrentPeriod] = useState(true)

    const handlePrevious = () => {
        const prev = getPreviousPeriod(currentPeriodDates)
        setCurrentPeriodDates(prev)
        setIsCurrentPeriod(false)
    }

    const handleNext = () => {
        const next = getNextPeriod(currentPeriodDates)
        setCurrentPeriodDates(next)
        // Check if this is the current period
        const current = getCurrentPeriod()
        setIsCurrentPeriod(
            next.startDate.getTime() === current.startDate.getTime() &&
            next.endDate.getTime() === current.endDate.getTime()
        )
    }

    const handleToday = () => {
        setCurrentPeriodDates(getCurrentPeriod())
        setIsCurrentPeriod(true)
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Period</CardTitle>
                <CardDescription>{currentPeriodDates.label}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                    <Button variant="outline" size="sm" onClick={handlePrevious}>
                        ← Previous
                    </Button>
                    <div className="text-center flex-1">
                        <p className="text-sm font-medium">
                            {formatDate(currentPeriodDates.startDate)} - {formatDate(currentPeriodDates.endDate)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                            {isCurrentPeriod ? 'Current Period' : 'Historical Period'}
                        </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleNext}>
                        Next →
                    </Button>
                </div>
                {!isCurrentPeriod && (
                    <div className="flex justify-center">
                        <Button variant="ghost" size="sm" onClick={handleToday}>
                            Go to Current Period
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

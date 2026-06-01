'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { getCurrentPeriod, getNextPeriod, getPreviousPeriod, type PeriodDates } from '@/lib/periodUtils'

interface PeriodSelectorProps {
    onPeriodChange?: (periodId: string | null, periodDates: PeriodDates) => void
}

export function PeriodSelector({ onPeriodChange }: PeriodSelectorProps) {
    const [currentPeriodDates, setCurrentPeriodDates] = useState<PeriodDates>(getCurrentPeriod())
    const [isCurrentPeriod, setIsCurrentPeriod] = useState(true)
    const [currentPeriodId, setCurrentPeriodId] = useState<string | null>(null)
    const isInitialMountRef = useRef(true)

    // Fetch period ID from database whenever period dates change
    useEffect(() => {
        const fetchPeriodId = async () => {
            try {
                const response = await fetch(
                    `/api/periods?startDate=${currentPeriodDates.startDate.toISOString()}&endDate=${currentPeriodDates.endDate.toISOString()}`
                )
                if (response.ok) {
                    const periods = await response.json()
                    if (periods.length > 0) {
                        const periodId = periods[0].id
                        setCurrentPeriodId(periodId)
                        // Only notify parent when user navigates (not on initial mount)
                        if (onPeriodChange && !isInitialMountRef.current) {
                            onPeriodChange(periodId, currentPeriodDates)
                        }
                    } else {
                        // No period found in database
                        setCurrentPeriodId(null)
                        if (onPeriodChange && !isInitialMountRef.current) {
                            onPeriodChange(null, currentPeriodDates)
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching period ID:', error)
            }
        }

        fetchPeriodId()

        // Mark as no longer initial mount after first fetch
        isInitialMountRef.current = false
    }, [currentPeriodDates.startDate, currentPeriodDates.endDate]) // Remove onPeriodChange from dependencies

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

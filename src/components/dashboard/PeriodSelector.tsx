'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { getCurrentPeriod, getNextPeriod, getPreviousPeriod, type PeriodDates } from '@/lib/periodUtils'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PeriodSelectorProps {
    periodDates?: PeriodDates | null
    onPeriodChange?: (periodId: string | null, periodDates: PeriodDates) => void
}

export function PeriodSelector({ periodDates, onPeriodChange }: PeriodSelectorProps) {
    const initialPeriodDates = periodDates ?? getCurrentPeriod()
    const [currentPeriodDates, setCurrentPeriodDates] = useState<PeriodDates>(initialPeriodDates)
    const [hasPreviousPeriod, setHasPreviousPeriod] = useState(false)
    const [hasNextPeriod, setHasNextPeriod] = useState(false)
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
                        // Only notify parent when user navigates (not on initial mount)
                        if (onPeriodChange && !isInitialMountRef.current) {
                            onPeriodChange(periodId, currentPeriodDates)
                        }
                    } else {
                        // No period found in database
                        if (onPeriodChange && !isInitialMountRef.current) {
                            onPeriodChange(null, currentPeriodDates)
                        }
                    }
                }

                // Check for previous period
                const prevPeriodDates = getPreviousPeriod(currentPeriodDates)
                const prevResponse = await fetch(
                    `/api/periods?startDate=${prevPeriodDates.startDate.toISOString()}&endDate=${prevPeriodDates.endDate.toISOString()}`
                )
                if (prevResponse.ok) {
                    const prevPeriods = await prevResponse.json()
                    setHasPreviousPeriod(prevPeriods.length > 0)
                } else {
                    setHasPreviousPeriod(false)
                }

                // Check for next period
                const nextPeriodDates = getNextPeriod(currentPeriodDates)
                const nextResponse = await fetch(
                    `/api/periods?startDate=${nextPeriodDates.startDate.toISOString()}&endDate=${nextPeriodDates.endDate.toISOString()}`
                )
                if (nextResponse.ok) {
                    const nextPeriods = await nextResponse.json()
                    setHasNextPeriod(nextPeriods.length > 0)
                } else {
                    setHasNextPeriod(false)
                }
            } catch (error) {
                console.error('Error fetching period ID:', error)
            }
        }

        fetchPeriodId()

        // Mark as no longer initial mount after first fetch
        isInitialMountRef.current = false
    }, [currentPeriodDates, onPeriodChange])

    const handlePrevious = () => {
        const prev = getPreviousPeriod(currentPeriodDates)
        setCurrentPeriodDates(prev)
    }

    const handleNext = () => {
        const next = getNextPeriod(currentPeriodDates)
        setCurrentPeriodDates(next)
    }

    return (
        <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-2 text-center">
            <p className="text-xs font-medium uppercase text-muted-foreground">
                Period
            </p>
            <div className="flex w-full items-center justify-center gap-3">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handlePrevious}
                    disabled={!hasPreviousPeriod}
                    aria-label="Previous period"
                    className="h-8 w-8"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <p className="min-w-0 text-sm font-medium sm:text-base">
                    {formatDate(currentPeriodDates.startDate)} - {formatDate(currentPeriodDates.endDate)}
                </p>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleNext}
                    disabled={!hasNextPeriod}
                    aria-label="Next period"
                    className="h-8 w-8"
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    )
}

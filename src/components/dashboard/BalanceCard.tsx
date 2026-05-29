import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/calculations'
import { Decimal } from '@prisma/client/runtime/library'

interface BalanceCardProps {
    totalIncome: Decimal
    totalExpenses: Decimal
    balance: Decimal
}

export function BalanceCard({ totalIncome, totalExpenses, balance }: BalanceCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Current Period Balance</CardTitle>
                <CardDescription>Your financial overview for this period</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Income</span>
                    <span className="text-lg font-semibold text-green-600">
                        {formatCurrency(totalIncome)}
                    </span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Expenses</span>
                    <span className="text-lg font-semibold text-red-600">
                        {formatCurrency(totalExpenses)}
                    </span>
                </div>
                <div className="pt-4 border-t">
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Remaining Balance</span>
                        <span className={`text-2xl font-bold ${balance.isPositive() ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(balance)}
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

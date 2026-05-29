import { PeriodSelector } from "@/components/dashboard/PeriodSelector";
import { BalanceCard } from "@/components/dashboard/BalanceCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Decimal } from "@prisma/client/runtime/library";

export default function Home() {
    // Temporary mock data - will be replaced with real data from database
    const mockTotalIncome = new Decimal(50000);
    const mockTotalExpenses = new Decimal(35000);
    const mockBalance = new Decimal(15000);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
                <p className="text-muted-foreground">
                    Welcome back! Here's your financial overview.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                <div className="lg:col-span-2">
                    <BalanceCard
                        totalIncome={mockTotalIncome}
                        totalExpenses={mockTotalExpenses}
                        balance={mockBalance}
                    />
                </div>
                <div>
                    <PeriodSelector />
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 mb-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Common tasks you can perform</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <Button className="w-full" variant="default">
                            + Add Expense
                        </Button>
                        <Button className="w-full" variant="outline">
                            + Add Income
                        </Button>
                        <Button className="w-full" variant="outline">
                            + Add Category
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent Expenses</CardTitle>
                        <CardDescription>Your latest transactions</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground text-center py-8">
                            No expenses yet. Add your first expense to get started.
                        </p>
                    </CardContent>
                </Card>
            </div>

        </div>
    );
}

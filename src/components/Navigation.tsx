import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function Navigation() {
    return (
        <nav className="border-b bg-white">
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="text-xl font-bold text-primary">
                            💰 Expense Tracker
                        </Link>
                        <div className="hidden md:flex items-center gap-4">
                            <Link href="/" className="text-sm font-medium hover:text-primary">
                                Dashboard
                            </Link>
                            <Link href="/income" className="text-sm font-medium hover:text-primary">
                                Income
                            </Link>
                            <Link href="/expenses" className="text-sm font-medium hover:text-primary">
                                Expenses
                            </Link>
                            <Link href="/categories" className="text-sm font-medium hover:text-primary">
                                Categories
                            </Link>
                            <Link href="/reports" className="text-sm font-medium hover:text-primary">
                                Reports
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm">
                            Settings
                        </Button>
                    </div>
                </div>
            </div>
        </nav>
    )
}

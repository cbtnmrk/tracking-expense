import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

interface SeedData {
    categories: Array<{
        name: string
        icon: string
        color: string
    }>
    periods: Array<{
        period: string
        startDate: string
        endDate: string
        income: Array<{
            source: string
            amount: number
            date: string
        }>
        expenses: Array<{
            category: string
            description: string
            amount: number
            date: string
        }>
    }>
}

async function main() {
    console.log('🌱 Starting database seed...')

    // Read seed data
    const seedDataPath = path.join(process.cwd(), 'seed-data.json')
    const seedData: SeedData = JSON.parse(fs.readFileSync(seedDataPath, 'utf-8'))

    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('🗑️  Clearing existing data...')
    await prisma.expense.deleteMany()
    await prisma.income.deleteMany()
    await prisma.period.deleteMany()
    await prisma.category.deleteMany()

    // Create categories
    console.log('📁 Creating categories...')
    const categoryMap = new Map<string, string>()

    for (const cat of seedData.categories) {
        const category = await prisma.category.create({
            data: {
                name: cat.name,
                icon: cat.icon,
                color: cat.color,
            },
        })
        categoryMap.set(cat.name, category.id)
        console.log(`   ✓ Created category: ${cat.name}`)
    }

    // Create income and expenses for each period
    console.log('\n💰 Creating periods with income and expenses...')

    for (const periodData of seedData.periods) {
        console.log(`\n📅 Processing ${periodData.period}...`)

        // Create period first
        const period = await prisma.period.create({
            data: {
                startDate: new Date(periodData.startDate),
                endDate: new Date(periodData.endDate),
            },
        })
        console.log(`   ✓ Created period: ${periodData.period}`)

        // Create income entries
        for (const income of periodData.income) {
            await prisma.income.create({
                data: {
                    source: income.source,
                    amount: income.amount,
                    date: new Date(income.date),
                    periodId: period.id,
                },
            })
            console.log(`   ✓ Income: ${income.source} - ₱${income.amount.toLocaleString()}`)
        }

        // Create expense entries
        for (const expense of periodData.expenses) {
            const categoryId = categoryMap.get(expense.category)
            if (!categoryId) {
                console.warn(`   ⚠️  Warning: Category '${expense.category}' not found for expense '${expense.description}'`)
                continue
            }

            await prisma.expense.create({
                data: {
                    description: expense.description,
                    amount: expense.amount,
                    date: new Date(expense.date),
                    categoryId: categoryId,
                    periodId: period.id,
                },
            })
            console.log(`   ✓ Expense: ${expense.description} - ₱${expense.amount.toLocaleString()} [${expense.category}]`)
        }
    }

    // Summary
    const totalCategories = await prisma.category.count()
    const totalPeriods = await prisma.period.count()
    const totalIncome = await prisma.income.count()
    const totalExpenses = await prisma.expense.count()

    console.log('\n✅ Seed completed successfully!')
    console.log(`\n📊 Summary:`)
    console.log(`   - Categories: ${totalCategories}`)
    console.log(`   - Periods: ${totalPeriods}`)
    console.log(`   - Income entries: ${totalIncome}`)
    console.log(`   - Expense entries: ${totalExpenses}`)
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

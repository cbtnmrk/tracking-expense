# Expense Tracking App

A modern expense tracking application built with Next.js, TypeScript, Prisma, and PostgreSQL.

## 🎯 Project Status

**Phase 1: Foundation** ✅ **COMPLETED**

### What's Implemented

- ✅ Next.js 15 project with TypeScript and App Router
- ✅ Tailwind CSS for styling
- ✅ Prisma ORM with PostgreSQL database schema
- ✅ shadcn/ui component library
- ✅ Basic application layout with navigation
- ✅ Dashboard structure with mock data
- ✅ Utility functions for calculations and date formatting
- ✅ Database models for Users, Households, Periods, Income, Expenses, and Categories

## 🚀 Getting Started

### Prerequisites

- Node.js 22.2.0 or compatible version
- PostgreSQL database
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   cd tracking-expense-app/tracking-expense
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Update the `.env` file with your PostgreSQL connection string:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/expense_tracker?schema=public"
   ```

4. **Run database migrations**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
tracking-expense/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── categories/        # Categories management page
│   │   ├── expenses/          # Expenses page
│   │   ├── income/            # Income management page
│   │   ├── reports/           # Reports and analytics page
│   │   ├── layout.tsx         # Root layout with navigation
│   │   ├── page.tsx           # Dashboard homepage
│   │   └── globals.css        # Global styles
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── BalanceCard.tsx      # Balance overview component
│   │   │   └── PeriodSelector.tsx   # Period selection component
│   │   ├── ui/                      # shadcn/ui components
│   │   └── Navigation.tsx           # Main navigation
│   └── lib/
│       ├── calculations.ts    # Financial calculation utilities
│       ├── db.ts              # Prisma client instance
│       └── utils.ts           # General utility functions
├── .env                       # Environment variables
├── package.json
└── tsconfig.json
```

## 🗄️ Database Schema

### Core Models

- **User**: User accounts
- **Household**: Family/group financial tracking
- **HouseholdMember**: Links users to households
- **Period**: Bi-monthly tracking periods
- **IncomeSource**: Income entries per period
- **Category**: Expense categories
- **Expense**: Individual expense transactions

### Key Features

- Bi-monthly period tracking (5th-19th and 20th-4th)
- Multi-user household support
- Decimal precision for financial amounts
- Recurring expense tracking
- Category-based organization

## 🛠️ Technology Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Database**: PostgreSQL
- **ORM**: Prisma 5.20.0
- **Utilities**: clsx, tailwind-merge

## 📋 Development Phases

### ✅ Phase 1: Foundation (Current - COMPLETED)
- [x] Setup Next.js project with TypeScript
- [x] Configure database (PostgreSQL + Prisma)
- [x] Design database schema
- [x] Create basic UI layout with shadcn/ui
- [x] Create navigation and routing structure

### 🔄 Phase 2: Core Features (Next - Week 3-4)
- [ ] Period management (create/select periods)
- [ ] Income entry and management
- [ ] Expense entry form
- [ ] Category CRUD operations
- [ ] Basic dashboard with current period view

### 📊 Phase 3: Calculations & Display (Week 5-6)
- [ ] Balance calculations
- [ ] Period rollover logic
- [ ] Expense list with filtering
- [ ] Category breakdown views
- [ ] Running balance display

### 🎨 Phase 4: Reporting & Polish (Week 7-8)
- [ ] Monthly summary reports
- [ ] Expense trends charts
- [ ] Category comparison
- [ ] Export functionality (CSV/PDF)
- [ ] Mobile responsive design
- [ ] PWA setup

## 🎯 Key Features (Planned)

1. **Bi-monthly Income Tracking**
   - Multiple income sources
   - Period-based organization (5th and 20th of each month)

2. **Expense Management**
   - Category-based tracking
   - Recurring and one-time expenses
   - Multi-person expense tracking (Mark, Shena, Shared)

3. **Financial Overview**
   - Real-time balance calculation
   - Period-to-period comparison
   - Category breakdown

4. **Reports & Analytics**
   - Monthly summaries
   - Spending trends
   - Budget tracking

## 🧪 Development Commands

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Generate Prisma client
npx prisma generate

# Push schema changes to database
npx prisma db push

# Open Prisma Studio (database GUI)
npx prisma studio
```

## 📝 Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/expense_tracker?schema=public"
NODE_ENV="development"
```

## 🤝 Contributing

This is a personal project, but suggestions and feedback are welcome!

## 📄 License

Private project - All rights reserved

## 📞 Support

For questions or issues, please refer to the project documentation in `app.md`.

---

**Last Updated**: Phase 1 Completion
**Next Milestone**: Phase 2 - Core Features Implementation

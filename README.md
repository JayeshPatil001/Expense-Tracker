# ExpenseIQ - Smart Expense Tracker

A full-stack expense tracking app built with the MERN stack. Keep track of your income, expenses, and budgets with beautiful charts and insights.

## What's Inside

- **Track Everything** - Add income and expenses, organize by categories, search and filter your transactions
- **Smart Budgets** - Set monthly budgets and get visual warnings when you're close to the limit
- **Beautiful Reports** - Charts and graphs showing where your money goes
- **Custom Categories** - Create your own categories with icons and colors
- **Dark Mode** - Easy on the eyes, day or night
- **Export Data** - Download your transactions as CSV anytime

## Quick Start

You'll need Node.js (18+) and MongoDB installed.

```bash
# Clone and install
git clone https://github.com/yourusername/expenseiq.git
cd expenseiq

# Backend setup
cd server
npm install
cp .env.example .env
# Edit .env - add your MongoDB connection and a secret key
npm run dev

# Frontend setup (new terminal)
cd client
npm install
npm run dev

# Open http://localhost:5173
```

## Environment Setup

Create `server/.env` with:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expenseiq
JWT_SECRET=your_secret_key_here_make_it_long
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

## Tech Stack

**Backend:** Node.js, Express, MongoDB, JWT authentication  
**Frontend:** React, Vite, Zustand, Recharts, React Router  
**Styling:** Custom CSS with dark/light themes

## Features

### For Your Money
- Add, edit, and delete transactions
- Filter by date, category, or type
- Search through your transaction history
- Monthly income and expense summaries
- Export to CSV

### Budgets
- Set budgets per category
- Visual progress bars
- Alerts when you're near or over budget
- See how much you have left to spend

### Reports
- 6-month trend charts
- Category breakdown pie charts
- Daily spending patterns
- Compare this month vs last month

### Personalization
- 16 default categories (or create your own)
- Choose your currency
- Dark and light themes
- Update your profile anytime

## Project Structure

```
expenseiq/
├── client/          # React frontend
│   ├── src/
│   │   ├── pages/       # Dashboard, Transactions, Budget, etc.
│   │   ├── components/  # Reusable UI components
│   │   ├── services/    # API calls
│   │   └── store/       # State management
│   └── package.json
│
└── server/          # Express backend
    ├── src/
    │   ├── controllers/ # Business logic
    │   ├── models/      # Database schemas
    │   ├── routes/      # API endpoints
    │   └── middleware/  # Auth, validation, errors
    └── package.json
```

## API Endpoints

```
Auth:        POST /api/auth/register, /api/auth/login
Transactions: GET/POST/PUT/DELETE /api/transactions
Budgets:     GET/POST/PUT/DELETE /api/budgets
Categories:  GET/POST/PUT/DELETE /api/categories
User:        GET/PUT /api/users/profile
```



## Contributing

Found a bug or have an idea? Open an issue or submit a pull request. All contributions are welcome!




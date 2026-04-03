# Zorvyn Finance Dashboard

A clean, modern, and fully functional Finance Dashboard built with React, Vite, and Tailwind CSS. It focuses on clarity, correctness, and predictability, providing an execution-safe SaaS-like experience.

### 🌐 **Live Demo:** [https://zorvynfrontend.netlify.app/](https://zorvynfrontend.netlify.app/)

## ✨ Features

- **Dashboard Overview**: Dynamic summary cards (Balance, Income, Expenses) with skeleton loaders. Actionable charts (Line chart for trends, Pie chart for categories).
- **Transactions Management**: Complete data table with search, category filtering, typing filtering, multi-column sorting, and pagination.
- **Insights Generator**: Real-time calculated insights including top spending category, most frequent transactions, and month-over-month trend.
- **Role-Based Access**: Toggle between 'Viewer' (Read-only) and 'Admin' (Write access) in the Navbar. Admins can add and edit transactions.
- **State Persistence**: Data and role preferences persist across sessions using LocalStorage.
- **Dark Mode**: Fully supports automatic system preference and manual theme toggling.
- **CSV Export**: Instantly export your transaction records to a CSV file.
- **Mobile Responsive**: Fully adaptive UI with a hamburger menu logic and touch-friendly cards.

## 🛠️ Tech Stack

- **React 19** (Functional Components + Hooks)
- **Vite** (Next Generation Frontend Tooling)
- **Tailwind CSS v4** (Utility-first CSS framework for rapid UI development)
- **Zustand** (A small, fast, and scalable state-management solution)
- **Recharts** (A composable charting library built on React components)
- **Lucide React** (Beautiful & consistent icons)

## 📂 Folder Structure

```
/src
  /components
    /layout       → Sidebar.jsx, Navbar.jsx
    /dashboard    → SummaryCard.jsx, ChartCard.jsx
    /transactions → TransactionTable.jsx, ModalForm.jsx
    /insights     → InsightCard.jsx
    /ui           → index.jsx (contains Button, Badge, EmptyState)
  /data           → mockData.js
  /store          → useStore.js
  App.jsx         → Main Application Layout & Controller
  main.jsx        → Entry Point
  index.css       → Global CSS + Tailwind config
```

## 🧠 State Management (Zustand)

Global state is centralized in `src/store/useStore.js`. It utilizes the `persist` middleware to automatically sync data with browser `localStorage`.
- **Primary Data**: `transactions[]` (Initialized with mock data).
- **UI State**: `role` (viewer/admin), and `filters` (search, sort, boundaries).
- No propagated prop-drilling. Components selectively subscribe to state slices. Derived data (like Top Expense Categories and Total Balances) is strictly calculated at runtime utilizing React's `useMemo` hooks, guaranteeing zero desyncs between base values.

## 👥 Role-Based Logic

- The Navbar houses a pill toggle that mutates the Zustand `role` state.
- **Viewer**: The default state. All CRUD UI interactions (Add Buttons, Action Columns, Edit Tools) are conditionally hidden (`role === 'admin'`).
- **Admin**: Grants full access to spawn the `ModalForm` to append items to the `transactions` array or perform in-place mutation of existing objects. Because all dashboard and insight metrics are derived dynamically, modifications instantly ripple back and recalculate visuals and charts across all tabs.

## 🚀 Setup Steps

1. **Clone or Download** the project repository.
2. Ensure you have Node.js installed.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## 🧩 Assumptions & Design Choices

- **Transaction IDs**: To circumvent the need for a real DB sequences or UUID external packages, new entries synthesize unique IDs using `Date.now()`.
- **Chart Safety**: The charting tools are bound behind `transactions.length > 0` safety guards to avoid generic array index bounds crashes in single-category or empty data scenarios.
- **Pagination Strategy**: Handled entirely on the client, slicing derived arrays via a mathematical index offset.
- **Mock Loading**: Emulated 500ms network penalty locally on SummaryCards to simulate authentic dashboard fetching behavior and utilize Tailwind's internal pulse animations.

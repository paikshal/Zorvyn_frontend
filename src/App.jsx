import React, { useState, useMemo, useEffect } from 'react';
import { Download, Wallet, ArrowUpRight, ArrowDownRight, Loader } from 'lucide-react';
import useStore from './store/useStore';

// Layout
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';

// UI
import { Button } from './components/ui';

// Dashboard
import SummaryCard from './components/dashboard/SummaryCard';
import { LineChartCard, PieChartCard } from './components/dashboard/ChartCard';

// Transactions
import TransactionTable from './components/transactions/TransactionTable';

// Insights
import { InsightsGrid } from './components/insights/InsightCard';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const { transactions } = useStore();

  // Mock API integration simulation
  useEffect(() => {
    // Simulate fetching data from a backend on initial load
    const timer = setTimeout(() => {
      setIsFetching(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  // ----- DASHBOARD CALCULATIONS -----
  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, curr) => {
        const amount = Number(curr.amount);
        if (curr.type === 'income') acc.income += amount;
        else acc.expense += amount;
        
        acc.balance = acc.income - acc.expense;
        return acc;
      },
      { income: 0, expense: 0, balance: 0 }
    );
  }, [transactions]);

  // Chart Data Preparation
  const chartData = useMemo(() => {
    // 1. Line Chart Data (Monthly Income vs Expense)
    const monthlyMap = {};
    transactions.forEach(t => {
      // Create 'YYYY-MM' key for sorting
      const date = new Date(t.date);
      const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      
      if (!monthlyMap[yearMonth]) {
        monthlyMap[yearMonth] = { sortKey: yearMonth, month: monthName, income: 0, expense: 0 };
      }
      
      if (t.type === 'income') {
        monthlyMap[yearMonth].income += Number(t.amount);
      } else {
        monthlyMap[yearMonth].expense += Number(t.amount);
      }
    });

    const lineData = Object.values(monthlyMap)
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
      .map(({ sortKey, ...rest }) => rest);

    // 2. Pie Chart Data (Expense Categories)
    const exactExpenses = transactions.filter(t => t.type === 'expense');
    const categoryMap = {};
    
    exactExpenses.forEach(t => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + Number(t.amount);
    });

    const pieData = Object.keys(categoryMap)
      .map(name => ({ name, value: categoryMap[name] }))
      .sort((a, b) => b.value - a.value); // Sort largest to smallest

    return { lineData, pieData };
  }, [transactions]);

  // ----- ACTIONS -----
  const handleExportCSV = () => {
    if (transactions.length === 0) return;
    
    const headers = ['ID', 'Date', 'Amount', 'Category', 'Type'];
    const rows = transactions.map(t => 
      `${t.id},${t.date},${t.amount},${t.category},${t.type}`
    );
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "transactions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView}
        isOpen={isMobileMenuOpen}
        setIsOpen={setIsMobileMenuOpen}
      />
      
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64 transition-all duration-300">
        <Navbar onMenuClick={() => setIsMobileMenuOpen(true)} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-800">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
                {currentView}
              </h1>
              
              {/* Optional: CSV Export Button */}
              {currentView === 'transactions' && (
                <Button variant="secondary" onClick={handleExportCSV} className="mt-4 sm:mt-0 text-sm py-1.5">
                  <Download size={16} className="mr-2" />
                  Export CSV
                </Button>
              )}
            </div>

            {isFetching ? (
              <div className="flex flex-col items-center justify-center h-64 animate-pulse">
                <Loader className="h-8 w-8 text-blue-500 animate-spin mb-4" />
                <p className="text-gray-500 dark:text-gray-400 font-medium tracking-wide">Fetching data from API...</p>
              </div>
            ) : (
              <>
                {/* 1. DASHBOARD VIEW */}
                {currentView === 'dashboard' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                      <SummaryCard title="Total Balance" value={totals.balance} icon={Wallet} color="blue" />
                      <SummaryCard title="Total Income" value={totals.income} icon={ArrowUpRight} color="green" />
                      <SummaryCard title="Total Expenses" value={totals.expense} icon={ArrowDownRight} color="red" />
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
                      <LineChartCard title="Income vs Expenses Trend" data={chartData.lineData} />
                      <PieChartCard title="Expenses by Category" data={chartData.pieData} />
                    </div>
                  </div>
                )}

                {/* 2. TRANSACTIONS VIEW */}
                {currentView === 'transactions' && (
                  <div className="animate-fade-in">
                    <TransactionTable />
                  </div>
                )}

                {/* 3. INSIGHTS VIEW */}
                {currentView === 'insights' && (
                  <div className="animate-fade-in">
                    <InsightsGrid transactions={transactions} />
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;

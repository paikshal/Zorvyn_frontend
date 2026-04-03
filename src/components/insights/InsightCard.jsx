import React from 'react';
import { TrendingUp, TrendingDown, Tag, Award, CreditCard, Activity } from 'lucide-react';

const InsightCard = ({ title, value, subtext, icon: Icon, trend }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 h-full">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</h3>
          <p className="text-xl font-bold text-gray-900 dark:text-white mb-2">{value}</p>
        </div>
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
          <Icon size={24} />
        </div>
      </div>
      
      <div className="mt-2 flex items-center text-sm">
        {trend && (
          <span className={`flex items-center font-medium mr-2 ${trend === 'up' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
            {trend === 'up' ? <TrendingUp size={16} className="mr-1" /> : <TrendingDown size={16} className="mr-1" />}
            {trend === 'up' ? '+' : ''}
          </span>
        )}
        <span className="text-gray-500 dark:text-gray-400">{subtext}</span>
      </div>
    </div>
  );
};

export const InsightsGrid = ({ transactions }) => {
  // Defensive check
  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <Activity className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" />
        <p>Not enough data to generate insights.</p>
      </div>
    );
  }

  // 1. Highest Spending Category
  const expensesByCategory = {};
  let totalExpenses = 0;
  
  // 2. Most Frequent Category
  const categoryFreq = {};

  // 3. Month over Month (Current vs Previous)
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  let currentMonthExpenses = 0;
  let previousMonthExpenses = 0;

  transactions.forEach(t => {
    // Frequency
    categoryFreq[t.category] = (categoryFreq[t.category] || 0) + 1;

    if (t.type === 'expense') {
      const amount = Number(t.amount);
      totalExpenses += amount;
      expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + amount;

      const date = new Date(t.date);
      const isCurrentMonth = date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      
      // Calculate previous month keeping year boundary in mind
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      const isPrevMonth = date.getMonth() === prevMonth && date.getFullYear() === prevYear;

      if (isCurrentMonth) currentMonthExpenses += amount;
      if (isPrevMonth) previousMonthExpenses += amount;
    }
  });

  // Calculate Highest Spend Category
  let highestSpendCat = 'N/A';
  let highestSpendAmount = 0;
  let highestSpendPercent = 0;

  Object.entries(expensesByCategory).forEach(([cat, amount]) => {
    if (amount > highestSpendAmount) {
      highestSpendAmount = amount;
      highestSpendCat = cat;
    }
  });

  if (totalExpenses > 0) {
    highestSpendPercent = ((highestSpendAmount / totalExpenses) * 100).toFixed(1);
  }

  // Calculate Most Frequent Category
  let mostFreqCat = 'N/A';
  let maxFreq = 0;
  Object.entries(categoryFreq).forEach(([cat, freq]) => {
    if (freq > maxFreq) {
      maxFreq = freq;
      mostFreqCat = cat;
    }
  });

  // Calculate MoM Change
  let momChangePercent = 0;
  let momTrend = null;
  let momText = 'No data for previous month';

  if (previousMonthExpenses > 0) {
    const change = currentMonthExpenses - previousMonthExpenses;
    momChangePercent = ((Math.abs(change) / previousMonthExpenses) * 100).toFixed(1);
    momTrend = change > 0 ? 'up' : 'down';
    momText = `${momChangePercent}% vs last month`;
  } else if (currentMonthExpenses > 0) {
    momTrend = 'up';
    momText = `No spend last month`;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <InsightCard 
        title="Top Expense Category"
        value={highestSpendCat}
        subtext={`${highestSpendPercent}% of total expenses ($${highestSpendAmount.toLocaleString()})`}
        icon={Tag}
      />
      <InsightCard 
        title="Most Frequent Category"
        value={mostFreqCat}
        subtext={`Appears in ${maxFreq} transactions`}
        icon={Award}
      />
      <InsightCard 
        title="Expense Trend (This Month)"
        value={`$${currentMonthExpenses.toLocaleString()}`}
        subtext={momText}
        icon={CreditCard}
        trend={momTrend}
      />
    </div>
  );
};

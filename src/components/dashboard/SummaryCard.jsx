import React, { useState, useEffect } from 'react';

const SummaryCard = ({ title, value, icon: Icon, color, isCurrency = true }) => {
  const [isLoading, setIsLoading] = useState(true);

  // Mock API delay for loading skeleton
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [value]); // Re-trigger skeleton on value change optionally, or just once. Let's do it just once on mount for better UX.

  const formattedValue = isCurrency 
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
    : value;

  const colorVariants = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    green: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
    red: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
        <div className={`p-2 rounded-lg ${colorVariants[color] || colorVariants.blue}`}>
          {Icon && <Icon size={20} />}
        </div>
      </div>
      
      <div className="mt-4">
        {isLoading ? (
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 animate-pulse"></div>
        ) : (
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{formattedValue}</p>
        )}
      </div>
    </div>
  );
};

export default SummaryCard;

import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp, Edit2, SearchX, FilePlus } from 'lucide-react';
import useStore from '../../store/useStore';
import { Badge, EmptyState, Button } from '../ui';
import ModalForm from './ModalForm';

const TransactionTable = () => {
  const { transactions, role, filters, setFilter } = useStore();
  
  // Local state for table pagination and editing
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  // Derived filtered & sorted data
  const filteredData = useMemo(() => {
    return transactions.filter(t => {
      const matchSearch = t.category.toLowerCase().includes(filters.search.toLowerCase());
      const matchType = filters.type === 'all' || t.type === filters.type;
      return matchSearch && matchType;
    }).sort((a, b) => {
      let valA = a[filters.sortBy];
      let valB = b[filters.sortBy];
      
      // Handle numeric sort for amount
      if (filters.sortBy === 'amount') {
        valA = Number(valA);
        valB = Number(valB);
      } else if (filters.sortBy === 'date') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      if (valA < valB) return filters.sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return filters.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [transactions, filters]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const handleSort = (field) => {
    if (filters.sortBy === field) {
      setFilter('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setFilter('sortBy', field);
      setFilter('sortOrder', 'desc');
    }
  };

  const handleEditClick = (transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleAddClick = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const SortIcon = ({ field }) => {
    if (filters.sortBy !== field) return <ChevronDown size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 ml-1 inline" />;
    return filters.sortOrder === 'asc' ? 
      <ChevronUp size={14} className="text-blue-600 ml-1 inline" /> : 
      <ChevronDown size={14} className="text-blue-600 ml-1 inline" />;
  };

  const hasAnyData = transactions.length > 0;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-1 gap-2 max-w-md">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search category..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.search}
              onChange={(e) => {
                setFilter('search', e.target.value);
                setCurrentPage(1); // Reset page on search
              }}
            />
          </div>
          
          <select 
            className="border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-no-repeat"
            value={filters.type}
            onChange={(e) => {
              setFilter('type', e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        {role === 'admin' && (
          <Button onClick={handleAddClick} className="flex-shrink-0">
            Add Transaction
          </Button>
        )}
      </div>

      {/* Table Area */}
      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        
        {!hasAnyData ? (
          <div className="p-8">
            <EmptyState 
              icon={FilePlus}
              title="No transactions yet" 
              message={role === 'admin' ? "Get started by adding your first transaction." : "Your dashboard is clean. Waiting for data."} 
            />
          </div>
        ) : filteredData.length === 0 ? (
          <div className="p-8">
            <EmptyState 
              icon={SearchX} 
              title="No results found" 
              message="No transactions match your current search or filter criteria." 
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400">
                    <th className="px-6 py-4 font-medium hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer group whitespace-nowrap" onClick={() => handleSort('date')}>
                      Date <SortIcon field="date" />
                    </th>
                    <th className="px-6 py-4 font-medium hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer group whitespace-nowrap" onClick={() => handleSort('amount')}>
                      Amount <SortIcon field="amount" />
                    </th>
                    <th className="px-6 py-4 font-medium">Category</th>
                    <th className="px-6 py-4 font-medium">Type</th>
                    {role === 'admin' && <th className="px-6 py-4 font-medium text-right text-transparent pointer-events-none select-none">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {paginatedData.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-300 whitespace-nowrap">
                        {new Date(t.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className={`px-6 py-4 text-sm font-medium whitespace-nowrap ${t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-gray-100'}`}>
                        {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        {t.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge type={t.type}>{t.type.charAt(0).toUpperCase() + t.type.slice(1)}</Badge>
                      </td>
                      {role === 'admin' && (
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button 
                            onClick={() => handleEditClick(t)}
                            className="p-1 rounded text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus:outline-none"
                            aria-label="Edit transaction"
                          >
                            <Edit2 size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Showing <span className="font-medium">{(currentPage - 1) * rowsPerPage + 1}</span> to <span className="font-medium">{Math.min(currentPage * rowsPerPage, filteredData.length)}</span> of <span className="font-medium">{filteredData.length}</span> results
                </p>
                <div className="flex gap-2">
                  <Button 
                    variant="secondary" 
                    className="!py-1.5 !px-3 text-sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  >
                    Prev
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="!py-1.5 !px-3 text-sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Admin Add/Edit Modal */}
      {role === 'admin' && (
        <ModalForm 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          transactionToEdit={editingTransaction} 
        />
      )}
    </div>
  );
};

export default TransactionTable;

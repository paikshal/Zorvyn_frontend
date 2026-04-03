import React, { useEffect, useState } from 'react';
import { Menu, Sun, Moon, Shield, Eye } from 'lucide-react';
import useStore from '../../store/useStore';

const Navbar = ({ onMenuClick }) => {
  const { role, setRole } = useStore();
  const [isDark, setIsDark] = useState(false);

  // Initialize theme from HTML element or system preference
  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (!isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const toggleRole = () => {
    setRole(role === 'viewer' ? 'admin' : 'viewer');
  };

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-16 flex items-center justify-between px-4 sm:px-6 z-30 sticky top-0">
      <div className="flex items-center">
        <button 
          onClick={onMenuClick}
          className="mr-4 lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
        >
          <Menu size={24} />
        </button>
      </div>

      <div className="flex items-center space-x-4">
        {/* Role Toggle */}
        <div className="flex items-center bg-gray-100 dark:bg-gray-900 rounded-full p-1 cursor-pointer" onClick={toggleRole}>
          <div className={`flex items-center px-3 py-1.5 rounded-full text-xs font-medium transition-all ${role === 'viewer' ? 'bg-white dark:bg-gray-700 shadow flex-1' : 'text-gray-500 dark:text-gray-400'}`}>
            <Eye size={14} className="mr-1.5" /> Viewer
          </div>
          <div className={`flex items-center px-3 py-1.5 rounded-full text-xs font-medium transition-all ${role === 'admin' ? 'bg-white dark:bg-gray-700 shadow flex-1' : 'text-gray-500 dark:text-gray-400'}`}>
            <Shield size={14} className="mr-1.5" /> Admin
          </div>
        </div>

        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700"></div>

        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className="p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 focus:outline-none rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Toggle dark mode"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;

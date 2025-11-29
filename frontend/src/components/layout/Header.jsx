'use client';
import { FiSun, FiMoon, FiBell, FiSearch, FiMapPin } from 'react-icons/fi';
import { useThemeStore } from '@/lib/store';

export default function Header({ title }) {
  const { isDark, toggleTheme } = useThemeStore();

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm px-3 sm:px-4 lg:px-6 py-3 sm:py-4 sticky top-0 z-30">
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        {/* Title - Hidden on mobile when sidebar toggle is visible */}
        <div className="ml-12 lg:ml-0">
          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-white truncate">{title}</h1>
          <p className="text-xs text-gray-500 hidden sm:flex items-center gap-1">
            <FiMapPin className="w-3 h-3" /> Harar Grand Hotel, Ethiopia
          </p>
        </div>

        {/* Search - Hidden on mobile */}
        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:bg-white dark:focus:bg-gray-600 transition-all"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Notifications */}
          <button className="relative p-2 sm:p-2.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors">
            <FiBell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          </button>
          
          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme} 
            className="p-2 sm:p-2.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <FiSun className="w-5 h-5 text-amber-500" /> : <FiMoon className="w-5 h-5" />}
          </button>

          {/* Hotel Badge - Hidden on small screens */}
          <div className="hidden lg:flex items-center gap-2 ml-2 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
            <span className="text-lg">🏨</span>
            <span className="text-sm font-medium text-amber-700 dark:text-amber-400">Harar</span>
          </div>
        </div>
      </div>
    </header>
  );
}

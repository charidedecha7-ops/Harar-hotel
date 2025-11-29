'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { FiHome, FiGrid, FiCalendar, FiUsers, FiUserCheck, FiDollarSign, FiSettings, FiLogOut, FiMenu, FiX, FiMapPin } from 'react-icons/fi';
import { useAuthStore } from '@/lib/store';
import { useState } from 'react';

const menuItems = [
  { href: '/dashboard', icon: FiHome, label: 'Dashboard' },
  { href: '/rooms', icon: FiGrid, label: 'Rooms' },
  { href: '/bookings', icon: FiCalendar, label: 'Bookings' },
  { href: '/customers', icon: FiUsers, label: 'Customers' },
  { href: '/staff', icon: FiUserCheck, label: 'Staff', roles: ['admin', 'manager'] },
  { href: '/payments', icon: FiDollarSign, label: 'Payments' },
  { href: '/settings', icon: FiSettings, label: 'Settings', roles: ['admin'] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);

  const filteredMenu = menuItems.filter(item => !item.roles || item.roles.includes(user?.role));

  return (
    <>
      {/* Mobile Menu Button */}
      <button 
        onClick={() => setIsOpen(true)} 
        className="lg:hidden fixed top-4 left-4 z-40 p-2.5 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow"
        aria-label="Open menu"
      >
        <FiMenu className="w-6 h-6 text-amber-600" />
      </button>
      
      <aside className={clsx(
        'fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white dark:bg-gray-800 shadow-2xl transform transition-transform duration-300 lg:transform-none flex flex-col',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        {/* Header */}
        <div className="p-4 sm:p-5 border-b dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-xl sm:text-2xl">🏨</span>
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Harar Grand</h1>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <FiMapPin className="w-3 h-3" /> Harar, Ethiopia
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              aria-label="Close menu"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto">
          {filteredMenu.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link 
                key={item.href} 
                href={item.href} 
                onClick={() => setIsOpen(false)}
                className={clsx(
                  'flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/30'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                )}
              >
                <item.icon className={clsx('w-5 h-5', isActive && 'animate-pulse')} />
                <span className="font-medium text-sm sm:text-base">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        
        {/* User Profile */}
        <div className="p-3 sm:p-4 border-t dark:border-gray-700">
          <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl mb-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-sm sm:text-base">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
              <p className="text-xs text-amber-600 capitalize font-medium">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={logout} 
            className="flex items-center gap-2 w-full px-4 py-2.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors font-medium text-sm"
          >
            <FiLogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm" 
          onClick={() => setIsOpen(false)} 
        />
      )}
    </>
  );
}

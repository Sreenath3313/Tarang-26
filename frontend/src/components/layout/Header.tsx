import React from 'react';
import { Bell, Search, User } from 'lucide-react';

export function Header({ title, userName, role }: { title: string, userName: string, role: string }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6 dark:border-gray-800 dark:bg-gray-950">
      <div className="flex items-center">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{title}</h1>
      </div>
      
      <div className="flex items-center space-x-4">
        {/* Search Bar - hidden on mobile */}
        <div className="hidden md:block relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full rounded-md border-0 py-1.5 pl-10 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-emerald-600 sm:text-sm sm:leading-6 dark:bg-gray-900 dark:text-white dark:ring-gray-700 dark:focus:ring-emerald-500"
            placeholder="Search..."
          />
        </div>

        {/* Notifications */}
        <button className="relative rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300">
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-red-500"></span>
          <Bell className="h-5 w-5" />
        </button>

        {/* Profile Dropdown Simulation */}
        <div className="flex items-center space-x-3 border-l border-gray-200 pl-4 dark:border-gray-800">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
            <User className="h-4 w-4" />
          </div>
          <div className="hidden flex-col text-sm sm:flex">
            <span className="font-medium text-gray-900 dark:text-white">{userName}</span>
            <span className="text-xs text-gray-500 capitalize dark:text-gray-400">{role}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

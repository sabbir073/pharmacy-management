'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/components/providers/ThemeProvider';

interface HeaderProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Header({ collapsed, onToggle }: HeaderProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const userName = user?.name || 'User';
  const userEmail = user?.email || '';
  const userInitial = userName.charAt(0).toUpperCase();

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut: Cmd/Ctrl + F to focus search
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'f') {
        e.preventDefault();
        const searchInput = document.getElementById('header-search');
        searchInput?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="flex items-center justify-between h-16 px-6 bg-header border-b border-border z-10">
      {/* Left side: Toggle + Greeting */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggle}
          className="text-t3 hover:text-t1 transition-colors p-1.5 rounded-lg hover:bg-card-hover"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 5H17M3 10H17M3 15H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        <div className="hidden lg:block">
          <h2 className="text-t1 text-base font-semibold leading-tight">
            Hello, {userName}! <span className="inline-block animate-wave">👋</span>
          </h2>
        </div>
      </div>

      {/* Right side: Search + Icons + User */}
      <div className="flex items-center gap-3">
        {/* Search Bar */}
        <div className="relative hidden lg:flex">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M7.333 12.667A5.333 5.333 0 1 0 7.333 2a5.333 5.333 0 0 0 0 10.667ZM14 14l-2.9-2.9"
                stroke="var(--text-3)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <input
            id="header-search"
            type="text"
            placeholder="Search anything"
            className="w-56 lg:w-72 h-9 pl-9 pr-14 rounded-lg bg-input border border-border-light text-sm text-t1 placeholder-t3 focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5] transition-colors"
          />
          <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
            <kbd className="text-[10px] text-t3 bg-stat border border-border-light rounded px-1.5 py-0.5 font-mono">
              ⌘ F
            </kbd>
          </div>
        </div>

        {/* Grid / Calendar Icon */}
        <button
          className="p-2 rounded-lg text-t3 hover:text-t1 hover:bg-card-hover transition-colors"
          aria-label="View calendar"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="1" y="3" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M1 7H17M5 1V5M13 1V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-t3 hover:text-t1 hover:bg-card-hover transition-colors"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="9" cy="9" r="3.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M9 1.5V3M9 15V16.5M1.5 9H3M15 9H16.5M3.05 3.05L4.11 4.11M13.89 13.89L14.95 14.95M14.95 3.05L13.89 4.11M4.11 13.89L3.05 14.95" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M16 10.37A7.5 7.5 0 1 1 7.63 2 5.75 5.75 0 0 0 16 10.37Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>

        {/* Divider */}
        <div className="w-px h-8 bg-border-light mx-1" />

        {/* User Section with Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer rounded-lg px-2 py-1.5 hover:bg-card-hover"
          >
            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-[#4F46E5] flex items-center justify-center text-white text-sm font-semibold shrink-0">
              {userInitial}
            </div>
            {/* Name + Email */}
            <div className="hidden lg:block text-left">
              <p className="text-t1 text-sm font-medium leading-tight">{userName}</p>
              <p className="text-t3 text-xs leading-tight">{userEmail}</p>
            </div>
            {/* Chevron */}
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`hidden lg:block text-t3 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
            >
              <path d="M3.5 5.25L7 8.75L10.5 5.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-card border border-border-light shadow-xl shadow-black/20 py-1 z-50">
              {/* User info in dropdown */}
              <div className="px-4 py-3 border-b border-border-light">
                <p className="text-t1 text-sm font-medium">{userName}</p>
                <p className="text-t3 text-xs mt-0.5">{userEmail}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    router.push('/settings');
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-t2 hover:bg-card-hover hover:text-t1 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M2 14C2 11.2386 4.68629 9 8 9C11.3137 9 14 11.2386 14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Profile
                </button>

                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    router.push('/settings');
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-t2 hover:bg-card-hover hover:text-t1 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M6.862 1.487a1.25 1.25 0 0 1 2.276 0l.518 1.166a1.25 1.25 0 0 0 1.303.72l1.27-.17a1.25 1.25 0 0 1 1.138 1.97l-.752.994a1.25 1.25 0 0 0-.005 1.488l.752.994a1.25 1.25 0 0 1-1.138 1.97l-1.27-.17a1.25 1.25 0 0 0-1.303.72l-.518 1.166a1.25 1.25 0 0 1-2.276 0l-.518-1.166a1.25 1.25 0 0 0-1.303-.72l-1.27.17a1.25 1.25 0 0 1-1.138-1.97l.752-.994a1.25 1.25 0 0 0 .005-1.488l-.752-.994a1.25 1.25 0 0 1 1.138-1.97l1.27.17a1.25 1.25 0 0 0 1.303-.72l.518-1.166Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  Settings
                </button>
              </div>

              <div className="border-t border-border-light py-1">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 14H3.333A1.333 1.333 0 0 1 2 12.667V3.333A1.333 1.333 0 0 1 3.333 2H6M10.667 11.333L14 8L10.667 4.667M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

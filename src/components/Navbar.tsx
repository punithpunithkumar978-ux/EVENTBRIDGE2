import React, { useState } from 'react';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AppRoute } from '../types/domain';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  unreadNotifications?: number;
}

const NAV_ITEMS: { label: string; route: AppRoute }[] = [
  { label: 'Discover Events', route: 'discover' },
  { label: 'Explore Talent', route: 'talent' },
  { label: 'For Organizations', route: 'organizations' },
  { label: 'About', route: 'about' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  unreadNotifications = 0,
}) => {
  const { user, registry, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="fixed top-3 inset-x-0 z-50 px-3 sm:px-6 pointer-events-none">
      <div className="max-w-[1200px] mx-auto pointer-events-auto">
        <div className="flex items-center justify-between gap-4 lg:gap-8 bg-[#101010] text-[#F1E9D8] px-4 sm:px-6 py-2.5 rounded-full border border-[#291713] shadow-[0_10px_30px_rgba(16,16,16,0.22)]">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-xl sm:text-2xl tracking-wider text-[#F5A623] hover:text-[#FFB52E] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A623] rounded-full px-1"
            aria-label="EVENTBRIDGE Home"
          >
            EVENTBRIDGE
          </button>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-5 lg:gap-7">
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A623] ${
                    active
                      ? 'text-[#FFB52E] border-[#FFB52E]'
                      : 'text-[#F1E9D8]/85 border-transparent hover:text-[#FFFFFF] hover:border-[#F5A623]/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('dashboard')}
                  className="relative inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wide bg-[#F5A623] text-[#101010] rounded-full hover:bg-[#FFB52E] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{registry ? 'Dashboard' : 'Finish Setup'}</span>
                  {unreadNotifications > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-mono tabular-nums bg-[#101010] text-[#FFB52E] px-1.5 py-0.5 rounded-full">
                      <Bell className="w-3 h-3" />
                      {unreadNotifications}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    handleNav('home');
                  }}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="p-2 rounded-full text-[#F1E9D8]/80 hover:text-[#FFFFFF] hover:bg-[#252525] transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 px-2 py-1 ${
                    currentRoute === 'login'
                      ? 'text-[#FFB52E]'
                      : 'text-[#F1E9D8]/90 hover:text-[#FFFFFF]'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('register')}
                  className="px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wide bg-[#F5A623] text-[#101010] rounded-full hover:bg-[#FFB52E] transition-all whitespace-nowrap shrink-0"
                >
                  Get Started
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#F1E9D8] hover:bg-[#252525] transition-colors"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden mt-2 bg-[#101010] text-[#F1E9D8] rounded-2xl border border-[#291713] p-4 shadow-xl">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNav(item.route)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#252525] text-[#FFB52E]'
                        : 'text-[#F1E9D8] hover:bg-[#252525]/70'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <div className="h-px bg-[#F1E9D8]/10 my-2" />
              {user ? (
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleNav('dashboard')}
                    className="flex-1 py-2.5 text-sm font-bold uppercase tracking-wide text-center bg-[#F5A623] text-[#101010] rounded-full"
                  >
                    Dashboard {unreadNotifications > 0 ? `(${unreadNotifications})` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      handleNav('home');
                    }}
                    className="py-2.5 px-4 text-sm font-semibold border border-[#F1E9D8]/25 rounded-full"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleNav('login')}
                    className="flex-1 py-2.5 text-sm font-semibold text-center border border-[#F1E9D8]/25 rounded-full hover:bg-[#252525]"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('register')}
                    className="flex-1 py-2.5 text-sm font-bold uppercase tracking-wide text-center bg-[#F5A623] text-[#101010] rounded-full hover:bg-[#FFB52E]"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

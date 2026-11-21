import { Outlet, NavLink, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { BookOpen, TestTube2, BookMarked, Clock, User, Menu, X, Sparkles, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export default function MainLayout() {
  const { account, isLoading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/tests', label: 'Tests', icon: TestTube2 },
    { to: '/vocabulary', label: 'Vocabulary', icon: BookMarked },
    { to: '/history', label: 'History', icon: Clock },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
              <BookOpen className="w-6 h-6" />
              <span>EnglishHub</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-600 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </NavLink>
              ))}
              {account?.role === 'ADMIN' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-purple-50 text-purple-700 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`
                  }
                >
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  Admin
                </NavLink>
              )}
            </div>

            {/* Profile */}
            <div className="hidden md:flex items-center gap-3">
              {!isLoading && account && (
                <>
                  {account.subscriptionPlan === 'VIP' && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" /> VIP Plan
                    </span>
                  )}
                  <NavLink
                    to="/profile"
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive ? 'bg-indigo-50 text-indigo-600' : 'text-slate-700 hover:bg-slate-100'
                      }`
                    }
                  >
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm shadow-xs">
                      {account.name.charAt(0).toUpperCase()}
                    </div>
                    <span>{account.name}</span>
                  </NavLink>
                </>
              )}
              {isLoading && <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />}
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-100 py-3 px-4 bg-white">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium mb-1 ${
                    isActive ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
            {account?.role === 'ADMIN' && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium mb-1 ${
                    isActive ? 'bg-purple-50 text-purple-700 font-semibold' : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                <ShieldCheck className="w-4 h-4 text-purple-600" />
                Admin Panel
              </NavLink>
            )}
            <NavLink
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 mt-2 border-t border-slate-100 pt-2"
            >
              <User className="w-4 h-4" />
              Profile
            </NavLink>
          </div>
        )}
      </nav>

      {/* Page content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-500">
          © 2026 EnglishHub Platform. All rights reserved. Built with React, TypeScript & Spring Boot.
        </div>
      </footer>
    </div>
  );
}

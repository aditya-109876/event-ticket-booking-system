import { useState } from 'react';
import { Ticket, Calendar, LogOut, ShieldCheck, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ activeTab, setActiveTab }) {
  const { user, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  function goTo(tab) {
    setActiveTab(tab);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <button
          onClick={() => goTo('events')}
          className="flex shrink-0 items-center gap-2 text-lg font-bold text-indigo-600 cursor-pointer"
        >
          <Ticket className="h-6 w-6" />
          <span>EventBook</span>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-3 md:flex">
          <button
            onClick={() => goTo('events')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
              activeTab === 'events'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Events</span>
          </button>

          <button
            onClick={() => goTo('bookings')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
              activeTab === 'bookings'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Ticket className="h-4 w-4" />
            <span>My Bookings</span>
          </button>

          <ThemeToggle />

          <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
            <span className="max-w-32 truncate text-sm font-medium text-slate-700">{user?.name}</span>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </span>
            )}
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </nav>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => goTo('events')}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium cursor-pointer ${
                activeTab === 'events' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Calendar className="h-4 w-4" />
              Upcoming Events
            </button>

            <button
              onClick={() => goTo('bookings')}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium cursor-pointer ${
                activeTab === 'bookings' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Ticket className="h-4 w-4" />
              My Bookings
            </button>

            <button
              onClick={() => { setMenuOpen(false); logout(); }}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
import { Ticket, Calendar, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar({ activeTab, setActiveTab }) {
  const { user, isAdmin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <button
          onClick={() => setActiveTab('events')}
          className="flex items-center gap-2 text-lg font-bold text-indigo-600 cursor-pointer"
        >
          <Ticket className="h-6 w-6" />
          <span>EventBook</span>
        </button>

        <nav className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setActiveTab('events')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
              activeTab === 'events'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span className="hidden sm:inline">Events</span>
          </button>

          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
              activeTab === 'bookings'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Ticket className="h-4 w-4" />
            <span className="hidden sm:inline">My Bookings</span>
          </button>

          <ThemeToggle />

          <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 lg:flex">
            <span className="text-sm font-medium text-slate-700">{user?.name}</span>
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
            <span className="hidden sm:inline">Logout</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
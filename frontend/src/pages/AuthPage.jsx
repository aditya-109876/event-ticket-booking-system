import { useState } from 'react';
import { Ticket, Mail, Lock, User, AlertCircle, Sparkles, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
    } catch (err) {
      if (!isRegister && /invalid credentials/i.test(err.message)) {
        setError('No account found or invalid email/password. Please register first if you are new.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  function fillDemoAdmin() {
    setIsRegister(false);
    setEmail('admin@eventbook.com');
    setPassword('Admin@123');
    setError('');
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="hidden flex-col justify-between bg-gradient-to-br from-slate-800/90 via-teal-800/85 to-emerald-900/80 p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5 text-xl font-bold">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Ticket className="h-5 w-5" />
          </div>
          <span>EventBook</span>
        </div>

        <div className="max-w-md space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
            <Sparkles className="h-3.5 w-3.5" />
            Live Concerts • Conferences • Sports • Theatre
          </span>
          <h1 className="text-4xl font-extrabold leading-tight">
            Book unforgettable live experiences in seconds.
          </h1>
          <p className="text-sm leading-relaxed text-teal-100">
            Real-time seat availability, instant e-ticket receipts, and hassle-free cancellations backed by ACID PostgreSQL transactions.
          </p>

          <div className="space-y-3 pt-2 text-sm text-teal-100">
            <p className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Zero overbooking with atomic seat locking
            </p>
            <p className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Instant printable PDF e-ticket & payment receipt
            </p>
            <p className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Full Admin controls for events & seat capacity
            </p>
          </div>
        </div>

        <p className="text-xs text-teal-200">EventBook • Full-Stack Event Ticket Booking System</p>
      </div>

      {/* Right Auth Form */}
      <div className="flex items-center justify-center bg-slate-50 px-4 pt-16 pb-10 lg:py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white shadow lg:hidden">
              <Ticket className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isRegister ? 'Sign up to discover and book upcoming events' : 'Sign in to manage tickets and bookings'}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => { setIsRegister(false); setError(''); }}
              className={`rounded-lg py-2 text-sm font-semibold transition cursor-pointer ${
                !isRegister ? 'bg-white text-teal-600 shadow-xs' : 'text-slate-600'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => { setIsRegister(true); setError(''); }}
              className={`rounded-lg py-2 text-sm font-semibold transition cursor-pointer ${
                isRegister ? 'bg-white text-teal-600 shadow-xs' : 'text-slate-600'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700 border border-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aditya Satapathy"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60 transition cursor-pointer"
            >
              {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          {!isRegister && (
            <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-teal-100 bg-teal-50/70 p-3 text-xs text-slate-700">
              <div>
                <p className="flex items-center gap-1 font-semibold text-teal-900">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                  Admin Demo Account
                </p>
                <p className="mt-0.5 text-slate-600">admin@eventbook.com / Admin@123</p>
              </div>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-teal-700 shadow-xs border border-teal-200 hover:bg-teal-50 cursor-pointer"
              >
                Auto-Fill
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
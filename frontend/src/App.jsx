import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import AuthPage from './pages/AuthPage';
import EventsDashboard from './pages/EventsDashboard';
import MyBookings from './pages/MyBookings';
import Navbar from './components/Navbar';
import ThemeToggle from './components/ThemeToggle';

function AppShell() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('events');

  if (!user) {
    return (
      <div className="relative">
        <div className="fixed right-4 top-4 z-40">
          <ThemeToggle />
        </div>
        <AuthPage />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main>
        {activeTab === 'events' ? <EventsDashboard /> : <MyBookings />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ThemeProvider>
  );
}
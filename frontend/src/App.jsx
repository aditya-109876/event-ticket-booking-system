import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import EventsDashboard from './pages/EventsDashboard';
import MyBookings from './pages/MyBookings';
import Navbar from './components/Navbar';

function AppShell() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('events');

  if (!user) {
    return <AuthPage />;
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
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

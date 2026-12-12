import { useEffect, useState } from 'react';
import {
  HeartPulse, LayoutDashboard, CalendarPlus, CalendarCheck, LogOut, Loader2, ShieldCheck, Home, Info, Moon, Sun,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import HomePage from '@/components/HomePage';
import AboutPage from '@/components/AboutPage';
import PatientBooking from '@/components/PatientBooking';
import AdminDashboard from '@/components/AdminDashboard';
import MyBookings from '@/components/MyBookings';
import AuthScreen from '@/components/AuthScreen';
import DoctorGate from '@/components/DoctorGate';
import { supabase } from '@/lib/supabase';
import type { Nurse } from '@/lib/types';

type Tab = 'home' | 'patient' | 'mybookings' | 'admin' | 'about';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const [nurses, setNurses] = useState<Nurse[]>([]);
  const [isDoctor, setIsDoctor] = useState(false);
  const [showDoctorGate, setShowDoctorGate] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('caresync-theme') === 'dark');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    supabase.from('nurses').select('*').eq('active', true).order('full_name')
      .then(({ data }) => setNurses(data ?? []));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('caresync-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    if (!session) { setIsDoctor(false); return; }
    (async () => {
      const { data } = await supabase.rpc('get_my_role');
      setIsDoctor(data === 'doctor');
    })();
  }, [session]);

  async function signOut() {
    await supabase.auth.signOut();
    setTab('home');
    setShowDoctorGate(false);
  }

  function openAdmin() {
    if (isDoctor) { setTab('admin'); return; }
    setShowDoctorGate(true);
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  const email = session.user.email ?? 'Patient';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-deep-teal-950 dark:text-teal-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-teal-900 dark:bg-deep-teal-950/90">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center">
              <HeartPulse className="w-5 h-5 text-white" />
            </span>
            <div>
              <p className="font-semibold leading-tight dark:text-white">CareSync</p>
              <p className="text-xs text-slate-500 leading-tight truncate max-w-40 dark:text-teal-200">{email}</p>
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <nav className="flex max-w-[calc(100vw-150px)] overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-deep-teal-900">
              <button
                onClick={() => { setTab('home'); setShowDoctorGate(false); }}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                  tab === 'home' && !showDoctorGate ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}>
                <Home className="w-4 h-4" /> Home
              </button>
              <button
                onClick={() => { setTab('about'); setShowDoctorGate(false); }}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                  tab === 'about' && !showDoctorGate ? 'bg-white text-slate-900 shadow-sm dark:bg-teal-800 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-teal-200 dark:hover:text-white'
                }`}>
                <Info className="w-4 h-4" /> About
              </button>
              <button
                onClick={() => { setTab('patient'); setShowDoctorGate(false); }}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                  tab === 'patient' && !showDoctorGate ? 'bg-white text-slate-900 shadow-sm dark:bg-teal-800 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-teal-200 dark:hover:text-white'
                }`}>
                <CalendarPlus className="w-4 h-4" /> Book a visit
              </button>
              <button
                onClick={() => { setTab('mybookings'); setShowDoctorGate(false); }}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                  tab === 'mybookings' && !showDoctorGate ? 'bg-white text-slate-900 shadow-sm dark:bg-teal-800 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-teal-200 dark:hover:text-white'
                }`}>
                <CalendarCheck className="w-4 h-4" /> My Bookings
              </button>
              <button
                onClick={openAdmin}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                  tab === 'admin' || showDoctorGate ? 'bg-white text-slate-900 shadow-sm dark:bg-teal-800 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-teal-200 dark:hover:text-white'
                }`}>
                <LayoutDashboard className="w-4 h-4" /> Admin
                {isDoctor && <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />}
              </button>
            </nav>
            <button onClick={() => setDarkMode((value) => !value)} title={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-teal-700 dark:border-teal-800 dark:text-teal-200 dark:hover:bg-teal-900 dark:hover:text-white">
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={signOut} title="Sign out"
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors dark:text-teal-200 dark:hover:bg-teal-900 dark:hover:text-white">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        {showDoctorGate ? (
          <DoctorGate
            onDoctor={() => { setIsDoctor(true); setShowDoctorGate(false); setTab('admin'); }}
            onBack={() => setShowDoctorGate(false)}
          />
        ) : (
          <>
            {tab === 'home' && (
              <HomePage
                onNavigate={(t) => {
                  if (t === 'admin' && !isDoctor) { setShowDoctorGate(true); return; }
                  setTab(t);
                }}
              />
            )}
            {tab === 'patient' && <PatientBooking nurses={nurses} userEmail={email} />}
            {tab === 'mybookings' && <MyBookings userId={session.user.id} />}
            {tab === 'about' && <AboutPage />}
            {tab === 'admin' && isDoctor && <AdminDashboard nurses={nurses} />}
          </>
        )}
      </main>
    </div>
  );
}

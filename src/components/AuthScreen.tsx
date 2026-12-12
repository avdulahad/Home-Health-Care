import { useState } from 'react';
import { HeartPulse, Loader2, LogIn, Mail, UserPlus, AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AuthScreen() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);

    const { error: err } = mode === 'signin'
      ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
      : await supabase.auth.signUp({ email: email.trim(), password });

    setLoading(false);
    if (err) {
      if (err.message.includes('already registered')) {
        setError('That email already has an account. Try signing in instead.');
      } else if (err.message.includes('weak_password') || err.message.toLowerCase().includes('weak')) {
        setError('That password is too easy to guess. Please use at least 8 characters with a mix of letters and numbers.');
      } else if (err.message.includes('Password should be')) {
        setError(err.message.replace('Password should be', 'Password should be'));
      } else if (err.message.includes('Invalid login')) {
        setError('Wrong email or password. Please try again.');
      } else {
        setError(err.message || 'Something went wrong. Please try again.');
      }
      return;
    }
    if (mode === 'signup') {
      setInfo('Account created — you are signed in.');
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 overflow-hidden">
      <img src="https://images.pexels.com/photos/7345460/pexels-photo-7345460.jpeg?auto=compress&cs=tinysrgb&w=1600"
        alt="" aria-hidden
        className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-teal-900/70 to-slate-900/85" />
      <RoboDoctor />
      <div className="relative w-full max-w-md py-10">
        <div className="text-center mb-8">
          <span className="inline-flex w-14 h-14 rounded-2xl bg-teal-600 items-center justify-center mb-4 shadow-lg">
            <HeartPulse className="w-8 h-8 text-white" />
          </span>
          <h1 className="text-2xl font-semibold text-white drop-shadow">Welcome to CareSync</h1>
          <p className="text-sm text-teal-100/90 mt-1">Sign in to see your bookings and medications</p>
        </div>

        <div className="card shadow-2xl">
          <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
            <button type="button" onClick={() => { setMode('signin'); setError(null); }}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-all ${
                mode === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}>
              <LogIn className="w-4 h-4" /> Sign in
            </button>
            <button type="button" onClick={() => { setMode('signup'); setError(null); }}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-all ${
                mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}>
              <UserPlus className="w-4 h-4" /> Create account
            </button>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
            </div>
          )}
          {info && (
            <div className="mb-4 rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 text-sm text-teal-800">{info}</div>
          )}

          <form onSubmit={handleSubmit}>
            <label className="block mb-4">
              <span className="label"><Mail className="w-4 h-4" /> Email</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="input" placeholder="you@example.com" autoComplete="email" />
            </label>
            <label className="block mb-6">
              <span className="label">Password</span>
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
                className="input" placeholder={mode === 'signup' ? 'At least 8 characters, with letters and numbers' : 'Your password'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
            </label>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function RoboDoctor() {
  return (
    <div className="pointer-events-auto absolute z-10 bottom-4 right-3 flex justify-end sm:bottom-auto sm:right-[4%] sm:top-1/2 sm:-translate-y-1/2 md:right-[10%] lg:right-[16%]">
      <div className="robo-doctor relative w-32 sm:w-44 md:w-48">
        <svg viewBox="0 0 160 170" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-2xl">
          {/* antenna */}
          <line x1="80" y1="8" x2="80" y2="24" stroke="#7bcfce" strokeWidth="3" strokeLinecap="round" />
          <circle cx="80" cy="7" r="5" fill="#49b5b5">
            <animate attributeName="opacity" values="1;0.35;1" dur="1.4s" repeatCount="indefinite" />
          </circle>
          {/* head */}
          <rect x="42" y="24" width="76" height="56" rx="18" fill="#0f3d42" stroke="#49b5b5" strokeWidth="3" />
          {/* eyes */}
          <g>
            <circle cx="66" cy="52" r="7" fill="#5eead4" className="robo-eye" />
            <circle cx="94" cy="52" r="7" fill="#5eead4" className="robo-eye" />
          </g>
          {/* smile */}
          <path d="M68 66 q12 8 24 0" stroke="#5eead4" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* body */}
          <rect x="50" y="84" width="60" height="50" rx="14" fill="#116466" stroke="#49b5b5" strokeWidth="3" />
          {/* chest screen with heartbeat */}
          <rect x="62" y="94" width="36" height="26" rx="6" fill="#062d31" />
          <path d="M66 107 h6 l3-6 4 12 3-6 h8" stroke="#5eead4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <animate attributeName="opacity" values="1;0.4;1" dur="1.2s" repeatCount="indefinite" />
          </path>
          {/* heart */}
          <g className="robo-heart" transform-origin="132 96">
            <path d="M132 92 c-2.5-3-7-2.5-7 1.2 0 2.8 4 5.6 7 7.8 3-2.2 7-5 7-7.8 0-3.7-4.5-4.2-7-1.2z" fill="#fb7185" />
          </g>
          {/* left arm */}
          <rect x="30" y="90" width="16" height="34" rx="8" fill="#0f3d42" stroke="#49b5b5" strokeWidth="2.5" />
          {/* waving arm */}
          <g className="robo-arm" transform-origin="112 92">
            <rect x="106" y="88" width="14" height="32" rx="7" fill="#0f3d42" stroke="#49b5b5" strokeWidth="2.5" />
            <circle cx="113" cy="84" r="8" fill="#49b5b5" />
            <circle cx="113" cy="84" r="8" fill="none" stroke="#5eead4" strokeWidth="1.5" opacity="0.5">
              <animate attributeName="r" values="8;15" dur="1.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.6;0" dur="1.8s" repeatCount="indefinite" />
            </circle>
          </g>
          {/* legs */}
          <rect x="58" y="136" width="16" height="22" rx="8" fill="#0f3d42" stroke="#49b5b5" strokeWidth="2.5" />
          <rect x="86" y="136" width="16" height="22" rx="8" fill="#0f3d42" stroke="#49b5b5" strokeWidth="2.5" />
          <rect x="52" y="156" width="26" height="8" rx="4" fill="#116466" />
          <rect x="82" y="156" width="26" height="8" rx="4" fill="#116466" />
        </svg>
        {/* floating care sparks */}
        <span className="robo-spark absolute right-6 top-2 text-teal-300 text-lg">+</span>
        <span className="robo-spark absolute right-0 top-10 text-teal-200 text-sm">+</span>
        <span className="robo-spark absolute right-12 top-16 text-teal-400 text-xs">+</span>
        <p className="mt-1 text-center text-xs font-medium text-teal-200/90 drop-shadow sm:text-left">
          Hi! Robo-Care here — sign in and I&apos;ll match you with the right nurse.
        </p>
      </div>
    </div>
  );
}

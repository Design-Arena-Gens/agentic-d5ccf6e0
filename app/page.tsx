"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ShieldCheck, KeyRound } from 'lucide-react';
import { getSession, loginWithPin } from '@/lib/auth';

export default function HomePage() {
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [hasFirm, setHasFirm] = useState(false);

  useEffect(() => {
    setHasFirm(Boolean(localStorage.getItem('firmProfile')));
    const session = getSession();
    if (session?.loggedIn) {
      window.location.href = '/dashboard';
    }
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const ok = await loginWithPin({ email, pin });
    if (ok) {
      window.location.href = '/dashboard';
    } else {
      setError('Invalid email or PIN');
    }
  };

  return (
    <div className="container-page py-10">
      <div className="max-w-md mx-auto card">
        <div className="card-header flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-primary-600"/> Secure Sign In</div>
        <div className="card-body">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
            </div>
            <div>
              <label className="label">4-digit PIN</label>
              <input className="input" type="password" inputMode="numeric" pattern="\\d{4}" maxLength={4} value={pin} onChange={e=>setPin(e.target.value.replace(/[^0-9]/g,''))} required />
            </div>
            {error && <div className="text-sm text-red-600">{error}</div>}
            <button className="btn btn-primary w-full" type="submit"><KeyRound className="h-4 w-4 mr-2"/>Sign in</button>
          </form>
          <div className="mt-4 text-sm flex justify-between">
            <Link className="text-primary-700 hover:underline" href="/register">New firm? Register</Link>
            <Link className="text-slate-600 hover:underline" href="/reset">Forgot PIN?</Link>
          </div>
          {!hasFirm && (
            <p className="text-xs text-slate-500 mt-3">No firm found locally. Please complete registration.</p>
          )}
        </div>
      </div>
    </div>
  );
}

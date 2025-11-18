"use client";
import { useEffect, useState } from 'react';
import { getFirm, updatePin, verifyPasswordReset } from '@/lib/auth';

export default function ResetPage() {
  const [email, setEmail] = useState('');
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [newPin, setNewPin] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const firm = getFirm();
    if (firm) setQuestions(firm.auth.security.map((q) => q.question));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const ok = await verifyPasswordReset({ email, answers });
    if (!ok) {
      setMessage('Verification failed. Please check answers.');
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      setMessage('PIN must be 4 digits.');
      return;
    }
    await updatePin(newPin);
    setMessage('PIN updated. You can sign in with your new PIN.');
  };

  return (
    <div className="container-page py-10">
      <div className="max-w-lg mx-auto card">
        <div className="card-header">Reset PIN via Security Questions</div>
        <div className="card-body">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Registered Email</label>
              <input className="input" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
            </div>
            {questions.map((q, idx) => (
              <div key={idx}>
                <label className="label">{q}</label>
                <input className="input" value={answers[idx]} onChange={(e)=>{
                  const a = [...answers]; a[idx] = e.target.value; setAnswers(a);
                }} required />
              </div>
            ))}
            <div>
              <label className="label">New 4-digit PIN</label>
              <input className="input" value={newPin} maxLength={4} inputMode="numeric" onChange={(e)=>setNewPin(e.target.value.replace(/[^0-9]/g,''))} required />
            </div>
            {message && <div className="text-sm text-slate-700">{message}</div>}
            <button className="btn btn-primary" type="submit">Update PIN</button>
          </form>
        </div>
      </div>
    </div>
  );
}

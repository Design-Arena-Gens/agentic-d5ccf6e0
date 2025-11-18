"use client";
import { useEffect, useMemo, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { suggestAccounts } from '@/lib/ai';
import { Plus, Trash2, Wand2 } from 'lucide-react';
import { nanoid } from '@/lib/util';

export default function JournalPage() {
  const accounts = useAppStore(s => s.accounts);
  const addEntry = useAppStore(s => s.addEntry);
  const load = useAppStore(s => s.load);

  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10));
  const [memo, setMemo] = useState('');
  const [lines, setLines] = useState(() => [emptyLine(), emptyLine()]);

  useEffect(() => { load(); }, [load]);

  function emptyLine() { return { id: nanoid(), accountId: 'cash', description: '', debit: 0, credit: 0 }; }

  const totals = useMemo(() => {
    const debit = lines.reduce((a,l)=>a+(Number(l.debit)||0),0);
    const credit = lines.reduce((a,l)=>a+(Number(l.credit)||0),0);
    return { debit, credit, balanced: Math.abs(debit - credit) < 0.005 };
  }, [lines]);

  const setLine = (id: string, patch: Partial<(typeof lines)[number]>) => {
    setLines(prev => prev.map(l => l.id === id ? { ...l, ...patch } : l));
  };

  const addRow = () => setLines(prev => [...prev, emptyLine()]);
  const delRow = (id: string) => setLines(prev => prev.filter(l => l.id !== id));

  const applyAISuggestions = () => {
    if (!memo.trim()) return;
    const sugs = suggestAccounts(memo);
    if (sugs.length === 0) return;
    // Set the first line as debit expense/purchase/inventory if suggested, and second as credit cash/bank/tax/revenue
    const first = sugs[0]?.accountId ?? lines[0].accountId;
    const second = (sugs.find(s=>['cash','bank','tax','revenue'].includes(s.accountId))?.accountId) ?? lines[1].accountId;
    setLines(prev => prev.map((l,i) => ({ ...l, accountId: i===0 ? first : i===1 ? second : l.accountId })));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!totals.balanced) return alert('Entry not balanced');
    const entry = { id: nanoid(), date, memo, lines: lines.map(l => ({ ...l, debit: Number(l.debit)||0, credit: Number(l.credit)||0 })) };
    addEntry(entry);
    setMemo('');
    setLines([emptyLine(), emptyLine()]);
    alert('Journal entry saved');
  };

  return (
    <div className="container-page py-8">
      <div className="max-w-4xl mx-auto card">
        <div className="card-header flex items-center justify-between">
          <span>New Journal Entry</span>
        </div>
        <div className="card-body">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Date</label>
                <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Memo / Narration</label>
                <div className="flex gap-2">
                  <input className="input flex-1" value={memo} onChange={e=>setMemo(e.target.value)} placeholder="e.g., Sale with GST" />
                  <button type="button" className="btn btn-secondary" onClick={applyAISuggestions}><Wand2 className="h-4 w-4 mr-1"/>Suggest</button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-600">
                    <th className="py-2 pr-3">Account</th>
                    <th className="py-2 pr-3">Description</th>
                    <th className="py-2 pr-3">Debit (?)</th>
                    <th className="py-2 pr-3">Credit (?)</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((l) => (
                    <tr key={l.id} className="border-t">
                      <td className="py-2 pr-3">
                        <select className="input" value={l.accountId} onChange={e=>setLine(l.id,{ accountId: e.target.value })}>
                          {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </select>
                      </td>
                      <td className="py-2 pr-3"><input className="input" value={l.description||''} onChange={e=>setLine(l.id,{ description: e.target.value })} /></td>
                      <td className="py-2 pr-3"><input className="input" type="number" min="0" step="0.01" value={l.debit} onChange={e=>setLine(l.id,{ debit: Number(e.target.value), credit: 0 })} /></td>
                      <td className="py-2 pr-3"><input className="input" type="number" min="0" step="0.01" value={l.credit} onChange={e=>setLine(l.id,{ credit: Number(e.target.value), debit: 0 })} /></td>
                      <td className="py-2 pr-3 text-right">
                        <button className="btn btn-secondary" type="button" onClick={()=>delRow(l.id)}><Trash2 className="h-4 w-4"/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t">
                    <td colSpan={5} className="py-2">
                      <div className="flex items-center justify-between">
                        <button type="button" className="btn btn-secondary" onClick={addRow}><Plus className="h-4 w-4 mr-1"/>Add line</button>
                        <div className="text-sm">
                          <span className="mr-4">Debit: <b>? {totals.debit.toFixed(2)}</b></span>
                          <span className="mr-4">Credit: <b>? {totals.credit.toFixed(2)}</b></span>
                          <span className={totals.balanced ? 'text-green-600' : 'text-red-600'}>{totals.balanced ? 'Balanced' : 'Not balanced'}</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="btn btn-primary">Save Entry</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

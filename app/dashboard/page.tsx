"use client";
import { useEffect } from 'react';
import { DollarSign, PiggyBank, Receipt, TrendingUp, Boxes, Building2, Landmark } from 'lucide-react';
import { KpiCard } from '@/components/KpiCard';
import { LineChart, BarChart } from '@/components/Charts';
import { computeMetrics, useAppStore } from '@/lib/store';
import Link from 'next/link';

export default function DashboardPage() {
  const entries = useAppStore((s) => s.entries);
  const load = useAppStore((s) => s.load);

  useEffect(() => { load(); }, [load]);

  const metrics = computeMetrics(entries);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const seriesRevenue = months.map((_, i) => entries
    .filter(e => new Date(e.date).getMonth() === i)
    .flatMap(e => e.lines)
    .filter(l => l.accountId === 'revenue')
    .reduce((acc, l) => acc + l.credit, 0)
  );
  const seriesExpense = months.map((_, i) => entries
    .filter(e => new Date(e.date).getMonth() === i)
    .flatMap(e => e.lines)
    .filter(l => l.accountId === 'expense' || l.accountId === 'cogs')
    .reduce((acc, l) => acc + l.debit, 0)
  );

  return (
    <div className="container-page py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <div className="flex gap-2">
          <Link href="/journal" className="btn btn-primary">New Journal Entry</Link>
        </div>
      </div>
      <div className="grid-cards">
        <KpiCard title="Total Sales" value={`? ${metrics.totalSales.toLocaleString()}`} icon={<DollarSign className="h-4 w-4 text-primary-600"/>} />
        <KpiCard title="Revenue" value={`? ${metrics.revenue.toLocaleString()}`} icon={<TrendingUp className="h-4 w-4 text-primary-600"/>} />
        <KpiCard title="Tax Due" value={`? ${metrics.taxDue.toLocaleString()}`} icon={<Receipt className="h-4 w-4 text-primary-600"/>} />
        <KpiCard title="Expenses" value={`? ${metrics.expenses.toLocaleString()}`} icon={<PiggyBank className="h-4 w-4 text-primary-600"/>} />
        <KpiCard title="Purchases" value={`? ${metrics.purchases.toLocaleString()}`} icon={<Building2 className="h-4 w-4 text-primary-600"/>} />
        <KpiCard title="Inventory Cost" value={`? ${metrics.inventoryCost.toLocaleString()}`} icon={<Boxes className="h-4 w-4 text-primary-600"/>} />
        <KpiCard title="Total Capital" value={`? ${metrics.capital.toLocaleString()}`} icon={<Landmark className="h-4 w-4 text-primary-600"/>} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <div className="card-header">Revenue vs Expenses (Monthly)</div>
          <div className="card-body">
            <LineChart labels={months} data={seriesRevenue} label="Revenue"/>
          </div>
        </div>
        <div className="card">
          <div className="card-header">Expenses (Monthly)</div>
          <div className="card-body">
            <BarChart labels={months} data={seriesExpense} label="Expenses"/>
          </div>
        </div>
      </div>
    </div>
  );
}

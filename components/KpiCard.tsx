import { ReactNode } from 'react';

export function KpiCard({ title, value, icon }: { title: string; value: string; icon?: ReactNode }) {
  return (
    <div className="card">
      <div className="card-body">
        <div className="text-sm text-slate-500 flex items-center gap-2">{icon}{title}</div>
        <div className="mt-2 text-2xl font-semibold">{value}</div>
      </div>
    </div>
  );
}

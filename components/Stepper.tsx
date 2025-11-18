"use client";
import React from 'react';
import clsx from 'classnames';

export function Stepper({ steps, currentIndex }: { steps: string[]; currentIndex: number }) {
  return (
    <ol className="flex items-center w-full mb-4">
      {steps.map((label, idx) => (
        <li key={label} className={clsx('flex-1 flex items-center', idx !== steps.length - 1 && 'after:content-[\'\'] after:flex-1 after:h-0.5 after:bg-slate-200') }>
          <div className={clsx('flex items-center gap-2 px-2 py-1 rounded-full', idx <= currentIndex ? 'text-primary-700' : 'text-slate-400') }>
            <span className={clsx('h-6 w-6 rounded-full grid place-content-center text-xs font-semibold', idx <= currentIndex ? 'bg-primary-100' : 'bg-slate-100')}>{idx+1}</span>
            <span className="text-xs sm:text-sm">{label}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

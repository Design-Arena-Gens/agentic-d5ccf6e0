"use client";
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler);

export function LineChart({ labels, data, label }: { labels: string[]; data: number[]; label: string }) {
  return (
    <Line 
      data={{ labels, datasets: [{ label, data, borderColor: '#2a7dff', backgroundColor: 'rgba(42,125,255,0.2)', fill: true, tension: 0.3 }] }}
      options={{ responsive: true, plugins: { legend: { display: true } }, scales: { x: { grid: { display: false } } } }}
    />
  );
}

export function BarChart({ labels, data, label }: { labels: string[]; data: number[]; label: string }) {
  return (
    <Bar 
      data={{ labels, datasets: [{ label, data, backgroundColor: '#8ec2ff' }] }}
      options={{ responsive: true, plugins: { legend: { display: true } }, scales: { x: { grid: { display: false } } } }}
    />
  );
}

'use client';

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import type { SizeBucketStat } from '@/lib/db/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { LivePoint } from '@/lib/speedtest/engine';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler,
);

interface LiveThroughputChartProps {
  series: LivePoint[];
  dict: Dictionary;
}

export function LiveThroughputChart({ series, dict }: LiveThroughputChartProps) {
  const dlPoints = series.filter((p) => p.direction === 'download');
  const ulPoints = series.filter((p) => p.direction === 'upload');
  const labels = series.map((p) => `${(p.tMs / 1000).toFixed(1)}s`);

  const data = {
    labels: labels.length > 0 ? labels : ['0.0s'],
    datasets: [
      {
        label: dict.test.downloadLabel,
        data: series.map((p) => (p.direction === 'download' ? p.mbps : null)),
        borderColor: '#0891b2',
        backgroundColor: 'rgba(8, 145, 178, 0.12)',
        borderWidth: 2,
        pointRadius: dlPoints.length < 15 ? 2.5 : 0,
        tension: 0.25,
        fill: true,
        spanGaps: false,
      },
      {
        label: dict.test.uploadLabel,
        data: series.map((p) => (p.direction === 'upload' ? p.mbps : null)),
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.12)',
        borderWidth: 2,
        pointRadius: ulPoints.length < 15 ? 2.5 : 0,
        tension: 0.25,
        fill: true,
        spanGaps: false,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: true,
        labels: { boxWidth: 10, font: { size: 11 } },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { maxTicksLimit: 8, font: { size: 10 } },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Mbps', font: { size: 10 } },
        grid: { color: 'rgba(148, 163, 184, 0.15)' },
        ticks: { font: { size: 10 } },
      },
    },
  };

  return (
    <div className="h-56 w-full" dir="ltr">
      <Line data={data} options={options} />
    </div>
  );
}

interface SizeBucketChartProps {
  buckets: SizeBucketStat[];
  dict: Dictionary;
}

export function SizeBucketChart({ buckets, dict }: SizeBucketChartProps) {
  const labels = buckets.map((b) =>
    `${b.direction === 'download' ? '↓' : '↑'} ${b.sizeLabel}`,
  );

  const data = {
    labels,
    datasets: [
      {
        label: dict.test.minMaxLabel,
        data: buckets.map((b) => [b.minMbps, b.maxMbps] as [number, number]),
        backgroundColor: buckets.map((b) =>
          b.direction === 'download' ? 'rgba(8, 145, 178, 0.22)' : 'rgba(5, 150, 105, 0.22)',
        ),
        borderColor: buckets.map((b) => (b.direction === 'download' ? '#0891b2' : '#059669')),
        borderWidth: 1,
        barThickness: 8,
      },
      {
        label: dict.test.iqrLabel,
        data: buckets.map((b) => [b.p25Mbps, b.p75Mbps] as [number, number]),
        backgroundColor: buckets.map((b) =>
          b.direction === 'download' ? 'rgba(8, 145, 178, 0.72)' : 'rgba(5, 150, 105, 0.72)',
        ),
        borderRadius: 3,
        barThickness: 20,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: {
        display: true,
        labels: { boxWidth: 10, font: { size: 11 } },
      },
      tooltip: {
        callbacks: {
          afterBody: (items) => {
            const idx = items[0]?.dataIndex;
            if (idx === undefined || !buckets[idx]) return '';
            const b = buckets[idx];
            return `${dict.test.p90HeaderLabel}: ${b.p90Mbps} Mbps | ${dict.test.medianLabel}: ${b.medianMbps} Mbps`;
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        ticks: { font: { size: 10 } },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Mbps', font: { size: 10 } },
        grid: { color: 'rgba(148, 163, 184, 0.15)' },
        ticks: { font: { size: 10 } },
      },
    },
  };

  return (
    <div className="h-56 w-full" dir="ltr">
      <Bar data={data} options={options} />
    </div>
  );
}

interface LatencyComparisonChartProps {
  idleMedianMs: number | null;
  loadedDlMs: number | null;
  loadedUlMs: number | null;
  dict: Dictionary;
}

export function LatencyComparisonChart({
  idleMedianMs,
  loadedDlMs,
  loadedUlMs,
  dict,
}: LatencyComparisonChartProps) {
  const data = {
    labels: [dict.test.idlePingLabel, dict.test.dlLoadedPingLabel, dict.test.ulLoadedPingLabel],
    datasets: [
      {
        label: dict.test.unitMs,
        data: [idleMedianMs ?? 0, loadedDlMs ?? 0, loadedUlMs ?? 0],
        backgroundColor: ['#2563eb', '#0891b2', '#d97706'],
        borderRadius: 4,
        barThickness: 32,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'ms', font: { size: 10 } },
        grid: { color: 'rgba(148, 163, 184, 0.15)' },
        ticks: { font: { size: 10 } },
      },
    },
  };

  return (
    <div className="h-56 w-full" dir="ltr">
      <Bar data={data} options={options} />
    </div>
  );
}

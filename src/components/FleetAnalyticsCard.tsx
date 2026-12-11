import React from 'react';
import { BarChart3, Package, Route, Truck } from 'lucide-react';
import type { FleetAnalytics } from '../types';

interface FleetAnalyticsCardProps {
  analytics: FleetAnalytics | null;
}

// Status colors mirror the operational palette used across the tracking list.
const STATUS_COLORS: Record<string, string> = {
  'IN TRANSIT': 'bg-blue-500',
  PENDING: 'bg-amber-500',
  DELIVERED: 'bg-emerald-500',
};

export const FleetAnalyticsCard: React.FC<FleetAnalyticsCardProps> = ({ analytics }) => {
  const data = analytics;
  const total = data?.totalShipments ?? 0;

  return (
    <section className="rounded-2xl bg-[var(--m3-surface)] dark:bg-[#121418] border border-[var(--m3-outline-variant)] dark:border-white/[0.08] p-4 sm:p-5 shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="text-[17px] font-semibold tracking-tight text-zinc-900 dark:text-white">
          Fleet Analytics
        </h2>
        <span className="text-[11.5px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
          {total} shipment{total === 1 ? '' : 's'}
        </span>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="rounded-xl bg-[var(--m3-surface-container-low)] dark:bg-white/[0.04] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <Package className="w-3.5 h-3.5" />
            Avg Progress
          </div>
          <div className="text-[22px] font-semibold tracking-tight text-zinc-900 dark:text-white mt-1">
            {data?.avgProgressPct ?? 0}%
          </div>
        </div>
        <div className="rounded-xl bg-[var(--m3-surface-container-low)] dark:bg-white/[0.04] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <Truck className="w-3.5 h-3.5" />
            Delivered
          </div>
          <div className="text-[22px] font-semibold tracking-tight text-zinc-900 dark:text-white mt-1">
            {data?.deliveredPct ?? 0}%
          </div>
        </div>
        <div className="rounded-xl bg-[var(--m3-surface-container-low)] dark:bg-white/[0.04] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <BarChart3 className="w-3.5 h-3.5" />
            Top Status
          </div>
          <div className="text-[13px] font-semibold tracking-tight text-zinc-900 dark:text-white mt-1.5 truncate">
            {data?.statusDistribution[0]?.status ?? '—'}
          </div>
        </div>
      </div>

      {/* Status distribution */}
      {total > 0 && (
        <div className="space-y-2 mb-4">
          {(data?.statusDistribution ?? []).map((bucket) => (
            <div key={bucket.status} className="flex items-center gap-2.5">
              <span className="w-[86px] shrink-0 text-[11.5px] text-zinc-600 dark:text-zinc-300 truncate">
                {bucket.status}
              </span>
              <div className="flex-1 h-[8px] rounded-full bg-[var(--m3-surface-container-high)] dark:bg-white/[0.08] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    STATUS_COLORS[bucket.status] ?? 'bg-zinc-400'
                  }`}
                  style={{ width: `${Math.min(100, bucket.pct)}%` }}
                />
              </div>
              <span className="w-[52px] shrink-0 text-right text-[11.5px] text-zinc-500 dark:text-zinc-400">
                {bucket.count} · {bucket.pct}%
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Top lanes */}
      {(data?.topLanes?.length ?? 0) > 0 && (
        <div className="pt-3 border-t border-[var(--m3-outline-variant)] dark:border-white/[0.08]">
          <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400 mb-2">
            <Route className="w-3.5 h-3.5" />
            Busiest Lanes
          </div>
          <ul className="space-y-1.5">
            {data!.topLanes.slice(0, 3).map((l) => (
              <li
                key={l.lane}
                className="flex items-center gap-2 text-[12px] text-zinc-600 dark:text-zinc-300"
              >
                <span className="truncate">{l.lane}</span>
                <span className="ml-auto font-medium text-zinc-900 dark:text-white">
                  {l.count}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {total === 0 && (
        <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400">
          No shipments yet — analytics populate once orders are created or ingested.
        </p>
      )}
    </section>
  );
};

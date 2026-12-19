'use client'

import { ArrowDownLeft, ArrowUpRight, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { BrandAvatar } from '@/components/brand-avatar'
import { DealStatusBadge, shortDate, usd } from '@/components/deal-status'
import { Chip } from '@/components/ui-bits'
import { getBusiness } from '@/lib/mock-data'
import { useTrade } from '@/lib/store'
import type { Deal } from '@/lib/types'

const filters = ['All', 'Active', 'Completed', 'Cancelled / Failed'] as const

const isActive = (d: Deal) => ['Awaiting logistics', 'In transit', 'Delivered'].includes(d.status)

export default function DealsPage() {
  const { deals } = useTrade()
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')

  const shown = deals.filter((d) =>
    filter === 'All'
      ? true
      : filter === 'Active'
        ? isActive(d)
        : filter === 'Completed'
          ? d.status === 'Completed'
          : d.status === 'Cancelled' || d.status === 'Failed',
  )

  const completed = deals.filter((d) => d.status === 'Completed')
  const volume = completed.reduce((s, d) => s + d.value, 0)

  return (
    <div className="min-h-full pb-8">
      <AppHeader back title="Deals & Transactions" subtitle="Every deal and payment, in one place" />

      <div className="grid grid-cols-3 gap-2 px-4 pt-4 text-center">
        <Summary value={`${deals.length}`} label="Deals" />
        <Summary value={`${deals.filter(isActive).length}`} label="Active" />
        <Summary value={usd(volume)} label="Completed value" />
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
        {filters.map((f) => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f}
          </Chip>
        ))}
      </div>

      <div className="space-y-2.5 px-4">
        {shown.map((d) => {
          const cp = getBusiness(d.counterpartyId)
          if (!cp) return null
          const selling = d.role === 'seller'
          const needsAction =
            (d.status === 'Delivered' && d.role === 'buyer') || d.status === 'Awaiting logistics'
          return (
            <Link
              key={d.id}
              href={`/deals/${d.id}`}
              className="block rounded-2xl border border-border bg-card p-3.5 active:bg-secondary/40"
            >
              <div className="flex items-center gap-3">
                <BrandAvatar name={cp.name} seed={cp.id} className="h-10 w-10 text-xs" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-semibold">{cp.name}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    {selling ? (
                      <ArrowUpRight className="h-3 w-3 text-primary" />
                    ) : (
                      <ArrowDownLeft className="h-3 w-3 text-accent" />
                    )}
                    {selling ? 'Sold' : 'Bought'} {d.quantity.toLocaleString()} {d.unit} {d.goods.toLowerCase()}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="mt-2.5 flex items-center gap-2 text-xs">
                <DealStatusBadge status={d.status} />
                <span className="text-muted-foreground">{shortDate(d.date)}</span>
                <span className="ml-auto font-display font-semibold">{usd(d.value)}</span>
              </div>
              {needsAction ? (
                <p className="mt-2 rounded-lg bg-accent/15 px-2.5 py-1.5 text-[11px] font-semibold text-accent">
                  {d.status === 'Delivered'
                    ? 'Action needed: confirm you received the goods'
                    : 'Action needed: choose a logistics company'}
                </p>
              ) : null}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function Summary({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-2 py-3">
      <p className="truncate font-display text-base font-bold">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  )
}

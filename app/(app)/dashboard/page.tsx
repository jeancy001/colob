'use client'

import { motion } from 'motion/react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Package,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { Stars } from '@/components/stars'
import { SectionTitle } from '@/components/ui-bits'
import {
  currentBusiness,
  dealCompletion,
  dealTrend,
  getBusiness,
  leads,
  qualityStats,
  quantityTotals,
} from '@/lib/mock-data'
import { useTrade } from '@/lib/store'
import { cn } from '@/lib/utils'

type Period = 'month' | 'year'

export default function DashboardPage() {
  const [period, setPeriod] = useState<Period>('month')
  const { deals } = useTrade()

  const completion = dealCompletion[period]
  const quality = qualityStats[period]
  const quantity = quantityTotals[period]
  const trend = dealTrend[period]
  const max = Math.max(...trend.map((d) => d.value))
  const total = completion.succeeded + completion.cancelled + completion.failed
  const successRate = Math.round((completion.succeeded / total) * 100)
  const periodPrefix = period === 'month' ? '2026-12' : '2026'
  const periodDeals = deals.filter((d) => d.date.startsWith(periodPrefix))
  const avgMatch = Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length)

  return (
    <div className="min-h-full pb-8">
      <AppHeader back title="Business Dashboard" subtitle={currentBusiness.name} />

      <div className="px-4 py-4">
        {/* Period */}
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">{completion.label}</p>
          <div className="flex rounded-xl border border-border bg-card p-0.5">
            {(['month', 'year'] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
                  'rounded-[10px] px-3 py-1 text-xs font-semibold capitalize transition-colors',
                  period === p ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                )}
              >
                {p === 'month' ? 'Month' : 'Year'}
              </button>
            ))}
          </div>
        </div>

        {/* Deal Completion */}
        <motion.div
          key={`completion-${period}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-card p-4"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <span className="font-display text-sm font-semibold">Deal Completion</span>
            </span>
            <span className="text-xs font-semibold text-success">{successRate}% success</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Figure value={completion.succeeded} label="Succeeded" tone="text-success" />
            <Figure value={completion.cancelled} label="Cancelled" tone="text-accent" />
            <Figure value={completion.failed} label="Failed" tone="text-destructive" />
          </div>
          <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-secondary">
            <div className="bg-success" style={{ width: `${(completion.succeeded / total) * 100}%` }} />
            <div className="bg-accent" style={{ width: `${(completion.cancelled / total) * 100}%` }} />
            <div className="bg-destructive" style={{ width: `${(completion.failed / total) * 100}%` }} />
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {completion.active} deals still in progress
          </p>
        </motion.div>

        {/* Tiles */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Tile
            icon={Package}
            label="Quantity"
            value={`${quantity.sent + quantity.received} t`}
            hint={`${quantity.sent} t sent · ${quantity.received} t received`}
            href="#quantity"
            delay={0.05}
          />
          <Tile
            icon={Star}
            label="Quality"
            value={`${quality.average.toFixed(1)} / 5`}
            hint={`${quality.ratings} buyer ratings`}
            href="#quality"
            delay={0.1}
          />
          <Tile
            icon={Target}
            label="Leads"
            value={`${leads.length}`}
            hint="From AI matching"
            href="#leads"
            delay={0.15}
          />
          <Tile
            icon={Sparkles}
            label="Match score avg"
            value={`${avgMatch}%`}
            hint="Across your leads"
            delay={0.2}
          />
        </div>

        {/* Deal Completion Trend */}
        <div className="mt-5 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold">Deal Completion Trend</h2>
              <p className="text-xs text-muted-foreground">
                Deals completed successfully, {period === 'month' ? 'this month by week' : 'this year by month'}
              </p>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">
              <TrendingUp className="h-3.5 w-3.5" /> {completion.change}
            </span>
          </div>
          <div className="mt-5 flex h-36 items-end justify-between gap-2">
            {trend.map((d, i) => (
              <div key={`${d.label}-${i}`} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[10px] font-semibold text-muted-foreground">{d.value}</span>
                <motion.div
                  key={`${period}-${i}`}
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.value / max) * 75}%` }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 200, damping: 24 }}
                  className={cn(
                    'w-full rounded-t-md',
                    i === trend.length - 1 ? 'bg-primary' : 'bg-primary/35',
                  )}
                />
                <span className="whitespace-nowrap text-[10px] text-muted-foreground">{d.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Your trade is growing: {completion.change} more completed deals than the previous{' '}
            {period}.
          </p>
        </div>

        {/* Quality */}
        <div id="quality" className="mt-6 scroll-mt-20">
          <SectionTitle title="Quality" />
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="font-display text-3xl font-bold">{quality.average.toFixed(1)}</p>
                <Stars value={quality.average} />
                <p className="mt-1 text-[11px] text-muted-foreground">{quality.ratings} ratings</p>
              </div>
              <div className="flex-1 space-y-1">
                {[5, 4, 3, 2, 1].map((n) => {
                  const count = quality.distribution[n - 1]
                  return (
                    <div key={n} className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="w-2">{n}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${(count / quality.ratings) * 100}%` }}
                        />
                      </div>
                      <span className="w-5 text-right">{count}</span>
                    </div>
                  )
                })}
              </div>
            </div>
            <p className="mt-3 border-t border-border pt-2.5 text-[11px] leading-snug text-muted-foreground">
              Buyers rate quality from 1 to 5 after confirming they received the goods. You and WGI
              can both track your rating.
            </p>
          </div>
        </div>

        {/* Quantity per deal */}
        <div id="quantity" className="mt-6 scroll-mt-20">
          <SectionTitle
            title="Quantity"
            action={
              <Link href="/deals" className="text-xs font-medium text-primary">
                All deals
              </Link>
            }
          />
          <div className="space-y-2.5">
            {periodDeals.length === 0 ? (
              <p className="text-sm text-muted-foreground">No deals in this period.</p>
            ) : null}
            {periodDeals.map((d) => {
              const cp = getBusiness(d.counterpartyId)
              const sent = d.role === 'seller'
              return (
                <Link
                  key={d.id}
                  href={`/deals/${d.id}`}
                  className="block rounded-2xl border border-border bg-card p-3.5 active:bg-secondary/40"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-xl',
                        sent ? 'bg-primary/15 text-primary' : 'bg-accent/15 text-accent',
                      )}
                    >
                      {sent ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-semibold">
                        {d.quantity.toLocaleString()} {d.unit} {sent ? 'sent' : 'received'}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {sent ? 'To' : 'From'} {cp?.name} · {sent ? d.destination : d.origin}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-[11px]">
                    <Detail icon={Package} label="Goods" value={d.goodsType} />
                    <Detail icon={CreditCard} label="Payment" value={d.paymentMethod} />
                    <Detail icon={Truck} label="Logistics" value={d.logistics ?? 'Not chosen'} />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>

        {/* Active Leads */}
        <div id="leads" className="mt-6 scroll-mt-20">
          <SectionTitle title="Active Leads" />
          <div className="space-y-2.5">
            {leads.map((l) => {
              const b = getBusiness(l.id)
              if (!b) return null
              return (
                <Link
                  key={l.id}
                  href={`/business/${b.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                    <Users className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-semibold">{b.name}</p>
                    <p className="text-xs text-muted-foreground">{l.stage}</p>
                  </div>
                  <div className="flex flex-col items-center rounded-xl bg-primary/10 px-2.5 py-1">
                    <span className="font-display text-sm font-bold text-primary">{l.score}%</span>
                    <span className="text-[9px] uppercase tracking-wide text-primary/80">match</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function Figure({ value, label, tone }: { value: number; label: string; tone: string }) {
  return (
    <div className="rounded-xl bg-secondary/50 py-2">
      <p className={cn('font-display text-xl font-bold', tone)}>{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  )
}

function Tile({
  icon: Icon,
  label,
  value,
  hint,
  href,
  delay,
}: {
  icon: typeof Package
  label: string
  value: string
  hint: string
  href?: string
  delay: number
}) {
  const body = (
    <>
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <p className="mt-3 font-display text-2xl font-bold">{value}</p>
      <p className="text-xs font-medium">{label}</p>
      <p className="truncate text-[11px] text-muted-foreground">{hint}</p>
    </>
  )
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-border bg-card p-4"
    >
      {href ? <a href={href}>{body}</a> : body}
    </motion.div>
  )
}

function Detail({ icon: Icon, label, value }: { icon: typeof Package; label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg bg-secondary/50 px-2 py-1.5">
      <p className="flex items-center gap-1 text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </p>
      <p className="truncate font-medium">{value}</p>
    </div>
  )
}

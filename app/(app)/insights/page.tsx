'use client'

import { motion } from 'motion/react'
import {
  FileCheck2,
  MapPin,
  Minus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Truck,
  BarChart3,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { Chip } from '@/components/ui-bits'
import { currentBusiness, marketInsights } from '@/lib/mock-data'
import type { MarketInsight } from '@/lib/types'
import { cn } from '@/lib/utils'

const categories = ['All', 'Prices', 'Demand', 'Regulation', 'Logistics'] as const

const categoryIcon: Record<MarketInsight['category'], LucideIcon> = {
  Prices: BarChart3,
  Demand: TrendingUp,
  Regulation: FileCheck2,
  Logistics: Truck,
}

export default function MarketInsightPage() {
  const [category, setCategory] = useState<(typeof categories)[number]>('All')
  const filtered =
    category === 'All' ? marketInsights : marketInsights.filter((i) => i.category === category)

  return (
    <div className="min-h-full pb-8">
      <AppHeader back title="Market Insight" subtitle="Customized for your business" />

      <div className="px-4 pt-4">
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Tailored to you
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-foreground">
            Based on what you sell ({currentBusiness.sells.join(', ').toLowerCase()}), what you buy,
            and the countries you trade with.
          </p>
        </div>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
        {categories.map((c) => (
          <Chip key={c} active={category === c} onClick={() => setCategory(c)}>
            {c}
          </Chip>
        ))}
      </div>

      <div className="space-y-3 px-4">
        {filtered.map((m, i) => {
          const Icon = categoryIcon[m.category]
          return (
            <motion.article
              key={m.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                  {m.category}
                </span>
                <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {m.region}
                </span>
              </div>

              <div className="mt-3 flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-balance font-display text-[15px] font-semibold leading-snug">
                    {m.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                    {m.detail}
                  </p>
                </div>
                {m.change ? <Change trend={m.trend} value={m.change} /> : null}
              </div>

              {m.series ? <Sparkline values={m.series} trend={m.trend} /> : null}

              <p className="mt-3 border-t border-border pt-2.5 text-[11px] font-medium text-primary">
                Why you see this: {m.relevance}
              </p>
            </motion.article>
          )
        })}
      </div>
    </div>
  )
}

function Change({ trend, value }: { trend: MarketInsight['trend']; value: string }) {
  const Icon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  return (
    <span
      className={cn(
        'flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold',
        trend === 'up'
          ? 'bg-success/15 text-success'
          : trend === 'down'
            ? 'bg-destructive/10 text-destructive'
            : 'bg-secondary text-muted-foreground',
      )}
    >
      <Icon className="h-3.5 w-3.5" /> {value}
    </span>
  )
}

function Sparkline({ values, trend }: { values: number[]; trend: MarketInsight['trend'] }) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const pts = values
    .map((v, i) => `${(i / (values.length - 1)) * 100},${28 - ((v - min) / range) * 24}`)
    .join(' ')
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="mt-3 h-10 w-full" aria-hidden>
      <polyline
        points={pts}
        fill="none"
        vectorEffect="non-scaling-stroke"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        className={trend === 'down' ? 'stroke-destructive' : 'stroke-success'}
      />
    </svg>
  )
}

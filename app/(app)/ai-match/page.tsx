'use client'

import { motion } from 'motion/react'
import { Check, ClipboardList, MapPin, Settings2, Sparkles, Users } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { BrandAvatar } from '@/components/brand-avatar'
import { ConnectButton } from '@/components/connect-button'
import { LeadPreferenceSheet } from '@/components/lead-preference'
import { TrustBadge } from '@/components/trust-score'
import { EmptyState, TypeBadge, VerifiedTick } from '@/components/ui-bits'
import { matchesForPreference, type MatchResult } from '@/lib/matching'
import { currentBusiness } from '@/lib/mock-data'
import { useTrade } from '@/lib/store'
import { cn } from '@/lib/utils'

type Tab = 'buyers' | 'sellers'

export default function MatchPage() {
  const { leadPreference, connectedIds, needs } = useTrade()
  const { buyers, sellers } = matchesForPreference(leadPreference, connectedIds)
  const [tab, setTab] = useState<Tab>(leadPreference === 'sellers' ? 'sellers' : 'buyers')
  const [prefOpen, setPrefOpen] = useState(false)
  const activeTab: Tab =
    leadPreference === 'both' ? tab : leadPreference === 'sellers' ? 'sellers' : 'buyers'
  const list = activeTab === 'buyers' ? buyers : sellers
  const latestNeed = needs[0]

  return (
    <div className="flex min-h-full flex-col pb-8">
      <AppHeader
        title="Match"
        subtitle="Businesses the AI matched to you"
        right={
          <button
            onClick={() => setPrefOpen(true)}
            aria-label="Lead preference"
            className="flex h-9 items-center gap-1.5 rounded-full bg-card px-3 text-xs font-semibold active:scale-95"
          >
            <Settings2 className="h-4 w-4" /> Leads
          </button>
        }
      />

      <div className="px-4 pt-4">
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-3.5 text-[13px] leading-snug">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
            <Sparkles className="h-3.5 w-3.5" /> How you were matched
          </p>
          <p className="mt-1 text-foreground">
            {latestNeed
              ? `Your latest need: ${latestNeed.direction} ${latestNeed.quantity} ${latestNeed.unit} of ${latestNeed.product.toLowerCase()}.`
              : `You sell ${currentBusiness.sells.join(', ').toLowerCase()} and buy ${currentBusiness.buys.join(', ').toLowerCase()}.`}{' '}
            Your connections are ranked first.
          </p>
        </div>

        {leadPreference === 'both' ? (
          <div className="mt-3 grid grid-cols-2 rounded-xl border border-border bg-card p-0.5">
            {(
              [
                ['buyers', `Buyers (${buyers.length})`],
                ['sellers', `Sellers (${sellers.length})`],
              ] as [Tab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={cn(
                  'rounded-[10px] py-2 text-[13px] font-semibold transition-colors',
                  activeTab === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {list.length} matched {activeTab}
          </p>
        )}

        <div className="mt-3 space-y-3">
          {list.length === 0 ? (
            <EmptyState
              icon={<Users className="h-7 w-7" />}
              title={`No matched ${activeTab} yet`}
              description="Submit a need and the AI will find who can trade with you."
              action={
                <Link
                  href="/need"
                  className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                  Fill a need form
                </Link>
              }
            />
          ) : (
            list.map((m, i) => <MatchCard key={m.business.id} match={m} index={i} />)
          )}
        </div>

        <Link
          href="/need"
          className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/40 py-3 text-sm font-semibold text-primary"
        >
          <ClipboardList className="h-4 w-4" /> Submit a new need
        </Link>
      </div>

      <LeadPreferenceSheet open={prefOpen} onClose={() => setPrefOpen(false)} />
    </div>
  )
}

function MatchCard({ match: m, index }: { match: MatchResult; index: number }) {
  const b = m.business
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="rounded-2xl border border-border bg-card p-4"
    >
      <Link href={`/business/${b.id}`} className="flex items-start gap-3">
        <BrandAvatar name={b.name} seed={b.id} className="h-12 w-12" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <h3 className="truncate font-display text-[15px] font-semibold">{b.name}</h3>
            {b.verified ? <VerifiedTick /> : null}
          </div>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" /> {b.city}, {b.country}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <TypeBadge type={b.type} />
            {m.connected ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                <Users className="h-3 w-3" /> Connection
              </span>
            ) : null}
          </div>
        </div>
        <span className="flex flex-col items-center rounded-2xl bg-primary px-2.5 py-1.5 text-primary-foreground">
          <span className="font-display text-base font-bold leading-none">{m.score}%</span>
          <span className="text-[9px] font-semibold uppercase tracking-wide">match</span>
        </span>
      </Link>

      <ul className="mt-3 space-y-1.5 rounded-xl bg-secondary/50 p-3">
        {m.reasons.map((r) => (
          <li key={r} className="flex items-start gap-2 text-[13px] leading-snug">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>{r}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center justify-between gap-2">
        {b.trust ? <TrustBadge score={b.trust.score} /> : <span />}
        <ConnectButton id={b.id} name={b.name} />
      </div>
    </motion.article>
  )
}

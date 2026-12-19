'use client'

import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Info, MapPin } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { AfricaMap } from '@/components/africa-map'
import { BrandAvatar } from '@/components/brand-avatar'
import { ConnectButton } from '@/components/connect-button'
import { Chip, TypeBadge, VerifiedTick } from '@/components/ui-bits'
import { useLanguage } from '@/lib/i18n'
import { businesses, currentBusiness, getBusiness } from '@/lib/mock-data'
import type { TradeType } from '@/lib/types'
import { cn } from '@/lib/utils'

type Role = 'all' | 'buyers' | 'sellers'

export default function MapPage() {
  const { t } = useLanguage()
  const [scope, setScope] = useState<'country' | 'africa'>('country')
  const [role, setRole] = useState<Role>('all')
  const [type, setType] = useState<TradeType | 'all'>('all')
  const [selectedId, setSelectedId] = useState<string>()

  const visible = useMemo(
    () =>
      businesses.filter((b) => {
        if (scope === 'country' && b.country !== currentBusiness.country) return false
        if (role === 'buyers' && b.buys.length === 0) return false
        if (role === 'sellers' && b.sells.length === 0) return false
        if (type !== 'all' && b.type !== type && b.secondaryType !== type) return false
        return true
      }),
    [scope, role, type],
  )

  const selected = selectedId ? getBusiness(selectedId) : undefined
  const selectedVisible = selected && visible.some((b) => b.id === selected.id)

  return (
    <div className="pb-8">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight">{t('map.title')}</h1>
            <p className="text-xs text-muted-foreground">
              {visible.length} business{visible.length === 1 ? '' : 'es'}{' '}
              {scope === 'country' ? `in ${currentBusiness.country}` : 'across Africa'}
            </p>
          </div>
          <div className="flex rounded-xl border border-border bg-card p-0.5">
            {(
              [
                ['country', currentBusiness.country],
                ['africa', 'Africa'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setScope(key)
                  setSelectedId(undefined)
                }}
                className={cn(
                  'rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-colors',
                  scope === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-3">
        {(
          [
            ['all', 'Everyone'],
            ['buyers', 'Buyers'],
            ['sellers', 'Sellers'],
          ] as [Role, string][]
        ).map(([key, label]) => (
          <Chip key={key} active={role === key} onClick={() => setRole(key)}>
            {label}
          </Chip>
        ))}
        <span className="mx-0.5 w-px shrink-0 bg-border" />
        {(['all', 'Vendor / Trader', 'Distributor'] as const).map((key) => (
          <Chip key={key} active={type === key} onClick={() => setType(key)}>
            {key === 'all' ? 'All types' : key}
          </Chip>
        ))}
      </div>

      <div className="px-4 pt-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={scope}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <AfricaMap
              scope={scope}
              country={currentBusiness.country}
              points={[
                { business: currentBusiness, isMe: true },
                ...visible.map((b) => ({ business: b })),
              ]}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </motion.div>
        </AnimatePresence>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" /> Vendor / Trader
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.6_0.15_240)]" /> Distributor
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-foreground" /> You
          </span>
        </div>

        <AnimatePresence mode="wait">
          {selected && selectedVisible ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mt-4 rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex items-start gap-3">
                <BrandAvatar name={selected.name} seed={selected.id} className="h-11 w-11" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <p className="truncate font-display text-sm font-semibold">{selected.name}</p>
                    {selected.verified ? <VerifiedTick /> : null}
                  </div>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {selected.city}, {selected.country}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <TypeBadge type={selected.type} />
                    {selected.secondaryType ? (
                      <TypeBadge type={selected.secondaryType} secondary />
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-[13px]">
                {selected.buys.length ? (
                  <p>
                    <span className="font-semibold">Buys: </span>
                    <span className="text-muted-foreground">{selected.buys.join(', ')}</span>
                  </p>
                ) : null}
                {selected.sells.length ? (
                  <p>
                    <span className="font-semibold">Sells: </span>
                    <span className="text-muted-foreground">{selected.sells.join(', ')}</span>
                  </p>
                ) : null}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link
                  href={`/business/${selected.id}`}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-border py-2 text-[13px] font-semibold active:scale-95"
                >
                  View profile <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <ConnectButton id={selected.id} name={selected.name} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-4 flex items-start gap-2.5 rounded-2xl border border-border bg-card p-3.5 text-[13px] leading-snug text-muted-foreground"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                Tap a dot to see the business. You don&apos;t need to search for buyers or sellers:
                submit a <Link href="/need" className="font-semibold text-primary">need</Link> and
                the AI matches you with the right buyers or sellers.
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

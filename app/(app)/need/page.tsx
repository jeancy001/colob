'use client'

import { AnimatePresence, motion } from 'motion/react'
import { ArrowDownLeft, ArrowUpRight, Clock, Loader2, Sparkles, Users } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { BrandAvatar } from '@/components/brand-avatar'
import { useToast } from '@/components/toast'
import { Chip, TypeBadge } from '@/components/ui-bits'
import { matchesForNeed } from '@/lib/matching'
import { CONNECTION_PRIORITY_MINUTES, africanCountries, currentBusiness } from '@/lib/mock-data'
import { useTrade } from '@/lib/store'
import type { Need, NeedDirection } from '@/lib/types'
import { cn } from '@/lib/utils'

const units = ['t', 'kg', 'crates', 'units']
const timelines = ['As soon as possible', 'Within 2 weeks', 'Within a month', 'Next quarter']

const inputCls =
  'w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary'

export default function NeedFormPage() {
  const { addNeed, needs } = useTrade()
  const toast = useToast()
  const [direction, setDirection] = useState<NeedDirection>('sell')
  const [product, setProduct] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('t')
  const [countries, setCountries] = useState<string[]>([])
  const [timeline, setTimeline] = useState(timelines[1])
  const [notes, setNotes] = useState('')
  const [matching, setMatching] = useState(false)
  const [submittedId, setSubmittedId] = useState<string>()

  const suggestions = direction === 'sell' ? currentBusiness.sells : currentBusiness.buys
  const valid = product.trim() && Number(quantity) > 0 && countries.length > 0
  const submitted = needs.find((n) => n.id === submittedId)

  function submit() {
    if (!valid) return
    setMatching(true)
    const need: Need = {
      id: `need-${Date.now()}`,
      direction,
      product: product.trim(),
      quantity: Number(quantity),
      unit,
      countries,
      timeline,
      notes: notes.trim(),
      submittedAt: Date.now(),
    }
    setTimeout(() => {
      addNeed(need)
      setSubmittedId(need.id)
      setMatching(false)
      toast('Need submitted. Your connections receive it first.')
    }, 1200)
  }

  if (submitted) return <NeedResult need={submitted} onNew={() => setSubmittedId(undefined)} />

  return (
    <div className="min-h-full pb-8">
      <AppHeader back title="Need Form" subtitle="Tell us what you want to sell or buy" />

      <div className="px-4 pt-4">
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ['sell', 'I want to sell', ArrowUpRight],
              ['buy', 'I want to buy', ArrowDownLeft],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => {
                setDirection(key)
                setProduct('')
              }}
              className={cn(
                'flex items-center justify-center gap-2 rounded-2xl border py-3 text-sm font-semibold transition-colors',
                direction === key
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-card text-muted-foreground',
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <Label>What do you want to {direction}?</Label>
        <input
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          placeholder={direction === 'sell' ? 'e.g. Tomatoes' : 'e.g. Packaging'}
          className={inputCls}
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <Chip key={s} active={product === s} onClick={() => setProduct(s)} className="py-1 text-xs">
              {s}
            </Chip>
          ))}
        </div>

        <Label>Quantity</Label>
        <div className="flex gap-2">
          <input
            value={quantity}
            onChange={(e) => setQuantity(e.target.value.replace(/[^0-9.]/g, ''))}
            inputMode="decimal"
            placeholder="e.g. 20"
            className={inputCls}
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary"
          >
            {units.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </div>

        <Label>{direction === 'sell' ? 'Sell to which countries?' : 'Buy from which countries?'}</Label>
        <div className="flex flex-wrap gap-1.5">
          {africanCountries.map((c) => (
            <Chip
              key={c}
              active={countries.includes(c)}
              onClick={() =>
                setCountries((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]))
              }
              className="py-1 text-xs"
            >
              {c}
            </Chip>
          ))}
        </div>

        <Label>When?</Label>
        <div className="flex flex-wrap gap-1.5">
          {timelines.map((t) => (
            <Chip key={t} active={timeline === t} onClick={() => setTimeline(t)} className="py-1 text-xs">
              {t}
            </Chip>
          ))}
        </div>

        <Label>Anything else? (optional)</Label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Quality grade, price range, packaging, delivery terms…"
          className={cn(inputCls, 'resize-none')}
        />

        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-secondary/60 px-3.5 py-3 text-[12px] leading-snug text-muted-foreground">
          <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          Your connections receive this need first. After {CONNECTION_PRIORITY_MINUTES} minutes it
          opens to all other businesses on KOLOB.
        </div>

        <button
          onClick={submit}
          disabled={!valid || matching}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground active:scale-[0.98] disabled:opacity-40"
        >
          {matching ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> AI is matching…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Submit need
            </>
          )}
        </button>
      </div>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1.5 mt-5 block text-xs font-semibold text-muted-foreground">{children}</label>
}

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}

function NeedResult({ need, onNew }: { need: Need; onNew: () => void }) {
  const { connectedIds } = useTrade()
  const now = useNow()
  const matches = matchesForNeed(need.direction, need.product, need.countries, connectedIds)
  const windowEnds = need.submittedAt + CONNECTION_PRIORITY_MINUTES * 60_000
  const msLeft = Math.max(0, windowEnds - now)
  const open = msLeft === 0
  const mm = String(Math.floor(msLeft / 60_000)).padStart(2, '0')
  const ss = String(Math.floor((msLeft % 60_000) / 1000)).padStart(2, '0')
  const connected = matches.filter((m) => m.connected)
  const others = matches.filter((m) => !m.connected)
  const role = need.direction === 'sell' ? 'buyers' : 'sellers'

  return (
    <div className="min-h-full pb-8">
      <AppHeader back title="Your need" subtitle="Matched by KOLOB AI" />
      <div className="px-4 pt-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {need.direction === 'sell' ? 'Selling' : 'Buying'}
          </p>
          <p className="mt-0.5 font-display text-lg font-bold">
            {need.quantity.toLocaleString()} {need.unit} of {need.product.toLowerCase()}
          </p>
          <p className="text-xs text-muted-foreground">
            {need.direction === 'sell' ? 'To' : 'From'} {need.countries.join(', ')} · {need.timeline}
          </p>
        </div>

        <div
          className={cn(
            'mt-3 flex items-center gap-3 rounded-2xl border p-3.5',
            open ? 'border-success/30 bg-success/10' : 'border-primary/30 bg-primary/10',
          )}
        >
          <Clock className={cn('h-5 w-5 shrink-0', open ? 'text-success' : 'text-primary')} />
          <div className="flex-1 text-[13px] leading-snug">
            {open ? (
              <>
                <span className="font-semibold">Open to all businesses.</span> The priority window
                for your connections has ended.
              </>
            ) : (
              <>
                <span className="font-semibold">Connections only</span> for the next{' '}
                <span className="font-mono font-semibold">
                  {mm}:{ss}
                </span>
                . Then other matched businesses receive it.
              </>
            )}
          </div>
        </div>

        <MatchGroup
          title={`Your connections (${connected.length})`}
          hint="Received your need now"
          items={connected}
          locked={false}
        />
        <MatchGroup
          title={`Other matched ${role} (${others.length})`}
          hint={open ? 'Received your need' : `Receive it in ${mm}:${ss}`}
          items={others}
          locked={!open}
        />

        {matches.length === 0 ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            No {role} for {need.product.toLowerCase()} yet. We will notify you as soon as the AI
            finds one.
          </p>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            onClick={onNew}
            className="rounded-2xl border border-border bg-card py-3 text-sm font-semibold active:scale-[0.98]"
          >
            New need
          </button>
          <Link
            href="/ai-match"
            className="rounded-2xl bg-primary py-3 text-center text-sm font-semibold text-primary-foreground active:scale-[0.98]"
          >
            All matches
          </Link>
        </div>
      </div>
    </div>
  )
}

function MatchGroup({
  title,
  hint,
  items,
  locked,
}: {
  title: string
  hint: string
  items: ReturnType<typeof matchesForNeed>
  locked: boolean
}) {
  if (items.length === 0) return null
  return (
    <div className="mt-5">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-display text-sm font-semibold">{title}</h2>
        <span className="text-[11px] text-muted-foreground">{hint}</span>
      </div>
      <div className="space-y-2">
        <AnimatePresence>
          {items.map((m, i) => (
            <motion.div
              key={m.business.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                href={`/business/${m.business.id}`}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-opacity',
                  locked && 'opacity-55',
                )}
              >
                <BrandAvatar name={m.business.name} seed={m.business.id} className="h-10 w-10 text-xs" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{m.business.name}</p>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <TypeBadge type={m.business.type} className="px-1.5 text-[10px]" />
                    <span className="truncate text-[11px] text-muted-foreground">{m.business.country}</span>
                  </div>
                </div>
                <span className="rounded-xl bg-primary/10 px-2 py-1 font-display text-sm font-bold text-primary">
                  {m.score}%
                </span>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

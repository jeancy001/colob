'use client'

import { motion } from 'motion/react'
import {
  ArrowRight,
  CircleAlert,
  CreditCard,
  MapPin,
  Package,
  PackageCheck,
  Scale,
  Sparkles,
  Star,
  Tag,
  Truck,
} from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { BrandAvatar } from '@/components/brand-avatar'
import { DealStatusBadge, shortDate, usd } from '@/components/deal-status'
import { Sheet } from '@/components/sheet'
import { Stars } from '@/components/stars'
import { useToast } from '@/components/toast'
import { SectionTitle } from '@/components/ui-bits'
import { getBusiness, recommendLogistics } from '@/lib/mock-data'
import { useTrade } from '@/lib/store'
import type { Deal } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function DealDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { deals } = useTrade()
  const deal = deals.find((d) => d.id === id)
  const cp = deal ? getBusiness(deal.counterpartyId) : undefined

  if (!deal || !cp) {
    return <AppHeader back title="Deal not found" />
  }

  const selling = deal.role === 'seller'

  return (
    <div className="min-h-full pb-8">
      <AppHeader back title={deal.goods} subtitle={`Deal #${deal.id.toUpperCase()}`} />

      <div className="px-4 pt-4">
        {/* Summary */}
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <Link href={`/business/${cp.id}`}>
              <BrandAvatar name={cp.name} seed={cp.id} className="h-11 w-11" />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                {selling ? 'Sold to' : 'Bought from'}
              </p>
              <Link href={`/business/${cp.id}`} className="block truncate font-display text-sm font-semibold">
                {cp.name}
              </Link>
            </div>
            <DealStatusBadge status={deal.status} />
          </div>
          <div className="mt-3 flex items-end justify-between border-t border-border pt-3">
            <div>
              <p className="text-[11px] text-muted-foreground">Deal value</p>
              <p className="font-display text-2xl font-bold">{usd(deal.value)}</p>
            </div>
            <p className="text-xs text-muted-foreground">Confirmed {shortDate(deal.date)}</p>
          </div>
          {deal.cancelReason ? (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-destructive/10 px-3 py-2 text-[12px] text-destructive">
              <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {deal.cancelReason}
            </p>
          ) : null}
        </div>

        {/* Actions */}
        {deal.status === 'Awaiting logistics' ? <LogisticsRecommendation deal={deal} /> : null}
        {deal.status === 'Delivered' && deal.role === 'buyer' ? <ConfirmReceipt deal={deal} /> : null}

        {/* Quality */}
        {deal.rating ? (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-accent/30 bg-accent/10 p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-accent">
              <Star className="h-5 w-5 fill-accent" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">
                {selling ? 'Buyer’s quality rating' : 'Your quality rating'}
              </p>
              <Stars value={deal.rating} className="mt-0.5" />
            </div>
            <span className="font-display text-xl font-bold">{deal.rating}/5</span>
          </div>
        ) : null}

        {/* Details */}
        <div className="mt-6">
          <SectionTitle title="Deal details" />
          <div className="grid grid-cols-2 gap-2">
            <Info icon={Package} label="Goods" value={deal.goods} />
            <Info icon={Tag} label="Type of goods" value={deal.goodsType} />
            <Info
              icon={Scale}
              label={selling ? 'Quantity sent' : 'Quantity received'}
              value={`${deal.quantity.toLocaleString()} ${deal.unit}`}
            />
            <Info icon={CreditCard} label="Payment method" value={deal.paymentMethod} />
            <Info icon={MapPin} label="From" value={deal.origin} />
            <Info icon={MapPin} label="To" value={deal.destination} />
            <Info
              icon={Truck}
              label="Logistics company"
              value={deal.logistics ?? 'Not chosen yet'}
              wide
            />
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-6">
          <SectionTitle title="What happened" />
          <ol className="relative ml-2 border-l border-border pl-5">
            {deal.events.map((e, i) => (
              <li key={i} className="relative pb-4 last:pb-0">
                <span
                  className={cn(
                    'absolute -left-[26px] top-1 h-3 w-3 rounded-full ring-4 ring-background',
                    i === deal.events.length - 1 ? 'bg-primary' : 'bg-muted-foreground/40',
                  )}
                />
                <p className="text-[13px] font-semibold leading-snug">{e.label}</p>
                {e.detail ? <p className="text-xs text-muted-foreground">{e.detail}</p> : null}
                <p className="text-[11px] text-muted-foreground">{shortDate(e.date)}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Transactions */}
        <div className="mt-6">
          <SectionTitle title="Transaction history" />
          {deal.transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No payments were made for this deal.</p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {deal.transactions.map((t, i) => (
                <div
                  key={t.id}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3',
                    i !== deal.transactions.length - 1 && 'border-b border-border',
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{t.label}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {shortDate(t.date)} · {deal.paymentMethod}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-sm font-semibold">{usd(t.amount)}</p>
                    <p
                      className={cn(
                        'text-[11px] font-semibold',
                        t.status === 'Paid'
                          ? 'text-success'
                          : t.status === 'Refunded'
                            ? 'text-destructive'
                            : 'text-accent',
                      )}
                    >
                      {t.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Info({
  icon: Icon,
  label,
  value,
  wide,
}: {
  icon: typeof Package
  label: string
  value: string
  wide?: boolean
}) {
  return (
    <div className={cn('rounded-2xl border border-border bg-card p-3', wide && 'col-span-2')}>
      <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </p>
      <p className="mt-0.5 text-[13px] font-semibold leading-snug">{value}</p>
    </div>
  )
}

/** After a deal is confirmed, the AI always recommends several logistics companies. */
function LogisticsRecommendation({ deal }: { deal: Deal }) {
  const { chooseLogistics } = useTrade()
  const toast = useToast()
  const options = recommendLogistics(deal)
  const [choice, setChoice] = useState(options[0]?.provider.id)

  return (
    <div className="mt-4 rounded-2xl border border-primary/30 bg-primary/[0.06] p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
        <Sparkles className="h-3.5 w-3.5" /> AI logistics recommendation
      </p>
      <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
        Based on this deal&apos;s type ({deal.goodsType.toLowerCase()}) and size (
        {deal.quantity.toLocaleString()} {deal.unit}). You make the final choice.
      </p>
      <div className="mt-3 space-y-2">
        {options.map(({ provider: p, score, reason, estimate }) => (
          <button
            key={p.id}
            onClick={() => setChoice(p.id)}
            className={cn(
              'w-full rounded-xl border bg-card p-3 text-left transition-colors',
              choice === p.id ? 'border-primary ring-1 ring-primary' : 'border-border',
            )}
          >
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-primary" />
              <span className="flex-1 text-sm font-semibold">{p.name}</span>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                {score}% fit
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{p.specialty}</p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
              <span>≈ {usd(estimate)}</span>
              <span>{p.eta}</span>
              <span className="flex items-center gap-0.5">
                <Star className="h-3 w-3 fill-accent text-accent" /> {p.rating}
              </span>
            </div>
            <p className="mt-1 text-[11px] font-medium text-primary">Why: {reason}</p>
          </button>
        ))}
      </div>
      <button
        onClick={() => {
          const picked = options.find((o) => o.provider.id === choice)
          if (!picked) return
          chooseLogistics(deal.id, picked.provider.name)
          toast(`${picked.provider.name} booked for this deal`)
        }}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground active:scale-[0.98]"
      >
        Use this logistics company <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  )
}

/** Buyer confirms receipt; a pop-up then asks them to rate quality from 1 to 5. */
function ConfirmReceipt({ deal }: { deal: Deal }) {
  const { confirmReceipt } = useTrade()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(0)

  return (
    <>
      <div className="mt-4 rounded-2xl border border-accent/30 bg-accent/10 p-4">
        <p className="text-sm font-semibold">Have you received the goods?</p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          Confirm receipt to release the remaining payment to the seller.
        </p>
        <button
          onClick={() => setOpen(true)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground active:scale-[0.98]"
        >
          <PackageCheck className="h-4 w-4" /> I received the goods
        </button>
      </div>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Rate the quality"
        subtitle={`How was the quality of the ${deal.goods.toLowerCase()} you received?`}
      >
        <div className="flex justify-center gap-2 py-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <motion.button
              key={n}
              whileTap={{ scale: 0.85 }}
              onClick={() => setRating(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
            >
              <Star
                className={cn(
                  'h-10 w-10 transition-colors',
                  n <= rating ? 'fill-accent text-accent' : 'text-muted-foreground/40',
                )}
              />
            </motion.button>
          ))}
        </div>
        <p className="mb-4 h-4 text-center text-xs text-muted-foreground">
          {['', 'Poor', 'Below expectations', 'Acceptable', 'Good', 'Excellent'][rating]}
        </p>
        <p className="mb-4 text-center text-[11px] text-muted-foreground">
          The seller sees your rating. WGI also tracks quality across the platform.
        </p>
        <button
          disabled={rating === 0}
          onClick={() => {
            confirmReceipt(deal.id, rating)
            setOpen(false)
            toast(`Receipt confirmed · quality rated ${rating}/5`)
          }}
          className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground active:scale-[0.98] disabled:opacity-40"
        >
          Submit rating
        </button>
      </Sheet>
    </>
  )
}

'use client'

import {
  BarChart3,
  Bell,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  LineChart,
  LogOut,
  MapPin,
  Pencil,
  PhoneCall,
  ReceiptText,
  Settings,
  Shield,
  Sparkles,
  Target,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { BrandAvatar } from '@/components/brand-avatar'
import { LanguageSwitcher } from '@/components/language-switcher'
import { LeadPreferenceSheet } from '@/components/lead-preference'
import { RequestCallSheet } from '@/components/request-call'
import { ThemeToggle } from '@/components/theme-toggle'
import { TierBadge, TypeBadge, VerifiedTick, formatCount } from '@/components/ui-bits'
import { useToast } from '@/components/toast'
import { currentBusiness, initialConnectedIds } from '@/lib/mock-data'
import { useTrade } from '@/lib/store'

const shortcuts = [
  { href: '/dashboard', label: 'Business Dashboard', icon: BarChart3, hint: 'Deals, quality & leads' },
  { href: '/deals', label: 'Deals & Transactions', icon: ReceiptText, hint: 'Full history' },
  { href: '/need', label: 'Need Form', icon: ClipboardList, hint: 'Sell or buy' },
  { href: '/insights', label: 'Market Insight', icon: LineChart, hint: 'Customized for you' },
]

const prefLabel = { buyers: 'Buyers', sellers: 'Sellers', both: 'Buyers & sellers' }

export default function ProfilePage() {
  const b = currentBusiness
  const router = useRouter()
  const toast = useToast()
  const { leadPreference, connectedIds } = useTrade()
  const [prefOpen, setPrefOpen] = useState(false)
  const [callOpen, setCallOpen] = useState(false)

  const settings = [
    {
      label: 'Lead Preference',
      icon: Target,
      value: prefLabel[leadPreference],
      onClick: () => setPrefOpen(true),
    },
    { label: 'Notifications', icon: Bell, onClick: () => router.push('/notifications') },
    { label: 'Verification & trust', icon: Shield },
    { label: 'Account settings', icon: Settings },
    { label: 'Help & support', icon: CircleHelp, onClick: () => router.push('/messages/c1') },
  ]

  return (
    <div className="min-h-full pb-8">
      <div className="relative h-28 bg-gradient-to-br from-primary/30 via-primary/10 to-accent/15">
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <LanguageSwitcher className="bg-background/60 backdrop-blur" />
          <ThemeToggle className="bg-background/60 backdrop-blur" />
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-background/60 backdrop-blur active:scale-95"
          >
            <Bell className="h-5 w-5" />
          </Link>
        </div>
      </div>

      <div className="px-4">
        <div className="-mt-10 flex items-end justify-between">
          <BrandAvatar
            name={b.name}
            seed={b.id}
            className="h-20 w-20 rounded-3xl border-4 border-background text-2xl"
          />
          <button
            onClick={() => toast('Edit profile coming soon', 'info')}
            className="mb-1 flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-[13px] font-semibold active:scale-95"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          <h1 className="font-display text-xl font-bold">{b.name}</h1>
          {b.verified ? <VerifiedTick className="h-5 w-5" /> : null}
        </div>
        <p className="text-sm text-muted-foreground">{b.industry}</p>
        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" /> {b.address}, {b.country}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <TypeBadge type={b.type} />
          {b.secondaryType ? <TypeBadge type={b.secondaryType} secondary /> : null}
          <TierBadge tier={b.tier} />
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{b.tagline}</p>

        {/* Connections and founded date only — no followers */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-3 text-center">
          <div className="border-r border-border">
            <p className="font-display text-lg font-bold">
              {formatCount(b.connections + connectedIds.length - initialConnectedIds.length)}
            </p>
            <p className="text-[11px] text-muted-foreground">Connections</p>
          </div>
          <div>
            <p className="font-display text-lg font-bold">{b.founded}</p>
            <p className="text-[11px] text-muted-foreground">Founded</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {shortcuts.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="rounded-2xl border border-border bg-card p-4 active:bg-secondary/40"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <s.icon className="h-4.5 w-4.5" />
              </span>
              <p className="mt-2.5 font-display text-sm font-semibold">{s.label}</p>
              <p className="text-xs text-muted-foreground">{s.hint}</p>
            </Link>
          ))}
        </div>

        {/* Request a call */}
        <button
          onClick={() => setCallOpen(true)}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-accent/30 bg-accent/10 p-4 text-left active:scale-[0.99]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20 text-accent">
            <PhoneCall className="h-4.5 w-4.5" />
          </span>
          <div className="flex-1">
            <p className="font-display text-sm font-semibold">Request a Call</p>
            <p className="text-xs text-muted-foreground">Talk to the WGI research team</p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>

        <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card">
          {settings.map((s, i) => (
            <button
              key={s.label}
              onClick={s.onClick ?? (() => toast(`${s.label} coming soon`, 'info'))}
              className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors active:bg-secondary/40 ${
                i !== settings.length - 1 ? 'border-b border-border' : ''
              }`}
            >
              <s.icon className="h-5 w-5 text-muted-foreground" />
              <span className="flex-1 text-sm font-medium">{s.label}</span>
              {s.value ? <span className="text-xs text-muted-foreground">{s.value}</span> : null}
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </div>

        {/* Match — matched businesses for this profile */}
        <Link
          href="/ai-match"
          className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-2xl bg-primary px-8 py-3.5 font-display text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/30 active:scale-95"
        >
          <Sparkles className="h-4 w-4" /> Match
        </Link>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          See the {prefLabel[leadPreference].toLowerCase()} matched to you
        </p>

        <button
          onClick={() => {
            toast('Signed out', 'info')
            setTimeout(() => router.push('/'), 600)
          }}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 py-3.5 text-sm font-semibold text-destructive active:scale-[0.99]"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>

        <p className="mt-6 text-center text-xs text-muted-foreground">KOLOB · v1.1 · Made for Africa</p>
      </div>

      <LeadPreferenceSheet open={prefOpen} onClose={() => setPrefOpen(false)} />
      <RequestCallSheet open={callOpen} onClose={() => setCallOpen(false)} />
    </div>
  )
}

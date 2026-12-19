import { Briefcase, CalendarDays, Handshake, Info, MapPin, Users } from 'lucide-react'
import { notFound } from 'next/navigation'
import { BrandAvatar } from '@/components/brand-avatar'
import { CollaborationList } from '@/components/collaboration-list'
import { ConnectButton } from '@/components/connect-button'
import { RequestServicesButton } from '@/components/request-services'
import { TrustPanel } from '@/components/trust-score'
import { AppHeader } from '@/components/app-header'
import { SectionTitle, TierBadge, TypeBadge, VerifiedTick, formatCount } from '@/components/ui-bits'
import { CONNECTION_PRIORITY_MINUTES, getBusiness } from '@/lib/mock-data'

export default async function BusinessProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const business = getBusiness(id)
  if (!business) notFound()

  // Connections and founded date only — there are no followers on KOLOB.
  const stats = [
    { icon: Users, label: 'Connections', value: formatCount(business.connections) },
    { icon: CalendarDays, label: 'Founded', value: business.founded },
  ]

  return (
    <div className="pb-8">
      <AppHeader title={business.name} back />

      {/* Cover */}
      <div className="relative h-28 bg-gradient-to-br from-primary/30 via-card to-accent/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,oklch(0.74_0.15_162/0.25),transparent_60%)]" />
      </div>

      <div className="px-4">
        <div className="-mt-10 flex items-end justify-between">
          <BrandAvatar
            name={business.name}
            seed={business.id}
            className="h-20 w-20 rounded-3xl text-2xl ring-4 ring-background"
          />
          <div className="mb-1">
            <ConnectButton id={business.id} name={business.name} />
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          <h1 className="font-display text-xl font-bold tracking-tight">{business.name}</h1>
          {business.verified ? <VerifiedTick className="h-5 w-5" /> : null}
        </div>
        <p className="text-sm text-muted-foreground">{business.handle}</p>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
          <TypeBadge type={business.type} />
          {business.secondaryType ? <TypeBadge type={business.secondaryType} secondary /> : null}
          <TierBadge tier={business.tier} />
          <span className="flex items-center gap-1">
            <Briefcase className="h-3.5 w-3.5" /> {business.industry}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {business.city}, {business.country}
          </span>
        </div>

        <p className="mt-3 text-pretty text-sm leading-relaxed text-foreground">{business.tagline}</p>

        <div className="mt-4">
          <RequestServicesButton business={business} className="w-full" />
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3"
            >
              <s.icon className="h-4 w-4 text-primary" />
              <div>
                <p className="font-display text-sm font-bold leading-tight">{s.value}</p>
                <p className="text-[11px] text-muted-foreground">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-3 flex items-start gap-2 rounded-2xl bg-secondary/60 px-3.5 py-3 text-[12px] leading-snug text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          When you are connected, your needs reach {business.name} first, for the first{' '}
          {CONNECTION_PRIORITY_MINUTES} minutes before other businesses. The AI also treats
          connections as businesses you prefer to work with.
        </p>

        {/* What they trade */}
        {business.buys.length || business.sells.length ? (
          <div className="mt-6">
            <SectionTitle title="What they trade" />
            <div className="grid grid-cols-2 gap-2">
              <TradeList label="Sells" items={business.sells} />
              <TradeList label="Buys" items={business.buys} />
            </div>
          </div>
        ) : null}

        {/* Trust & Performance */}
        {business.trust ? (
          <div className="mt-6">
            <SectionTitle title="Trust & Performance" />
            <TrustPanel trust={business.trust} />
          </div>
        ) : null}

        {/* About */}
        <div className="mt-6">
          <SectionTitle title="About" />
          <p className="text-[13px] leading-relaxed text-muted-foreground">{business.about}</p>
        </div>

        {/* Services */}
        <div className="mt-6">
          <SectionTitle title="Services" />
          <div className="flex flex-wrap gap-2">
            {business.services.map((s) => (
              <span
                key={s}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-[13px] font-medium text-foreground"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Ways to work together */}
        {business.collaboration && business.collaboration.length > 0 ? (
          <div className="mt-6">
            <SectionTitle
              title="Ways to work together"
              action={<Handshake className="h-4 w-4 text-accent" />}
            />
            <CollaborationList items={business.collaboration} />
          </div>
        ) : null}

        {business.openToTrade ? (
          <div className="mt-6 rounded-2xl border border-primary/30 bg-primary/10 p-4">
            <p className="font-display text-sm font-semibold text-primary">Open to trade</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              This business is actively looking for new buyers and sellers.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function TradeList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-[13px] font-medium leading-snug">
        {items.length ? items.join(', ') : '—'}
      </p>
    </div>
  )
}

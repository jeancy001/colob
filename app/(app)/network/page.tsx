'use client'

import { motion } from 'motion/react'
import { Check, Headset, Search, UserPlus } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { BrandAvatar } from '@/components/brand-avatar'
import { ConnectButton } from '@/components/connect-button'
import { useToast } from '@/components/toast'
import { EmptyState, VerifiedTick, formatCount } from '@/components/ui-bits'
import { businesses, conversations, getBusiness } from '@/lib/mock-data'
import { useTrade } from '@/lib/store'

type Tab = 'messages' | 'requests' | 'suggested'

export default function NetworkPage() {
  const [tab, setTab] = useState<Tab>('messages')

  return (
    <div className="min-h-full pb-6">
      <AppHeader
        title="Network"
        subtitle="Your connections and WGI support"
        right={
          <button
            aria-label="Search network"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-card active:scale-95"
          >
            <Search className="h-5 w-5" />
          </button>
        }
      />

      <div className="sticky top-[57px] z-10 flex gap-1 border-b border-border bg-background/85 px-3 backdrop-blur">
        {(
          [
            ['messages', 'Messages'],
            ['requests', 'Requests'],
            ['suggested', 'Suggested'],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`relative flex-1 py-3 text-sm font-semibold transition-colors ${
              tab === key ? 'text-foreground' : 'text-muted-foreground'
            }`}
          >
            {label}
            {tab === key ? (
              <motion.span
                layoutId="net-underline"
                className="absolute inset-x-4 -bottom-px h-0.5 rounded-full bg-primary"
              />
            ) : null}
          </button>
        ))}
      </div>

      {tab === 'messages' ? <Messages /> : null}
      {tab === 'requests' ? <Requests /> : null}
      {tab === 'suggested' ? <Suggested /> : null}
    </div>
  )
}

/** Messages are only between this business and the WGI support team / agents. */
function Messages() {
  return (
    <>
      <p className="px-4 pb-1 pt-3 text-xs text-muted-foreground">
        Chat with WGI customer support or your WGI agent.
      </p>
      <ul className="divide-y divide-border">
        {conversations.map((c) => (
          <li key={c.id}>
            <Link
              href={`/messages/${c.id}`}
              className="flex items-center gap-3 px-4 py-3.5 transition-colors active:bg-secondary/40"
            >
              <div className="relative">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  <Headset className="h-5 w-5" />
                </span>
                {c.online ? (
                  <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card bg-success" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="truncate font-display text-sm font-semibold">{c.agentName}</span>
                  <VerifiedTick className="h-3.5 w-3.5" />
                  <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{c.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <p
                    className={`truncate text-[13px] ${
                      c.unread ? 'font-medium text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {c.lastMessage}
                  </p>
                  {c.unread ? (
                    <span className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                      {c.unread}
                    </span>
                  ) : null}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

const incomingIds = ['b14', 'b12', 'b17']

function Requests() {
  const { connectedIds, acceptConnection } = useTrade()
  const [declined, setDeclined] = useState<string[]>([])
  const toast = useToast()
  const requesters = incomingIds
    .map((id) => getBusiness(id))
    .filter((b) => b && !declined.includes(b.id))
  const pending = requesters.filter((b) => b && !connectedIds.includes(b.id)).length

  return (
    <div className="px-4 py-4">
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {pending} pending request{pending === 1 ? '' : 's'}
      </p>
      <div className="space-y-3">
        {requesters.map((b) => {
          if (!b) return null
          const accepted = connectedIds.includes(b.id)
          return (
            <div key={b.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5">
              <Link href={`/business/${b.id}`}>
                <BrandAvatar name={b.name} seed={b.id} className="h-12 w-12" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="truncate font-display text-sm font-semibold">{b.name}</span>
                  {b.verified ? <VerifiedTick className="h-3.5 w-3.5" /> : null}
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {b.type} · {b.country}
                </p>
              </div>
              {accepted ? (
                <span className="flex items-center gap-1 text-[13px] font-semibold text-primary">
                  <Check className="h-4 w-4" /> Connected
                </span>
              ) : (
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setDeclined((d) => [...d, b.id])}
                    className="rounded-xl border border-border px-3 py-2 text-[13px] font-semibold text-muted-foreground active:scale-95"
                  >
                    Decline
                  </button>
                  <button
                    onClick={() => {
                      acceptConnection(b.id)
                      toast(`You are now connected with ${b.name}`)
                    }}
                    className="rounded-xl bg-primary px-3 py-2 text-[13px] font-semibold text-primary-foreground active:scale-95"
                  >
                    Accept
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
      <p className="mt-4 text-[12px] leading-snug text-muted-foreground">
        Connected businesses receive your needs first, and the AI uses your connections to learn who
        you prefer to trade with.
      </p>
    </div>
  )
}

function Suggested() {
  const { connectedIds } = useTrade()
  const suggestions = businesses.filter((b) => b.openToTrade && !connectedIds.includes(b.id)).slice(0, 6)
  if (suggestions.length === 0) {
    return (
      <EmptyState
        icon={<UserPlus className="h-7 w-7" />}
        title="No suggestions yet"
        description="Complete your profile to get better connection suggestions."
      />
    )
  }
  return (
    <div className="px-4 py-4">
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Businesses open to trade
      </p>
      <div className="space-y-3">
        {suggestions.map((b) => (
          <Link
            key={b.id}
            href={`/business/${b.id}`}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 active:bg-secondary/40"
          >
            <BrandAvatar name={b.name} seed={b.id} className="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="truncate font-display text-sm font-semibold">{b.name}</span>
                {b.verified ? <VerifiedTick className="h-3.5 w-3.5" /> : null}
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {formatCount(b.connections)} connections · {b.country}
              </p>
            </div>
            <ConnectButton id={b.id} name={b.name} />
          </Link>
        ))}
      </div>
    </div>
  )
}

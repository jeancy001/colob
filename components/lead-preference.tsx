'use client'

import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Check } from 'lucide-react'
import { useTrade } from '@/lib/store'
import type { LeadPreference } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Sheet } from './sheet'
import { useToast } from './toast'

const options: { key: LeadPreference; label: string; hint: string; icon: typeof Check }[] = [
  { key: 'buyers', label: 'Buyers', hint: 'Businesses that want to buy what I sell', icon: ArrowUpRight },
  { key: 'sellers', label: 'Sellers', hint: 'Businesses that sell what I need to buy', icon: ArrowDownLeft },
  { key: 'both', label: 'Buyers and sellers', hint: 'Show me both kinds of leads', icon: ArrowLeftRight },
]

/** Lead Preference (formerly Partnership Preference): the kind of leads a business wants. */
export function LeadPreferenceSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { leadPreference, setLeadPreference } = useTrade()
  const toast = useToast()

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Lead Preference"
      subtitle="Choose the kind of leads you want from KOLOB. The Match screen follows this."
    >
      <div className="space-y-2">
        {options.map((o) => (
          <button
            key={o.key}
            onClick={() => {
              setLeadPreference(o.key)
              toast(`You will now get ${o.label.toLowerCase()} as leads`)
              onClose()
            }}
            className={cn(
              'flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors',
              leadPreference === o.key ? 'border-primary bg-primary/10' : 'border-border bg-background',
            )}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <o.icon className="h-4 w-4" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">{o.label}</p>
              <p className="text-xs text-muted-foreground">{o.hint}</p>
            </div>
            {leadPreference === o.key ? <Check className="h-5 w-5 text-primary" /> : null}
          </button>
        ))}
      </div>
    </Sheet>
  )
}

'use client'

import { CalendarCheck2, Check } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Sheet } from './sheet'
import { useToast } from './toast'

const topics = [
  'Entering a new market',
  'Prices and market trends',
  'Import / export regulations',
  'Export documents and certificates',
  'Finding buyers or sellers',
  'Logistics and shipping routes',
  'Payment methods and trade finance',
  'Quality standards',
]

const slots = ['Tomorrow morning', 'Tomorrow afternoon', 'Later this week', 'Next week']

/**
 * Request a call with the WGI research team. The business picks what it wants
 * to discuss before submitting, so the team can prepare for the meeting.
 */
export function RequestCallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast()
  const [selected, setSelected] = useState<string[]>([])
  const [slot, setSlot] = useState(slots[0])
  const [details, setDetails] = useState('')
  const [sent, setSent] = useState(false)

  function reset() {
    setSelected([])
    setSlot(slots[0])
    setDetails('')
    setSent(false)
  }

  return (
    <Sheet
      open={open}
      onClose={() => {
        onClose()
        setTimeout(reset, 300)
      }}
      title={sent ? undefined : 'Request a call'}
      subtitle={sent ? undefined : 'With the WGI research team. Tell us what you want to discuss so we can prepare.'}
    >
      {sent ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
            <CalendarCheck2 className="h-7 w-7" />
          </span>
          <p className="mt-4 font-display text-lg font-bold">Call requested</p>
          <p className="mt-1 max-w-[17rem] text-[13px] text-muted-foreground">
            The WGI research team will prepare on {selected.length} topic
            {selected.length === 1 ? '' : 's'} and confirm a time ({slot.toLowerCase()}).
          </p>
          <button
            onClick={() => {
              onClose()
              setTimeout(reset, 300)
            }}
            className="mt-5 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Done
          </button>
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs font-semibold text-muted-foreground">What do you want to discuss?</p>
          <div className="space-y-1.5">
            {topics.map((t) => {
              const on = selected.includes(t)
              return (
                <button
                  key={t}
                  onClick={() =>
                    setSelected((s) => (on ? s.filter((x) => x !== t) : [...s, t]))
                  }
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors',
                    on ? 'border-primary bg-primary/10' : 'border-border bg-background',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-md border',
                      on ? 'border-primary bg-primary text-primary-foreground' : 'border-border',
                    )}
                  >
                    {on ? <Check className="h-3.5 w-3.5" /> : null}
                  </span>
                  {t}
                </button>
              )
            })}
          </div>

          <p className="mb-2 mt-4 text-xs font-semibold text-muted-foreground">Specific question</p>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={3}
            placeholder="e.g. What documents do I need to export tea to Ethiopia?"
            className="w-full resize-none rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
          />

          <p className="mb-2 mt-4 text-xs font-semibold text-muted-foreground">Preferred time</p>
          <div className="flex flex-wrap gap-1.5">
            {slots.map((s) => (
              <button
                key={s}
                onClick={() => setSlot(s)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium',
                  slot === s ? 'border-primary bg-primary text-primary-foreground' : 'border-border',
                )}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            disabled={selected.length === 0}
            onClick={() => {
              setSent(true)
              toast('Call request sent to the WGI research team')
            }}
            className="mt-5 w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground active:scale-[0.98] disabled:opacity-40"
          >
            Submit request
          </button>
        </>
      )}
    </Sheet>
  )
}

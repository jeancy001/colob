'use client'

import { Check, Clock, Plus } from 'lucide-react'
import { useTrade } from '@/lib/store'
import { useToast } from './toast'
import { cn } from '@/lib/utils'

/**
 * Connection request. Connected businesses receive this business's needs first
 * and act as a preference signal for AI matching. There is no follow feature.
 */
export function ConnectButton({
  id,
  name,
  className,
  full,
}: {
  id: string
  name: string
  className?: string
  full?: boolean
}) {
  const { connectedIds, pendingIds, requestConnection, withdrawConnection } = useTrade()
  const toast = useToast()
  const state = connectedIds.includes(id)
    ? 'connected'
    : pendingIds.includes(id)
      ? 'pending'
      : 'idle'

  function toggle(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (state === 'idle') {
      requestConnection(id)
      toast(`Connection request sent to ${name}`)
    } else if (state === 'pending') {
      withdrawConnection(id)
      toast('Connection request withdrawn', 'info')
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={state === 'connected'}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-xl text-[13px] font-semibold transition-colors active:scale-95 disabled:active:scale-100',
        full ? 'w-full py-3' : 'px-3.5 py-2',
        state === 'idle'
          ? 'bg-primary text-primary-foreground'
          : state === 'pending'
            ? 'bg-secondary text-secondary-foreground'
            : 'border border-primary/30 bg-primary/10 text-primary',
        className,
      )}
    >
      {state === 'connected' ? (
        <>
          <Check className="h-4 w-4" /> Connected
        </>
      ) : state === 'pending' ? (
        <>
          <Clock className="h-4 w-4" /> Pending
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" /> Connect
        </>
      )}
    </button>
  )
}

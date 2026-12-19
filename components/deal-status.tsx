import type { DealStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const styles: Record<DealStatus, string> = {
  'Awaiting logistics': 'bg-accent/15 text-accent',
  'In transit': 'bg-primary/15 text-primary',
  Delivered: 'bg-primary/15 text-primary',
  Completed: 'bg-success/15 text-success',
  Cancelled: 'bg-secondary text-muted-foreground',
  Failed: 'bg-destructive/10 text-destructive',
}

export function DealStatusBadge({ status, className }: { status: DealStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
        styles[status],
        className,
      )}
    >
      {status}
    </span>
  )
}

export const usd = (n: number) =>
  `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`

export const shortDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('inline-flex gap-0.5', className)} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(
            'h-3 w-3',
            n <= Math.round(value) ? 'fill-accent text-accent' : 'text-muted-foreground/40',
          )}
        />
      ))}
    </span>
  )
}

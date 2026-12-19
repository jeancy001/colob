'use client'

import { Bookmark } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import type { Post } from '@/lib/types'
import { getBusiness } from '@/lib/mock-data'
import { BrandAvatar } from './brand-avatar'
import { useToast } from './toast'
import { VerifiedTick } from './ui-bits'
import { cn } from '@/lib/utils'

/** Feed item. Like, comment and share are removed; only save remains. */
export function PostCard({ post }: { post: Post }) {
  const business = getBusiness(post.businessId)
  const [saved, setSaved] = useState(false)
  const toast = useToast()
  if (!business) return null

  return (
    <article className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <Link href={`/business/${business.id}`}>
          <BrandAvatar name={business.name} seed={business.id} className="h-11 w-11" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <Link href={`/business/${business.id}`} className="truncate font-display text-sm font-semibold">
              {business.name}
            </Link>
            {business.verified ? <VerifiedTick /> : null}
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {business.industry} · {post.createdAt}
          </p>
        </div>
        {post.tag ? (
          <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-semibold text-accent">
            {post.tag}
          </span>
        ) : null}
      </div>

      <p className="mt-3 text-[14px] leading-relaxed text-card-foreground">{post.content}</p>

      <div className="mt-3 flex items-center justify-end border-t border-border pt-3 text-muted-foreground">
        <button
          onClick={() => {
            setSaved((s) => !s)
            toast(saved ? 'Removed from saved' : 'Saved to your bookmarks', saved ? 'info' : 'success')
          }}
          aria-label={saved ? 'Remove from saved' : 'Save'}
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors',
            saved ? 'text-accent' : 'hover:text-foreground',
          )}
        >
          <Bookmark className={cn('h-[18px] w-[18px]', saved && 'fill-accent')} />
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </article>
  )
}

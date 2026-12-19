'use client'

import { ClipboardList, Sparkles, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { BrandAvatar } from '@/components/brand-avatar'
import { LanguageSwitcher } from '@/components/language-switcher'
import { PostCard } from '@/components/post-card'
import { ThemeToggle } from '@/components/theme-toggle'
import { SectionTitle } from '@/components/ui-bits'
import { useLanguage } from '@/lib/i18n'
import { matchesForPreference } from '@/lib/matching'
import { currentBusiness, marketInsights, posts } from '@/lib/mock-data'
import { useTrade } from '@/lib/store'

export default function HomePage() {
  const { t } = useLanguage()
  const { leadPreference, connectedIds } = useTrade()
  const { buyers, sellers } = matchesForPreference(leadPreference, connectedIds)
  const matchCount = buyers.length + sellers.length

  return (
    <div className="pb-8">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-2.5 border-b border-border bg-background/85 px-4 py-3 backdrop-blur">
        <Link href="/profile">
          <BrandAvatar name={currentBusiness.name} seed="me" className="h-10 w-10" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{t('home.welcome')}</p>
          <p className="truncate font-display text-[15px] font-semibold">{currentBusiness.name}</p>
        </div>
        <LanguageSwitcher />
        <ThemeToggle />
      </header>

      <div className="px-4 pt-4">
        {/* AI Match highlight */}
        <Link
          href="/ai-match"
          className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-primary/30 bg-primary/10 p-4"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-semibold">
              {matchCount} {t('home.newMatches')}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              Matched {leadPreference === 'both' ? 'buyers and sellers' : leadPreference} for what
              you trade
            </p>
          </div>
          <span className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
            {t('home.view')}
          </span>
        </Link>

        {/* Need form shortcut */}
        <Link
          href="/need"
          className="mt-3 flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 active:bg-secondary/40"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <ClipboardList className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">What do you need to buy or sell?</p>
            <p className="truncate text-xs text-muted-foreground">
              Fill in a need form. The AI finds who can trade with you.
            </p>
          </div>
        </Link>

        {/* Market insight */}
        <div className="mt-6">
          <SectionTitle
            title="Market insight"
            action={
              <Link href="/insights" className="text-xs font-medium text-primary">
                See all
              </Link>
            }
          />
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
            {marketInsights.slice(0, 4).map((mi) => (
              <Link
                href="/insights"
                key={mi.id}
                className="w-64 shrink-0 rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {mi.region}
                  </span>
                </div>
                <p className="mt-2.5 text-pretty font-display text-sm font-semibold leading-snug">
                  {mi.title}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {mi.detail}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Feed */}
        <div className="mt-6">
          <SectionTitle title="Your feed" />
          <div className="flex flex-col gap-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

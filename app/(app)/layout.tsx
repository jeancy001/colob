import type { ReactNode } from 'react'
import { BottomNav } from '@/components/bottom-nav'
import { RouteTransition } from '@/components/route-transition'
import { ToastProvider } from '@/components/toast'
import { TradeProvider } from '@/lib/store'

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <TradeProvider>
      <ToastProvider>
        <div className="flex min-h-0 flex-1 flex-col">
          <main className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
            <RouteTransition>{children}</RouteTransition>
          </main>
          <BottomNav />
        </div>
      </ToastProvider>
    </TradeProvider>
  )
}

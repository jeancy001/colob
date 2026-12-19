'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { deals as seedDeals, initialConnectedIds } from './mock-data'
import type { Deal, LeadPreference, Need } from './types'

const today = () => new Date().toISOString().slice(0, 10)

interface TradeStore {
  leadPreference: LeadPreference
  setLeadPreference: (p: LeadPreference) => void

  connectedIds: string[]
  pendingIds: string[]
  requestConnection: (id: string) => void
  withdrawConnection: (id: string) => void
  acceptConnection: (id: string) => void

  deals: Deal[]
  /** Buyer confirms goods were received and rates quality 1-5. */
  confirmReceipt: (dealId: string, rating: number) => void
  /** Client picks one of the AI-recommended logistics companies. */
  chooseLogistics: (dealId: string, provider: string) => void

  needs: Need[]
  addNeed: (need: Need) => void
}

const StoreContext = createContext<TradeStore | null>(null)

export function useTrade() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useTrade must be used inside <TradeProvider>')
  return ctx
}

export function TradeProvider({ children }: { children: ReactNode }) {
  const [leadPreference, setLeadPreference] = useState<LeadPreference>('buyers')
  const [connectedIds, setConnectedIds] = useState<string[]>(initialConnectedIds)
  const [pendingIds, setPendingIds] = useState<string[]>([])
  const [deals, setDeals] = useState<Deal[]>(seedDeals)
  const [needs, setNeeds] = useState<Need[]>([])

  const requestConnection = useCallback(
    (id: string) => setPendingIds((p) => (p.includes(id) ? p : [...p, id])),
    [],
  )
  const withdrawConnection = useCallback(
    (id: string) => setPendingIds((p) => p.filter((x) => x !== id)),
    [],
  )
  const acceptConnection = useCallback(
    (id: string) => setConnectedIds((c) => (c.includes(id) ? c : [...c, id])),
    [],
  )

  const confirmReceipt = useCallback((dealId: string, rating: number) => {
    setDeals((list) =>
      list.map((d) =>
        d.id === dealId
          ? {
              ...d,
              status: 'Completed',
              rating,
              events: [
                ...d.events,
                { date: today(), label: 'Goods received — confirmed by you' },
                { date: today(), label: `You rated quality ${rating}/5` },
              ],
              transactions: d.transactions.map((t) =>
                t.status === 'Pending' ? { ...t, status: 'Paid' } : t,
              ),
            }
          : d,
      ),
    )
  }, [])

  const chooseLogistics = useCallback((dealId: string, provider: string) => {
    setDeals((list) =>
      list.map((d) =>
        d.id === dealId
          ? {
              ...d,
              logistics: provider,
              status: 'In transit',
              events: [...d.events, { date: today(), label: 'Logistics chosen', detail: provider }],
            }
          : d,
      ),
    )
  }, [])

  const addNeed = useCallback((need: Need) => setNeeds((n) => [need, ...n]), [])

  const value = useMemo<TradeStore>(
    () => ({
      leadPreference,
      setLeadPreference,
      connectedIds,
      pendingIds,
      requestConnection,
      withdrawConnection,
      acceptConnection,
      deals,
      confirmReceipt,
      chooseLogistics,
      needs,
      addNeed,
    }),
    [
      leadPreference,
      connectedIds,
      pendingIds,
      requestConnection,
      withdrawConnection,
      acceptConnection,
      deals,
      confirmReceipt,
      chooseLogistics,
      needs,
      addNeed,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

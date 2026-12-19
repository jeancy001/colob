import { businesses, currentBusiness } from './mock-data'
import type { Business, LeadPreference, NeedDirection } from './types'

export interface MatchResult {
  business: Business
  score: number
  role: 'buyer' | 'seller'
  goods: string[]
  connected: boolean
  reasons: string[]
}

const norm = (s: string) => s.trim().toLowerCase()

function overlap(a: string[], b: string[]) {
  const bs = b.map(norm)
  return a.filter((x) => bs.some((y) => y.includes(norm(x)) || norm(x).includes(y)))
}

/**
 * Prototype AI matching. Matches on what businesses buy and sell (the need),
 * not on their type alone. Connections are used as a preference signal.
 */
export function findMatches({
  role,
  products,
  countries = [],
  connectedIds,
}: {
  /** Who we are looking for. */
  role: 'buyer' | 'seller'
  products: string[]
  countries?: string[]
  connectedIds: string[]
}): MatchResult[] {
  return businesses
    .map((b) => {
      const goods = overlap(products, role === 'buyer' ? b.buys : b.sells)
      if (goods.length === 0) return null
      const connected = connectedIds.includes(b.id)
      const inTarget = countries.length > 0 && countries.includes(b.country)
      const reasons = [
        `${role === 'buyer' ? 'Buys' : 'Sells'} ${goods.join(', ').toLowerCase()}`,
        inTarget
          ? `Based in ${b.country}, one of your target countries`
          : b.country === currentBusiness.country
            ? `Also in ${b.country}: short, low-cost delivery`
            : `Active in ${b.country}`,
      ]
      if (connected) reasons.push('You are connected, so your needs reach them first')
      if (b.trust) reasons.push(`Trust score ${b.trust.score} from ${b.trust.trackRecord}`)
      const score = Math.min(99, (b.matchScore ?? 60) + (connected ? 3 : 0) + (inTarget ? 2 : 0))
      return { business: b, score, role, goods, connected, reasons }
    })
    .filter((m): m is MatchResult => m !== null)
    .sort((a, b) => b.score - a.score)
}

export function matchesForPreference(pref: LeadPreference, connectedIds: string[]) {
  return {
    buyers:
      pref === 'sellers'
        ? []
        : findMatches({ role: 'buyer', products: currentBusiness.sells, connectedIds }),
    sellers:
      pref === 'buyers'
        ? []
        : findMatches({ role: 'seller', products: currentBusiness.buys, connectedIds }),
  }
}

export function matchesForNeed(
  direction: NeedDirection,
  product: string,
  countries: string[],
  connectedIds: string[],
) {
  return findMatches({
    role: direction === 'sell' ? 'buyer' : 'seller',
    products: [product],
    countries,
    connectedIds,
  })
}

export type BusinessTier = 'Small Business' | 'Growing Startup' | 'Large Enterprise' | 'Institution'

/**
 * Trade type chosen at sign-up. Vendor and trader are treated as the same
 * type. Farmers and producers are not a separate type: they usually reach the
 * platform through a trader. Buyers and importers are the same businesses
 * acting in the buying role.
 */
export type TradeType = 'Vendor / Trader' | 'Distributor'

export const tradeTypes: TradeType[] = ['Vendor / Trader', 'Distributor']

export interface TrustProfile {
  /** Overall performance & trust score, 0-100. */
  score: number
  onTimeDelivery: number
  orderAccuracy: number
  disputeRate: number
  responseTime: string
  completedOrders: number
  reviews: number
  /** How long they have been building their track record on KOLOB. */
  trackRecord: string
}

export type CollaborationType =
  | 'Joint Project'
  | 'Supply Chain'
  | 'Distribution'
  | 'Technology Integration'
  | 'Market Expansion'
  | 'Shared Services'

export interface CollaborationArea {
  type: CollaborationType
  detail: string
}

export interface Business {
  id: string
  name: string
  handle: string
  logo: string
  cover: string
  tier: BusinessTier
  industry: string
  country: string
  city: string
  /** Location address entered when the business joined the platform. */
  address: string
  /** Coordinates used to place the business on the KOLOB map. */
  lat: number
  lng: number
  verified: boolean
  tagline: string
  about: string
  employees: string
  founded: string
  connections: number
  services: string[]
  matchScore?: number
  openToTrade: boolean
  /** Main trade type, shown beside the business's dot on the map. */
  type: TradeType
  /** Optional second type: many businesses both trade and distribute. */
  secondaryType?: TradeType
  /** Goods this business sells — makes it a seller for AI matching. */
  sells: string[]
  /** Goods this business buys — makes it a buyer for AI matching. */
  buys: string[]
  /** Trust scoring — populated once a business has a verified trade record. */
  trust?: TrustProfile
  /** Potential ways KOLOB businesses can work with this one. */
  collaboration?: CollaborationArea[]
}

/** Feed item. Businesses cannot post; the feed carries trade updates only. */
export interface Post {
  id: string
  businessId: string
  createdAt: string
  content: string
  image?: string
  tag?: string
}

export interface Notification {
  id: string
  type: 'connection' | 'message' | 'match' | 'deal' | 'rating' | 'system'
  businessId?: string
  href?: string
  title: string
  body: string
  time: string
  unread: boolean
}

/** Messages are only between a business and the WGI support team / agents. */
export interface Conversation {
  id: string
  agentName: string
  agentRole: string
  lastMessage: string
  time: string
  unread: number
  online: boolean
}

export interface Message {
  id: string
  fromMe: boolean
  text: string
  time: string
}

export interface MetricPoint {
  label: string
  value: number
}

/* ---------- Deals ---------- */

export type DealRole = 'seller' | 'buyer'

export type DealStatus =
  | 'Awaiting logistics'
  | 'In transit'
  | 'Delivered'
  | 'Completed'
  | 'Cancelled'
  | 'Failed'

export interface DealEvent {
  date: string
  label: string
  detail?: string
}

export interface Transaction {
  id: string
  date: string
  label: string
  amount: number
  status: 'Paid' | 'Pending' | 'Refunded'
}

export interface Deal {
  id: string
  counterpartyId: string
  /** The current business's role in this deal. */
  role: DealRole
  goods: string
  /** Type of goods traded, e.g. Fresh produce. */
  goodsType: string
  quantity: number
  unit: string
  origin: string
  destination: string
  /** Deal value in USD. */
  value: number
  paymentMethod: string
  /** Logistics company used — chosen by the client after AI recommendation. */
  logistics?: string
  status: DealStatus
  /** ISO date the deal was confirmed. */
  date: string
  /** Buyer's quality rating, 1-5, given after confirming receipt. */
  rating?: number
  cancelReason?: string
  events: DealEvent[]
  transactions: Transaction[]
}

export interface LogisticsProvider {
  id: string
  name: string
  specialty: string
  /** Goods types this provider is best suited to. */
  goodsTypes: string[]
  /** Comfortable shipment size range in tonnes. */
  minTonnes: number
  maxTonnes: number
  coverage: string
  eta: string
  /** Estimated USD per tonne. */
  pricePerTonne: number
  rating: number
}

/* ---------- Need form ---------- */

export type NeedDirection = 'sell' | 'buy'

export interface Need {
  id: string
  direction: NeedDirection
  product: string
  quantity: number
  unit: string
  countries: string[]
  timeline: string
  notes: string
  /** Epoch ms the need was submitted — starts the connections priority window. */
  submittedAt: number
}

export type LeadPreference = 'buyers' | 'sellers' | 'both'

export interface MarketInsight {
  id: string
  category: 'Prices' | 'Demand' | 'Regulation' | 'Logistics'
  title: string
  region: string
  detail: string
  /** Why this insight is shown to this business. */
  relevance: string
  trend: 'up' | 'down' | 'neutral'
  change?: string
  series?: number[]
}

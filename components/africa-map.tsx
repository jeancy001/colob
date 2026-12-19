'use client'

/**
 * KOLOB's own map — no Google or third-party tiles. A simplified Africa
 * outline drawn from coastline coordinates with an equirectangular projection.
 * Businesses are plotted from the lat/lng captured from their address at
 * sign-up.
 */

import { motion } from 'motion/react'
import type { Business } from '@/lib/types'
import { cn } from '@/lib/utils'

type LngLat = [number, number]

const project = ([lng, lat]: LngLat) => [(lng + 20) * 10, (39 - lat) * 10] as const

const toPath = (pts: LngLat[]) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${project(p).map((n) => n.toFixed(1)).join(' ')}`).join(' ') + 'Z'

// Simplified coastline, clockwise from Tangier.
const AFRICA: LngLat[] = [
  [-5.9, 35.8], [-2, 35.1], [1, 36.5], [3, 36.8], [8, 36.9], [10.2, 37.2], [11, 36.8],
  [10.5, 35.5], [10.1, 34.2], [11.5, 33.1], [15.2, 32.3], [19.9, 30.5], [20.1, 32.1],
  [23, 32.6], [25.1, 31.6], [29.9, 31.2], [32.3, 31.3], [32.5, 30], [33, 28], [35, 24],
  [37.2, 21], [38.5, 18], [39.5, 15.5], [41.7, 13.2], [43.3, 11.6], [44.5, 10.4],
  [51.2, 11.8], [51, 10.4], [49.5, 6.5], [48, 4.5], [46, 2], [42, -1], [40.9, -2.2],
  [39.7, -3.9], [39.2, -6.8], [40.4, -10.5], [40.7, -14.5], [39, -17], [35.5, -22],
  [35.5, -24], [32.9, -26], [32.4, -28.6], [31, -29.9], [27.9, -33], [25.6, -34],
  [22, -34.2], [20, -34.8], [18.4, -34.3], [18.3, -32.5], [17, -29.6], [16.5, -28.6],
  [15.2, -27], [14.5, -23], [13.5, -20.5], [11.8, -17.3], [12.2, -14], [13.6, -12],
  [13.2, -9], [12.3, -6.1], [11.8, -4.5], [9.3, -1], [9.5, 1], [9.7, 4], [8.6, 4.5],
  [6, 4.3], [4.5, 6.3], [3.4, 6.4], [1.2, 6.1], [-2, 4.8], [-4, 5.2], [-7.5, 4.4],
  [-9.5, 5.4], [-11.5, 6.9], [-13.2, 8.5], [-15, 10.9], [-16.8, 12.3], [-17.5, 14.7],
  [-16.5, 16.5], [-16.1, 18.5], [-17, 21], [-16, 23.7], [-14.5, 26], [-13, 27.8],
  [-9.8, 30], [-9.6, 32.5], [-6.8, 34],
]

const MADAGASCAR: LngLat[] = [
  [49.3, -12], [50.4, -15.5], [49.5, -17], [48, -22], [47, -25], [45.2, -25.5],
  [43.7, -23.5], [43.3, -21.5], [44.4, -19], [44, -17], [46.3, -15.8], [48, -13.5],
]

const LAKE_VICTORIA: LngLat[] = [
  [32, 0.3], [33, 0.4], [33.9, 0.1], [34.1, -0.3], [34.8, -0.4], [34, -1], [33.5, -2.3],
  [32.9, -2.6], [31.9, -2], [31.7, -1],
]

/** Country outlines and view bounds [west, south, east, north]. */
const COUNTRIES: Record<string, { bounds: [number, number, number, number]; outline?: LngLat[] }> = {
  Kenya: {
    bounds: [33.2, -5.2, 42.6, 5.4],
    outline: [
      [34, 4.6], [35.3, 5], [35.9, 4.6], [36.9, 4.4], [38.1, 3.6], [39.6, 3.4], [40.8, 4],
      [41.9, 3.9], [41, 2.8], [41, -0.9], [41.6, -1.7], [40.9, -2.2], [40.2, -2.8],
      [39.7, -3.9], [39.2, -4.7], [37.6, -3], [34, -1], [33.9, 0.1], [34.6, 1.2], [35, 1.9],
      [34.6, 3.1], [34, 4.2],
    ],
  },
}

const AFRICA_BOUNDS: [number, number, number, number] = [-19, -36, 53, 38]

export function countryBounds(country: string, items: Business[]) {
  const known = COUNTRIES[country]?.bounds
  if (known) return known
  const pts = items.filter((b) => b.country === country)
  if (pts.length === 0) return AFRICA_BOUNDS
  const lngs = pts.map((b) => b.lng)
  const lats = pts.map((b) => b.lat)
  const pad = 3
  return [
    Math.min(...lngs) - pad,
    Math.min(...lats) - pad,
    Math.max(...lngs) + pad,
    Math.max(...lats) + pad,
  ] as [number, number, number, number]
}

export interface MapPoint {
  business: Business
  isMe?: boolean
}

export function AfricaMap({
  scope,
  country,
  points,
  selectedId,
  onSelect,
}: {
  scope: 'country' | 'africa'
  country: string
  points: MapPoint[]
  selectedId?: string
  onSelect: (id: string | undefined) => void
}) {
  const [w, s, e, n] =
    scope === 'africa' ? AFRICA_BOUNDS : countryBounds(country, points.map((p) => p.business))
  const [x0, y0] = project([w, n])
  const [x1, y1] = project([e, s])
  const vw = x1 - x0
  const vh = y1 - y0
  const outline = COUNTRIES[country]?.outline

  // Place type labels, hiding ones that would collide with a label already placed.
  const placed: { x: number; y: number }[] = []
  const laidOut = points
    .slice()
    .sort((a, b) => Number(b.isMe) - Number(a.isMe) || Number(b.business.id === selectedId) - Number(a.business.id === selectedId))
    .map((p) => {
      const [px, py] = project([p.business.lng, p.business.lat])
      const x = ((px - x0) / vw) * 100
      const y = ((py - y0) / vh) * 100
      const clash = placed.some((q) => Math.abs(q.y - y) < 4 && Math.abs(q.x - x) < 24)
      if (!clash) placed.push({ x, y })
      return { ...p, x, y, showLabel: !clash }
    })

  return (
    <div
      className="relative w-full overflow-hidden rounded-3xl border border-border bg-[oklch(0.93_0.03_235)] dark:bg-[oklch(0.24_0.04_250)]"
      style={{ aspectRatio: `${vw} / ${vh}` }}
      onClick={() => onSelect(undefined)}
    >
      <svg
        viewBox={`${x0} ${y0} ${vw} ${vh}`}
        className="absolute inset-0 h-full w-full"
        aria-label={scope === 'africa' ? 'Map of Africa' : `Map of ${country}`}
        role="img"
      >
        <path
          d={toPath(AFRICA)}
          className="fill-[oklch(0.97_0.01_120)] stroke-[oklch(0.75_0.03_160)] dark:fill-[oklch(0.33_0.03_250)] dark:stroke-[oklch(0.45_0.03_250)]"
          strokeWidth={scope === 'africa' ? 1.5 : 0.6}
          strokeLinejoin="round"
        />
        <path
          d={toPath(MADAGASCAR)}
          className="fill-[oklch(0.97_0.01_120)] stroke-[oklch(0.75_0.03_160)] dark:fill-[oklch(0.33_0.03_250)] dark:stroke-[oklch(0.45_0.03_250)]"
          strokeWidth={scope === 'africa' ? 1.5 : 0.6}
        />
        {outline ? (
          <path
            d={toPath(outline)}
            className="fill-primary/10 stroke-primary/60"
            strokeWidth={scope === 'africa' ? 1.5 : 0.8}
            strokeDasharray={scope === 'africa' ? undefined : '3 2'}
            strokeLinejoin="round"
          />
        ) : null}
        <path
          d={toPath(LAKE_VICTORIA)}
          className="fill-[oklch(0.93_0.03_235)] dark:fill-[oklch(0.24_0.04_250)]"
        />
      </svg>

      {laidOut.map((p) => {
        const b = p.business
        const selected = b.id === selectedId
        const isDistributor = b.type === 'Distributor'
        return (
          <button
            key={b.id}
            onClick={(ev) => {
              ev.stopPropagation()
              onSelect(p.isMe ? undefined : b.id)
            }}
            aria-label={`${b.name}, ${b.type}, ${b.city}`}
            className={cn(
              'absolute flex -translate-x-[5px] -translate-y-1/2 items-center gap-1',
              selected || p.isMe ? 'z-20' : 'z-10',
            )}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: selected ? 1.5 : 1 }}
              className={cn(
                'block h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-background',
                p.isMe
                  ? 'bg-foreground'
                  : isDistributor
                    ? 'bg-[oklch(0.6_0.15_240)]'
                    : 'bg-accent',
              )}
            />
            {p.showLabel || selected || p.isMe ? (
              <span
                className={cn(
                  'whitespace-nowrap rounded-md px-1 py-px text-[9px] font-semibold leading-tight shadow-sm',
                  selected
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card/90 text-foreground',
                )}
              >
                {p.isMe ? 'You' : isDistributor ? 'Distributor' : 'Vendor / Trader'}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

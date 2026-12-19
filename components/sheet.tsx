'use client'

import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { FramePortal } from './frame-portal'

/** Bottom sheet rendered over the phone frame. */
export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  dismissable = true,
}: {
  open: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  children: ReactNode
  dismissable?: boolean
}) {
  return (
    <FramePortal>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm"
            onClick={() => dismissable && onClose()}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="no-scrollbar max-h-[88%] w-full overflow-y-auto rounded-t-3xl border-t border-border bg-card p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
              {title ? (
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold">{title}</h2>
                    {subtitle ? (
                      <p className="text-[13px] leading-snug text-muted-foreground">{subtitle}</p>
                    ) : null}
                  </div>
                  {dismissable ? (
                    <button
                      onClick={onClose}
                      aria-label="Close"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground active:scale-90"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  ) : null}
                </div>
              ) : null}
              {children}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </FramePortal>
  )
}

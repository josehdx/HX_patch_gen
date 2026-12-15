'use client'

import { useEffect, useRef, useState } from 'react'

// [hx-tier2-stage2-update-banner]
export default function UpdateBanner() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null)
  const userTriggeredReloadRef = useRef(false)

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    let active = true
    let activeReg: ServiceWorkerRegistration | null = null

    const onUpdateFound = () => {
      const newSW = activeReg?.installing
      if (!newSW) return
      newSW.addEventListener('statechange', () => {
        if (active && newSW.state === 'installed' && navigator.serviceWorker.controller) {
          setWaiting(newSW)
        }
      })
    }

    const handleRegistration = (reg: ServiceWorkerRegistration) => {
      if (!active) return
      activeReg = reg
      if (reg.waiting) {
        setWaiting(reg.waiting)
        return
      }
      reg.addEventListener('updatefound', onUpdateFound)
    }

    navigator.serviceWorker.ready.then(handleRegistration).catch(() => {})

    // Only reload when the user explicitly clicked Refresh (never interrupt an in-flight generation)
    const onControllerChange = () => {
      if (userTriggeredReloadRef.current) {
        window.location.reload()
      }
    }
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)

    return () => {
      active = false
      activeReg?.removeEventListener('updatefound', onUpdateFound)
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
    }
  }, [])

  if (!waiting) return null

  const update = () => {
    userTriggeredReloadRef.current = true
    waiting.postMessage({ type: 'SKIP_WAITING' })
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-full border border-white/10 bg-surface-2 px-4 py-2.5 text-sm shadow-xl backdrop-blur">
      <span className="text-fg-2">Update available</span>
      <button
        onClick={update}
        className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-fg-1 hover:bg-white/20 transition-colors"
      >
        Refresh
      </button>
    </div>
  )
}

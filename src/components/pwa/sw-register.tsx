'use client'

import { useEffect } from 'react'

// Registers the service worker once the app has loaded. Renders nothing.
export function ServiceWorkerRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // Registration failures shouldn't break the app.
      })
    }
  }, [])
  return null
}

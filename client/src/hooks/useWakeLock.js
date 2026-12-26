import { useEffect, useRef } from 'react'

export function useWakeLock(active) {
  const sentinelRef = useRef(null)

  useEffect(() => {
    let cancelled = false

    const release = () => {
      if (sentinelRef.current) {
        sentinelRef.current.release()
        sentinelRef.current = null
      }
    }

    const acquire = async () => {
      if (
        cancelled
        || !active
        || document.visibilityState !== 'visible'
        || !navigator.wakeLock
      ) return

      try {
        sentinelRef.current = await navigator.wakeLock.request('screen')
      } catch (error) {
        console.warn('Screen wake lock could not be acquired.', error)
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') acquire()
      else release()
    }

    if (active) acquire()
    else release()

    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', handleVisibility)
      release()
    }
  }, [active])
}

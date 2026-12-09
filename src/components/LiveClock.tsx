import { useEffect, useState } from 'react'

// Shows the local date and time, e.g. "Monday, Dec 7 - 10:45 AM".
function formatClock(now: Date): string {
  const day = now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return `${day} - ${time}`
}

export function LiveClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])

  return <p className="text-sm text-gray-700">{formatClock(now)}</p>
}

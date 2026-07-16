'use client'

import { useState, useEffect } from 'react'
import { getSecondsUntilMidnight, formatCountdown } from '@/lib/questions'

export function useCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(getSecondsUntilMidnight())

  useEffect(() => {
    const interval = setInterval(() => {
      const s = getSecondsUntilMidnight()
      setSecondsLeft(s)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return {
    secondsLeft,
    formatted: formatCountdown(secondsLeft),
    isEnding: secondsLeft < 3600, // last hour
    isUrgent: secondsLeft < 600,  // last 10 mins
  }
}

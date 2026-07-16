'use client'

import { useEffect, useState } from 'react'

interface ConsensusGaugeProps {
  crowdYesPct: number
  userPrediction: number
  size?: number
}

const angleFor = (pct: number) => -90 + (pct / 100) * 180

export function ConsensusGauge({ crowdYesPct, userPrediction, size = 200 }: ConsensusGaugeProps) {
  const [displayed, setDisplayed] = useState({ crowd: 50, user: 50 })

  useEffect(() => {
    const t = setTimeout(() => setDisplayed({ crowd: crowdYesPct, user: userPrediction }), 120)
    return () => clearTimeout(t)
  }, [crowdYesPct, userPrediction])

  const holeSize = size * 0.83
  const holeOffset = (size - holeSize) / 2
  const needleHeight = size * 0.364
  const splitDeg = (displayed.crowd / 100) * 180

  return (
    <div style={{ width: size, height: size / 2, position: 'relative', margin: '0 auto' }}>
      {/* Ring — flat semicircle, red below the consensus split, green above */}
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          position: 'absolute',
          top: 0,
          background: `conic-gradient(from 270deg, var(--ht-red) 0deg, var(--ht-red) ${splitDeg}deg, var(--ht-green) ${splitDeg}deg, var(--ht-green) 180deg, transparent 180deg, transparent 360deg)`,
          clipPath: 'inset(0 0 50% 0)',
          transition: 'background 0.8s ease-out',
        }}
      />
      {/* Punch a hole to turn the pie into a ring */}
      <div
        style={{
          width: holeSize,
          height: holeSize,
          borderRadius: '50%',
          background: 'var(--ht-surface)',
          border: '1px solid var(--ht-border)',
          position: 'absolute',
          top: holeOffset,
          left: holeOffset,
        }}
      />
      {/* User prediction needle — dimmer, behind */}
      <div
        style={{
          position: 'absolute',
          left: size / 2,
          bottom: 0,
          width: 2,
          height: needleHeight,
          background: 'var(--ht-text2)',
          opacity: 0.5,
          transformOrigin: 'bottom center',
          transform: `translateX(-50%) rotate(${angleFor(displayed.user)}deg)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      {/* Crowd consensus needle — solid, on top */}
      <div
        style={{
          position: 'absolute',
          left: size / 2,
          bottom: 0,
          width: 2,
          height: needleHeight,
          background: 'var(--ht-text1)',
          transformOrigin: 'bottom center',
          transform: `translateX(-50%) rotate(${angleFor(displayed.crowd)}deg)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      {/* Pivot dot */}
      <div
        style={{
          position: 'absolute',
          left: size / 2,
          bottom: -4,
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: 'var(--ht-surface)',
          border: '2px solid var(--ht-border-strong)',
          transform: 'translateX(-50%)',
        }}
      />
    </div>
  )
}

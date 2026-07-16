'use client'

import { useEffect, useState } from 'react'
import { useAccount, useConnect, useDisconnect, useBalance } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { celo } from 'wagmi/chains'
import { isMiniPay, hasInjectedWallet } from '@/lib/wagmi'
import { CONTRACTS } from '@/contracts/abi'

export function useMiniPay() {
  const { address, isConnected, chain } = useAccount()
  const { connect, isPending: isConnecting, error: connectError } = useConnect()
  const { disconnect } = useDisconnect()
  const [miniPayDetected, setMiniPayDetected] = useState(false)
  const [walletAvailable, setWalletAvailable] = useState(false)
  const [connectAttempted, setConnectAttempted] = useState(false)

  // cUSD balance — only fetch on Celo mainnet
  const { data: cusdBalance } = useBalance({
    address,
    token: CONTRACTS.CUSD_MAINNET,
    chainId: celo.id,
    query: { enabled: !!address && isConnected && chain?.id === celo.id },
  })

  // Detect wallet on mount (client-side only)
  useEffect(() => {
    const mp = isMiniPay()
    const wallet = hasInjectedWallet()
    setMiniPayDetected(mp)
    setWalletAvailable(wallet)
  }, [])

  // Auto-connect in MiniPay — MiniPay injects before the page loads
  useEffect(() => {
    if (miniPayDetected && !isConnected && !connectAttempted) {
      setConnectAttempted(true)
      connect({ connector: injected() })
    }
  }, [miniPayDetected, isConnected, connectAttempted, connect])

  const connectWallet = () => {
    if (!walletAvailable) {
      // Open MetaMask install page as fallback
      window.open('https://metamask.io/download/', '_blank')
      return
    }
    connect({ connector: injected() })
  }

  const cusdFormatted = cusdBalance
    ? parseFloat(cusdBalance.formatted).toFixed(2)
    : '0.00'

  const isOnCelo = chain?.id === celo.id

  return {
    address,
    isConnected,
    isConnecting,
    miniPayDetected,
    walletAvailable,
    isOnCelo,
    cusdBalance: cusdFormatted,
    cusdRaw: cusdBalance,
    connectError,
    connectWallet,
    disconnect,
  }
}

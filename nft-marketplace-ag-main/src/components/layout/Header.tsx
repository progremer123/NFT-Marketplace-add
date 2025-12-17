'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { formatAddress, formatEther } from '@/lib/web3-utils'
import { useTokenBalance } from '@/hooks/useTokenBalance'

export function Header() {
    const { address, isConnected } = useAccount()
    const { connect, connectors } = useConnect()
    const { disconnect } = useDisconnect()
    const { data: tokenBalance } = useTokenBalance()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const handleConnect = () => {
        const connector = connectors[0] // Injected connector
        if (connector) {
            connect({ connector })
        }
    }

    return (
        <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
            <div className="flex items-center gap-8">
                <div>
                    <Link href="/" className="text-2xl font-bold text-blue-600">
                        🏪 NFT Market
                    </Link>
                    <p className="text-xs text-gray-500 mt-1">92113633 백이랑</p>
                </div>
                <nav className="flex gap-6">
                    <Link href="/" className="hover:text-blue-500 font-medium transition-colors">
                        마켓플레이스
                    </Link>
                    <Link href="/mint" className="hover:text-blue-500 font-medium transition-colors">
                        NFT 생성
                    </Link>
                    <Link href="/faucet" className="hover:text-blue-500 font-medium transition-colors">
                        토큰 드롭
                    </Link>
                    <Link href="/profile" className="hover:text-blue-500 font-medium transition-colors">
                        내 NFT
                    </Link>
                </nav>
            </div>

            <div>
                {!mounted ? (
                    <div className="px-6 py-2 bg-gray-200 rounded-lg animate-pulse h-10 w-32"></div>
                ) : isConnected ? (
                    <div className="flex items-center gap-4">
                        <div className="text-sm text-right">
                            <span className="font-bold text-lg">{tokenBalance ? formatEther(tokenBalance) : '0'}</span>
                            <span className="text-gray-500 ml-1">MTK</span>
                        </div>
                        <div className="px-4 py-2 bg-blue-100 dark:bg-blue-900 rounded-full text-sm font-mono text-blue-900 dark:text-blue-100">
                            {formatAddress(address)}
                        </div>
                        <button
                            onClick={() => disconnect()}
                            className="px-4 py-2 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            연결 해제
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={handleConnect}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                        지갑 연결
                    </button>
                )}
            </div>
        </header>
    )
}

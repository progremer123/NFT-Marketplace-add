'use client'

import { useTokenDrop } from '@/hooks/useTokenDrop'
import { useAccount } from 'wagmi'
import { useState, useEffect } from 'react'

export default function FaucetPage() {
  const { address, isConnected } = useAccount()
  const { requestDrop, isPending, canDropNow, timeUntilDrop } = useTokenDrop()
  const [timeLeft, setTimeLeft] = useState<string>('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!canDropNow && timeUntilDrop > 0) {
      const interval = setInterval(() => {
        const remaining = timeUntilDrop - Math.floor((Date.now() - Date.now()) / 1000)
        if (remaining <= 0) {
          setTimeLeft('')
          clearInterval(interval)
        } else {
          const hours = Math.floor(remaining / 3600)
          const minutes = Math.floor((remaining % 3600) / 60)
          const seconds = remaining % 60
          setTimeLeft(`${hours}h ${minutes}m ${seconds}s`)
        }
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [canDropNow, timeUntilDrop])

  if (!mounted) {
    return (
      <div className="container mx-auto py-10">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-4xl font-bold mb-6 text-center text-blue-600">
              토큰 드롭 (Token Faucet)
            </h1>
            <div className="flex justify-center items-center py-10">
              <div className="text-gray-500">로딩 중...</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold mb-6 text-center text-blue-600">
            토큰 드롭 (Token Faucet)
          </h1>

          <div className="mb-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
            <h2 className="text-2xl font-semibold mb-4">드롭 정보</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">드롭 금액:</span>
                <span className="font-bold text-lg">1,000 MTK</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">드롭 주기:</span>
                <span className="font-bold text-lg">24시간</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">토큰 이름:</span>
                <span className="font-bold">MyToken (MTK)</span>
              </div>
            </div>
          </div>

          {!isConnected ? (
            <div className="p-6 bg-yellow-50 rounded-lg border border-yellow-200 text-center">
              <p className="text-lg text-gray-700">
                지갑을 연결한 후 드롭을 신청할 수 있습니다.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">연결된 지갑 주소:</p>
                <p className="font-mono text-sm break-all font-bold text-blue-600">
                  {address}
                </p>
              </div>

              {canDropNow ? (
                <button
                  onClick={() => requestDrop()}
                  disabled={isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition duration-200"
                >
                  {isPending ? '드롭 신청 중...' : '지금 드롭 신청하기'}
                </button>
              ) : (
                <div>
                  <button
                    disabled
                    className="w-full bg-gray-400 text-white font-bold py-3 px-4 rounded-lg cursor-not-allowed"
                  >
                    다음 드롭까지 대기 중
                  </button>
                  {timeLeft && (
                    <p className="text-center mt-3 text-gray-600 font-semibold">
                      남은 시간: <span className="text-lg text-blue-600">{timeLeft}</span>
                    </p>
                  )}
                </div>
              )}

              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="font-bold text-green-800 mb-2">사용 방법:</h3>
                <ol className="text-sm text-green-700 space-y-1 list-decimal list-inside">
                  <li>위의 버튼을 클릭하여 드롭을 신청합니다.</li>
                  <li>트랜잭션이 확인되면 1,000 MTK 토큰을 받습니다.</li>
                  <li>24시간 후에 다시 신청할 수 있습니다.</li>
                  <li>받은 토큰으로 마켓플레이스에서 NFT를 구매할 수 있습니다.</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

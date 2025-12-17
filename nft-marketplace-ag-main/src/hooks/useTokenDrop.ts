import { useAccount, usePublicClient, useWriteContract } from 'wagmi'
import { tokenContractAddress } from '@/lib/constants'
import tokenAbi from '@/lib/tokenAbi.json'
import { useQuery } from '@tanstack/react-query'

export function useTokenDrop() {
    const { address } = useAccount()
    const publicClient = usePublicClient()
    const { writeContract, isPending } = useWriteContract()

    // 다음 드롭 가능 시간 조회
    const { data: nextDropTime } = useQuery({
        queryKey: ['next-drop-time', address],
        queryFn: async () => {
            if (!publicClient || !address) return null

            try {
                const result = await publicClient.readContract({
                    address: tokenContractAddress as `0x${string}`,
                    abi: tokenAbi as any,
                    functionName: 'getNextDropTime',
                    args: [address]
                })
                return result as bigint
            } catch (error) {
                // 에러 발생 시 (사용자가 한 번도 드롭을 받지 않은 경우 등)
                // 0을 반환하여 바로 드롭 가능하도록 함
                console.log('getNextDropTime error (user may not have dropped yet):', error)
                return BigInt(0)
            }
        },
        enabled: !!address && !!publicClient,
        refetchInterval: 5000 // 5초마다 갱신
    })

    // 드롭 신청 함수
    const requestDrop = () => {
        if (!address) return
        
        writeContract({
            address: tokenContractAddress as `0x${string}`,
            abi: tokenAbi as any,
            functionName: 'requestTokenDrop',
            args: []
        })
    }

    // 다음 드롭까지 남은 시간 계산
    const timeUntilDrop = nextDropTime ? Number(nextDropTime) - Math.floor(Date.now() / 1000) : 0
    const canDropNow = nextDropTime === null || nextDropTime === BigInt(0) || nextDropTime <= BigInt(Math.floor(Date.now() / 1000))

    return {
        requestDrop,
        isPending,
        canDropNow,
        timeUntilDrop,
        nextDropTime
    }
}

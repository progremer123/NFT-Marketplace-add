import { useAccount, usePublicClient } from 'wagmi'
import { tokenContractAddress } from '@/lib/constants'
import tokenAbi from '@/lib/tokenAbi.json'
import { useQuery } from '@tanstack/react-query'

export function useTokenBalance() {
    const { address } = useAccount()
    const publicClient = usePublicClient()

    return useQuery({
        queryKey: ['token-balance', address],
        queryFn: async () => {
            if (!publicClient || !address) return 0n

            try {
                const balance = await publicClient.readContract({
                    address: tokenContractAddress as `0x${string}`,
                    abi: tokenAbi as any,
                    functionName: 'balanceOf',
                    args: [address]
                })
                return balance as bigint
            } catch (error) {
                console.error('Error fetching token balance:', error)
                return 0n
            }
        },
        enabled: !!publicClient && !!address,
        refetchInterval: 5000, // Refetch every 5 seconds
    })
}

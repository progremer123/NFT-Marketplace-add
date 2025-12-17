import { usePublicClient } from 'wagmi'
import { marketplaceContractAddress } from '@/lib/constants'
import marketplaceAbi from '@/lib/marketplaceAbi.json'
import { useQuery } from '@tanstack/react-query'
import { parseAbiItem } from 'viem'

export interface Listing {
    tokenId: bigint
    price: bigint
    seller: string
    isListed: boolean
}

export function useMarketplaceListings() {
    const publicClient = usePublicClient()

    return useQuery({
        queryKey: ['marketplace-listings'],
        queryFn: async () => {
            if (!publicClient) {
                console.log('Public client not available')
                return []
            }

            try {
                // Get current block number
                const currentBlock = await publicClient.getBlockNumber()
                // Search last 10,000 blocks only (safe for most RPC providers)
                const fromBlock = currentBlock > 10000n ? currentBlock - 10000n : 0n

                console.log('Searching blocks from:', fromBlock.toString(), 'to:', currentBlock.toString())

                // 1. Fetch all NFTListed events
                const logs = await publicClient.getLogs({
                    address: marketplaceContractAddress as `0x${string}`,
                    event: parseAbiItem('event NFTListed(uint256 indexed tokenId, address indexed seller, uint256 price)'),
                    fromBlock,
                    toBlock: 'latest'
                })

                console.log('NFTListed events:', logs.length)

                if (logs.length === 0) {
                    return []
                }

                // Get unique tokenIds from events
                const uniqueTokenIds = Array.from(new Set(logs.map(log => log.args.tokenId!)))

                // 2. Check current status of each listing
                const results = await publicClient.multicall({
                    contracts: uniqueTokenIds.map(tokenId => ({
                        address: marketplaceContractAddress as `0x${string}`,
                        abi: marketplaceAbi as any,
                        functionName: 'listings',
                        args: [tokenId]
                    }))
                })

                const activeListings: Listing[] = []

                results.forEach((result, index) => {
                    if (result.status === 'success') {
                        const [price, seller, isListed] = result.result as [bigint, string, boolean]
                        if (isListed) {
                            activeListings.push({
                                tokenId: uniqueTokenIds[index],
                                price,
                                seller,
                                isListed
                            })
                        }
                    }
                })

                console.log('Active listings:', activeListings.length)
                return activeListings
            } catch (error) {
                console.error('Error fetching marketplace listings:', error)
                return []
            }
        },
        enabled: !!publicClient,
        retry: 2,
        retryDelay: 1000,
        refetchInterval: 30000, // Refetch every 30 seconds
    })
}

import { useReadContract } from 'wagmi'
import { nftContractAddress } from '@/lib/constants'
import nftAbi from '@/lib/nftAbi.json'
import { useQuery } from '@tanstack/react-query'
import { resolveIpfs } from '@/lib/web3-utils'

type NFTAttribute = {
    trait_type?: string
    value?: string
    display_type?: string
}

export type NFTMetadata = {
    name: string
    image: string
    description: string
    attributes?: NFTAttribute[]
}

export function useNFTMetadata(tokenId: bigint) {
    const { data: tokenURI } = useReadContract({
        address: nftContractAddress as `0x${string}`,
        abi: nftAbi,
        functionName: 'tokenURI',
        args: [tokenId],
    })

    return useQuery<NFTMetadata | null>({
        queryKey: ['nft-metadata', tokenId.toString(), tokenURI],
        queryFn: async () => {
            if (!tokenURI) return null
            const url = resolveIpfs(tokenURI as string)
            const res = await fetch(url)
            const data = await res.json()
            const attributes: NFTAttribute[] | undefined = Array.isArray(data.attributes)
                ? data.attributes.map((attr: any) => ({
                    trait_type: attr?.trait_type,
                    value: attr?.value,
                    display_type: attr?.display_type,
                }))
                : undefined

            const result: NFTMetadata = {
                name: data.name,
                image: resolveIpfs(data.image),
                description: data.description,
                attributes,
            }
            return result
        },
        enabled: !!tokenURI,
    })
}

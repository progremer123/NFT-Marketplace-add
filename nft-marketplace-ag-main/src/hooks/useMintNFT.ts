import { useAccount, useWriteContract } from 'wagmi'
import { nftContractAddress } from '@/lib/constants'
import nftAbi from '@/lib/nftAbi.json'
import { uploadMetadataToIPFS } from '@/lib/ipfs'
import { NFTMetadata } from '@/lib/ipfs'

export function useMintNFT() {
    const { address } = useAccount()
    const { writeContract, isPending, data: hash } = useWriteContract()

    const mintNFT = async (metadata: NFTMetadata) => {
        if (!address) throw new Error('Wallet not connected')

        try {
            // 메타데이터를 IPFS에 업로드
            const tokenURI = await uploadMetadataToIPFS(metadata)

            // NFT 민팅
            writeContract({
                address: nftContractAddress as `0x${string}`,
                abi: nftAbi as any,
                functionName: 'safeMint',
                args: [address, tokenURI]
            })
        } catch (error) {
            console.error('Failed to mint NFT:', error)
            throw error
        }
    }

    return {
        mintNFT,
        isPending,
        hash
    }
}

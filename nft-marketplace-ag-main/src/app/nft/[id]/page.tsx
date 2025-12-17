'use client'

import { use } from 'react'
import { useNFTMetadata } from '@/hooks/useNFTMetadata'
import { useAccount, usePublicClient } from 'wagmi'
import { nftContractAddress, marketplaceContractAddress } from '@/lib/constants'
import nftAbi from '@/lib/nftAbi.json'
import marketplaceAbi from '@/lib/marketplaceAbi.json'
import { formatEther } from '@/lib/web3-utils'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'

export default function NFTDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const tokenId = BigInt(id)
  const { data: metadata, isLoading: metadataLoading } = useNFTMetadata(tokenId)
  const { address } = useAccount()
  const publicClient = usePublicClient()

  // NFT 소유자 조회
  const { data: owner } = useQuery({
    queryKey: ['nft-owner', tokenId],
    queryFn: async () => {
      if (!publicClient) return null
      try {
        const result = await publicClient.readContract({
          address: nftContractAddress as `0x${string}`,
          abi: nftAbi as any,
          functionName: 'ownerOf',
          args: [tokenId]
        })
        return result as string
      } catch {
        return null
      }
    },
    enabled: !!publicClient
  })

  // 리스팅 정보 조회
  const { data: listing } = useQuery({
    queryKey: ['nft-listing', tokenId],
    queryFn: async () => {
      if (!publicClient) return null
      try {
        const result = await publicClient.readContract({
          address: marketplaceContractAddress as `0x${string}`,
          abi: marketplaceAbi as any,
          functionName: 'listings',
          args: [tokenId]
        })
        const [price, seller, isListed] = result as [bigint, string, boolean]
        return { price, seller, isListed }
      } catch {
        return null
      }
    },
    enabled: !!publicClient
  })

  const isOwner = owner?.toLowerCase() === address?.toLowerCase()

  if (metadataLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">
        ← 마켓플레이스로 돌아가기
      </Link>

      <div className="grid md:grid-cols-2 gap-8 mt-4">
        {/* 이미지 */}
        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
          {metadata?.image ? (
            <img
              src={metadata.image}
              alt={metadata.name || `NFT #${tokenId}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              이미지 없음
            </div>
          )}
        </div>

        {/* 정보 */}
        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">{metadata?.name || `NFT #${tokenId}`}</h1>
            <p className="text-gray-600">Token ID: #{tokenId.toString()}</p>
          </div>

          {/* 설명 */}
          {metadata?.description && (
            <div>
              <h2 className="text-xl font-semibold mb-2">설명</h2>
              <p className="text-gray-700">{metadata.description}</p>
            </div>
          )}

          {/* 소유자 정보 */}
          <div className="border-t pt-4">
            <h2 className="text-xl font-semibold mb-2">소유자</h2>
            <p className="font-mono text-sm bg-gray-100 p-3 rounded">
              {owner || 'Loading...'}
            </p>
            {isOwner && (
              <p className="text-green-600 mt-2">✓ 내가 소유한 NFT입니다</p>
            )}
          </div>

          {/* 가격 정보 */}
          {listing?.isListed && (
            <div className="border-t pt-4">
              <h2 className="text-xl font-semibold mb-2">판매 정보</h2>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">현재 가격</p>
                <p className="text-3xl font-bold text-blue-600">
                  {formatEther(listing.price)} MTK
                </p>
              </div>
            </div>
          )}

          {/* 속성 */}
          {metadata?.attributes && metadata.attributes.length > 0 && (
            <div className="border-t pt-4">
              <h2 className="text-xl font-semibold mb-3">속성</h2>
              <div className="grid grid-cols-2 gap-3">
                {metadata.attributes.map((attr, index) => (
                  <div key={index} className="bg-gray-100 p-3 rounded-lg">
                    <p className="text-xs text-gray-600">{attr.trait_type}</p>
                    <p className="font-semibold">{attr.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 액션 버튼 */}
          <div className="border-t pt-4">
            {listing?.isListed ? (
              isOwner ? (
                <Link
                  href="/profile"
                  className="block w-full py-3 bg-red-500 text-white text-center rounded-lg hover:bg-red-600 transition"
                >
                  판매 취소하기
                </Link>
              ) : (
                <Link
                  href="/"
                  className="block w-full py-3 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition"
                >
                  구매하기
                </Link>
              )
            ) : isOwner ? (
              <Link
                href="/profile"
                className="block w-full py-3 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition"
              >
                판매 등록하기
              </Link>
            ) : (
              <div className="text-center text-gray-500 py-3">
                이 NFT는 현재 판매중이 아닙니다
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

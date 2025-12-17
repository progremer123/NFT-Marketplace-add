'use client'

import { useState, useEffect } from 'react'
import { useMarketplaceListings } from '@/hooks/useMarketplaceListings'
import { NFTCard } from '@/components/ui/NFTCard'

export default function Home() {
  const { data: listings, isLoading, error } = useMarketplaceListings()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold mb-8">Marketplace</h1>
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Marketplace</h1>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-red-500 mb-4">Error loading listings</p>
          <p className="text-gray-500 text-sm">{error.message}</p>
        </div>
      ) : listings && listings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {listings.map((listing) => (
            <NFTCard
              key={listing.tokenId.toString()}
              tokenId={listing.tokenId}
              price={listing.price}
              seller={listing.seller}
              isListed={listing.isListed}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-500">
          <p className="text-xl mb-2">판매 중인 NFT가 없습니다</p>
          <p className="text-sm">NFT를 생성하고 판매해보세요!</p>
        </div>
      )}
    </div>
  );
}

'use client'

import { useState } from 'react'
import { useMintNFT } from '@/hooks/useMintNFT'
import { useAccount } from 'wagmi'
import { uploadFileToIPFS } from '@/lib/ipfs'
import Image from 'next/image'

export default function MintNFTPage() {
  const { address, isConnected } = useAccount()
  const { mintNFT, isPending } = useMintNFT()
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: null as File | null,
  })
  
  const [preview, setPreview] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData(prev => ({ ...prev, image: file }))
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsUploading(true)

    try {
      if (!address) {
        setError('지갑을 연결해주세요.')
        return
      }

      if (!formData.name || !formData.description || !formData.image) {
        setError('모든 필드를 입력해주세요.')
        return
      }

      // 이미지를 IPFS에 업로드
      const imageHash = await uploadFileToIPFS(formData.image)
      const imageURI = `ipfs://${imageHash}`

      // NFT 메타데이터 생성
      const metadata = {
        name: formData.name,
        description: formData.description,
        image: imageURI,
        attributes: [
          {
            trait_type: 'Creator',
            value: address
          },
          {
            trait_type: 'Created At',
            value: new Date().toISOString()
          }
        ]
      }

      // NFT 민팅
      await mintNFT(metadata)
      setSuccess('NFT가 성공적으로 생성되었습니다!')
      
      // 폼 초기화
      setFormData({ name: '', description: '', image: null })
      setPreview('')
    } catch (err) {
      console.error('Error minting NFT:', err)
      setError(err instanceof Error ? err.message : 'NFT 생성에 실패했습니다.')
    } finally {
      setIsUploading(false)
    }
  }

  if (!isConnected) {
    return (
      <div className="container mx-auto py-10">
        <div className="max-w-2xl mx-auto">
          <div className="p-8 bg-yellow-50 rounded-lg border border-yellow-200 text-center">
            <h1 className="text-2xl font-bold mb-4">NFT 생성</h1>
            <p className="text-lg text-gray-700">
              지갑을 연결한 후 NFT를 생성할 수 있습니다.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold mb-2 text-blue-600">NFT 생성</h1>
          <p className="text-gray-600 mb-8">새로운 NFT를 생성하고 마켓플레이스에 판매등록하세요.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 이미지 업로드 */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                NFT 이미지
              </label>
              {preview ? (
                <div className="relative w-full aspect-square mb-4">
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPreview('')
                      setFormData(prev => ({ ...prev, image: null }))
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-48 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 border border-gray-300">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg className="w-10 h-10 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <p className="mb-2 text-sm text-gray-500">이미지를 클릭하거나 드래그하세요</p>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF (최대 10MB)</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* NFT 이름 */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                NFT 이름 *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="예: 나의 첫 번째 NFT"
                maxLength={100}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* NFT 설명 */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                설명 *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="NFT에 대한 설명을 입력하세요."
                maxLength={500}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.description.length}/500
              </p>
            </div>

            {/* 에러 메시지 */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800">{error}</p>
              </div>
            )}

            {/* 성공 메시지 */}
            {success && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-800">{success}</p>
              </div>
            )}

            {/* 제출 버튼 */}
            <button
              type="submit"
              disabled={isPending || isUploading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition duration-200"
            >
              {isPending || isUploading ? 'NFT 생성 중...' : 'NFT 생성하기'}
            </button>

            {/* 안내 메시지 */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
              <p className="font-semibold mb-2">💡 유의사항</p>
              <ul className="list-disc list-inside space-y-1">
                <li>이미지는 IPFS에 업로드됩니다.</li>
                <li>Pinata JWT 토큰이 필요합니다.</li>
                <li>트랜잭션 가스비가 발생합니다.</li>
                <li>생성 후 프로필에서 NFT를 확인할 수 있습니다.</li>
              </ul>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

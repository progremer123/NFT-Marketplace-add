# NFT Marketplace 프로젝트 - 기능 확장 보고서

## 프로젝트 개요

이 프로젝트는 ERC-20 토큰, ERC-721 NFT, NFT Marketplace를 통합한 완전한 블록체인 기반 NFT 거래 플랫폼입니다.

### 확장된 기능

#### 1. **ERC-20 토큰 드롭 기능 (Token Faucet)**

**컨트랙트 수정사항:**
- `MyToken.sol`에 `requestTokenDrop()` 함수 추가
- 24시간마다 자동으로 1,000 MTK 토큰 전송
- 중복 신청 방지를 위한 타임스탬프 추적

**주요 기능:**
```solidity
function requestTokenDrop() public
```
- 누구나 신청 가능
- 24시간 대기 시간 강제
- 토큰 소유자의 잔액에서 자동 전송

**프론트엔드:**
- `/faucet` 페이지에서 드롭 신청
- 다음 드롭 가능 시간 표시
- 카운트다운 타이머 표시

---

#### 2. **누구나 NFT 등록 가능 (Public Minting)**

**컨트랙트 수정사항:**
- `MyNFT.sol`의 `safeMint()` 함수에서 `onlyOwner` 제한 제거
- 모든 사용자가 새로운 NFT 생성 가능
- 자동 토큰 ID 증가 로직 유지
- `getTotalMinted()` 함수 추가로 발급된 총 NFT 개수 조회

**주요 기능:**
```solidity
function safeMint(address to, string memory _tokenURI) public
```
- 누구나 NFT 생성 가능
- IPFS URI를 통한 메타데이터 저장
- 자동 토큰 ID 할당

**프론트엔드:**
- `/mint` 페이지에서 NFT 생성
- 이미지 업로드 및 미리보기
- IPFS 자동 업로드
- NFT 메타데이터 설정

---

#### 3. **NFT 구매/판매 기능 (Marketplace Trading)**

**기존 기능 개선:**
- 거래 토큰을 ERC-20 (MTK)로 변경
- 토큰 승인(Approve) 자동화
- 토큰 allowance 확인 로직 추가

**주요 기능:**
```solidity
function listNFT(uint256 _tokenId, uint256 _price) public
function buyNFT(uint256 _tokenId) public
function cancelListing(uint256 _tokenId) public
```

**프론트엔드:**
- 마켓플레이스 홈페이지에서 판매 중인 NFT 조회
- NFT 상세 정보 표시 (가격, 판매자 주소)
- 구매 버튼으로 즉시 구매
- 자신의 NFT 판매 등록
- 판매 등록된 NFT 취소

---

## 배포된 스마트 컨트랙트

### Sepolia 테스트넷 배포 주소

```
MyToken (ERC-20):
0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c

MyNFT (ERC-721):
0xDa3f9D3950e8e274a9e61c5FC55a632D64f2Ec69

MyNFTMarketplace:
0x352d2F0de2a22706BA6708aF424F739930BfdB2d
```

---

## 사용 설명서

### 1. 지갑 연결
1. 우측 상단 "지갑 연결" 버튼 클릭
2. MetaMask 또는 호환되는 지갑 선택
3. Sepolia 테스트넷 확인

### 2. 토큰 드롭받기
1. 상단 네비게이션에서 "토큰 드롭" 선택
2. "지금 드롭 신청하기" 버튼 클릭
3. 지갑에서 트랜잭션 확인
4. 1,000 MTK 토큰 수령
5. 24시간 후 다시 신청 가능

### 3. NFT 생성하기
1. 상단 네비게이션에서 "NFT 생성" 선택
2. NFT 이름과 설명 입력
3. 이미지 업로드 (최대 10MB)
4. "NFT 생성하기" 버튼 클릭
5. 지갑에서 트랜잭션 확인
6. NFT가 자신의 지갑에 생성됨

### 4. NFT 판매 등록하기
1. "내 NFT" 페이지에서 소유한 NFT 확인
2. 판매하고 싶은 NFT의 "판매 등록" 버튼 클릭
3. 판매 가격을 MTK로 입력
4. "승인" 버튼 클릭하여 NFT 거래 권한 부여
5. "등록" 버튼 클릭
6. 마켓플레이스에 NFT가 등록됨

### 5. NFT 구매하기
1. 마켓플레이스 홈페이지에서 NFT 확인
2. 구매하고 싶은 NFT의 "구매하기" 버튼 클릭
3. 필요한 경우 토큰 승인 트랜잭션 실행
4. 구매 트랜잭션 확인
5. NFT가 자신의 지갑으로 전송됨

---

## 기술 스택

### 스마트 컨트랙트
- **언어:** Solidity 0.8.20
- **표준:** ERC-20, ERC-721
- **라이브러리:** OpenZeppelin
- **배포:** Sepolia 테스트넷
- **블록 익스플로러:** Etherscan Sepolia

### 프론트엔드
- **프레임워크:** Next.js 14 (App Router)
- **UI 라이브러리:** TailwindCSS
- **웹3 라이브러리:** Wagmi, Viem
- **상태관리:** React Query
- **지갑 연결:** MetaMask (WalletConnect)
- **IPFS:** Pinata API

### 개발 환경
- Node.js 18+
- npm 또는 yarn
- MetaMask 브라우저 확장

---

## 주요 파일 구조

```
contract/
├── MyToken.sol              # ERC-20 토큰 + 드롭 기능
├── MyNFT.sol                # ERC-721 NFT (공개 민팅)
└── MyNFTMarketplace.sol     # NFT 마켓플레이스

src/
├── app/
│   ├── page.tsx             # 마켓플레이스 홈
│   ├── faucet/
│   │   └── page.tsx         # 토큰 드롭 페이지
│   ├── mint/
│   │   └── page.tsx         # NFT 생성 페이지
│   ├── profile/
│   │   └── page.tsx         # 사용자 NFT 목록
│   └── globals.css
│
├── components/
│   ├── layout/
│   │   └── Header.tsx       # 네비게이션 헤더
│   ├── ui/
│   │   └── NFTCard.tsx      # NFT 카드 컴포넌트
│   └── providers/
│       └── Providers.tsx    # Wagmi 설정
│
├── hooks/
│   ├── useTokenDrop.ts      # 토큰 드롭 Hook
│   ├── useMintNFT.ts        # NFT 민팅 Hook
│   ├── useMarketplaceListings.ts
│   ├── useNFTMetadata.ts
│   └── useUserNFTs.ts
│
└── lib/
    ├── constants.ts         # 컨트랙트 주소
    ├── ipfs.ts              # IPFS 업로드
    ├── marketplaceAbi.json
    ├── nftAbi.json
    ├── tokenAbi.json
    ├── web3-utils.ts
    └── wagmi.ts             # Wagmi 설정
```

---

## 환경 변수 설정

`.env.local` 파일을 프로젝트 루트에 생성하고 다음을 추가:

```env
# Pinata API (IPFS 업로드용)
NEXT_PUBLIC_PINATA_JWT=your_pinata_jwt_token_here

# RPC URL (선택사항, 기본값 사용 가능)
NEXT_PUBLIC_SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
```

### Pinata 설정 방법
1. [Pinata 웹사이트](https://pinata.cloud) 방문
2. 계정 생성 및 로그인
3. API Keys 페이지에서 JWT 토큰 생성
4. 토큰을 `.env.local`에 복사

---

## 가스비 및 비용

Sepolia 테스트넷에서는 실제 가치가 없으므로 무료로 테스트 가능합니다:

1. **Sepolia 테스트 ETH 받기:**
   - [Sepolia Faucet](https://sepolia-faucet.pk910.de/) 방문
   - 지갑 주소 입력
   - 테스트 ETH 수령

2. **가스비:**
   - 토큰 드롭: ~50,000 gas
   - NFT 민팅: ~100,000 gas
   - NFT 판매 등록: ~150,000 gas
   - NFT 구매: ~200,000 gas

---

## 테스트 시나리오

### 시나리오 1: 전체 거래 흐름
```
1. 지갑 연결
2. 토큰 드롭받기 (1,000 MTK)
3. NFT 생성하기
4. 생성된 NFT를 마켓플레이스에 등록
5. 다른 주소에서 NFT 구매
```

### 시나리오 2: 다중 사용자 거래
```
1. User A: NFT 생성 → 판매 등록 (500 MTK)
2. User B: 토큰 드롭받기 → NFT 구매
3. User B: 구매한 NFT 재판매 (750 MTK)
4. User A: NFT 재구매
```

---

## 추가 기능 (선택사항 구현 가능)

### 앞으로 추가할 수 있는 기능들:

1. **경매(Auction) 시스템**
   - 시간 제한 경매
   - 최고 입찰자 시스템

2. **컬렉션 관리**
   - NFT 컬렉션 그룹화
   - 컬렉션별 통계

3. **사용자 평판 시스템**
   - 거래 완료 횟수 표시
   - 평점 시스템

4. **검색 및 필터링**
   - 가격대별 검색
   - NFT 속성별 필터링

5. **실시간 알림**
   - 거래 알림
   - 가격 변동 알림

6. **DAO 거버넌스**
   - 투표 기능
   - 커뮤니티 의사결정

---

## 문제 해결

### MetaMask 네트워크 추가 불가
```
네트워크 이름: Sepolia
RPC URL: https://rpc.sepolia.org
ChainID: 11155111
통화 심볼: ETH
Block Explorer: https://sepolia.etherscan.io
```

### IPFS 업로드 실패
- Pinata JWT 토큰이 올바른지 확인
- `.env.local` 파일이 프로젝트 루트에 있는지 확인
- 브라우저 콘솔 오류 메시지 확인

### 트랜잭션 실패
- Sepolia 테스트 ETH 잔액 확인
- 가스비 충분한지 확인
- Etherscan에서 트랜잭션 상태 확인

---

## 참고 자료

- [OpenZeppelin 문서](https://docs.openzeppelin.com/)
- [Sepolia 테스트넷](https://www.sepolia.io/)
- [MetaMask 공식 문서](https://docs.metamask.io/)
- [Wagmi 문서](https://wagmi.sh/)
- [Pinata 문서](https://docs.pinata.cloud/)

---

## 라이센스

MIT License

---

## 작성일

2025년 12월 17일

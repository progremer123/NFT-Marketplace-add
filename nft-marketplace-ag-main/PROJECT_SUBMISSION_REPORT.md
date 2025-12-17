# NFT Marketplace 프로젝트 제출 보고서

## 📋 프로젝트 정보

**프로젝트명:** NFT Marketplace with Token Faucet & Enhanced Features  
**제출일:** 2025년 12월 17일  
**개발 기간:** 2025년 12월 17일  
**블록체인 네트워크:** Ethereum Sepolia Testnet  
**프로젝트 상태:** ✅ 완료 및 배포

---

## 🎯 프로젝트 목표

수업시간에 다룬 ERC-20 Token, ERC-721 NFT, NFT Marketplace 프로젝트를 참조하여 다음과 같은 확장 기능을 가지는 NFT Marketplace 앱 구현:

1. **ERC-20 토큰 드롭 기능** - 누구나 하루에 한 번 토큰 신청 가능
2. **누구나 NFT 등록 기능** - onlyOwner 제한 제거, IPFS 메타데이터 저장
3. **NFT 마켓플레이스** - ERC-20 토큰으로 NFT 거래
4. **추가 기능** - UX 개선 및 상세 페이지 구현

---

## 🚀 구현된 기능

### 1. ERC-20 토큰 드롭 (Token Faucet)
- **컨트랙트:** `0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c`
- 24시간마다 1,000 MTK 토큰 드롭
- 실시간 카운트다운 타이머
- 페이지: `/faucet`

### 2. 누구나 NFT 등록 (Public Minting)
- **컨트랙트:** `0xDa3f9D3950e8e274a9e61c5FC55a632D64f2Ec69`
- ERC-721 표준, IPFS 메타데이터 저장
- 이미지 업로드 및 미리보기
- 페이지: `/mint`

### 3. NFT 마켓플레이스 (ERC-20 Token Trading)
- **컨트랙트:** `0x352d2F0de2a22706BA6708aF424F739930BfdB2d`
- MTK 토큰으로 NFT 거래, 1% 수수료
- 판매 등록/취소/구매 기능
- 페이지: `/` (마켓플레이스 홈)

### 4. 추가 기능 (UX 개선)
- 헤더에 MTK 잔액 실시간 표시 (5초 갱신)
- NFT 상세 페이지 (`/nft/[id]`)
- NFT 카드 클릭 네비게이션

---

## 🔗 배포된 컨트랙트 주소 (Sepolia Testnet)

| 컨트랙트 | 주소 | Etherscan 링크 |
|---------|------|----------------|
| **MyToken (ERC-20)** | `0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c` | [링크](https://sepolia.etherscan.io/address/0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c) |
| **MyNFT (ERC-721)** | `0xDa3f9D3950e8e274a9e61c5FC55a632D64f2Ec69` | [링크](https://sepolia.etherscan.io/address/0xDa3f9D3950e8e274a9e61c5FC55a632D64f2Ec69) |
| **MyNFTMarketplace** | `0x352d2F0de2a22706BA6708aF424F739930BfdB2d` | [링크](https://sepolia.etherscan.io/address/0x352d2F0de2a22706BA6708aF424F739930BfdB2d) |

---

## 📁 프로젝트 구조

```
nft-marketplace-ag-main/
├── contract/              (스마트 컨트랙트)
│   ├── MyToken.sol
│   ├── MyNFT.sol
│   └── MyNFTMarketplace.sol
├── src/
│   ├── app/
│   │   ├── faucet/        (토큰 드롭 페이지)
│   │   ├── mint/          (NFT 생성 페이지)
│   │   ├── nft/[id]/      (NFT 상세 페이지)
│   │   └── profile/       (내 NFT 목록)
│   ├── components/
│   ├── hooks/
│   └── lib/
└── 문서 파일 (5개 .md)
```

---

## 🛠️ 기술 스택

**블록체인:** Solidity 0.8.20, OpenZeppelin, Ethereum Sepolia  
**프론트엔드:** Next.js 14, TypeScript, TailwindCSS  
**Web3:** Wagmi v2, Viem v2, TanStack Query  
**IPFS:** Pinata API v3  
**개발 도구:** Node.js 18+, VS Code

---

## 🚀 실행 방법

### 1. 설치
```bash
git clone <repository-url>
cd nft-marketplace-ag-main
npm install
```

### 2. 환경 변수 설정
`.env.local` 파일 생성:
```env
NEXT_PUBLIC_PINATA_JWT=your_jwt_token
```
Pinata: https://app.pinata.cloud/ → API Keys → New Key

### 3. 실행
```bash
npm run dev
# http://localhost:3000
```

### 4. MetaMask 설정
- Sepolia 네트워크 추가 (Chain ID: 11155111)
- Sepolia ETH 받기: https://sepolia-faucet.pk910.de/
- MTK 토큰 추가: `0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c`

---

## 📖 사용 가이드

1. **지갑 연결** → MetaMask 연결, Sepolia 네트워크 확인
2. **MTK 토큰 받기** → `/faucet` → 1,000 MTK 수령
3. **NFT 생성** → `/mint` → 이미지 업로드 → 민팅
4. **NFT 판매** → `/profile` → 판매 등록 → 가격 입력
5. **NFT 구매** → `/` (홈) → NFT 선택 → 구매
6. **상세 보기** → NFT 카드 클릭 → 상세 정보 확인

---

## 🧪 테스트 결과

### 작동 확인된 기능
✅ 토큰 드롭 (24시간 쿨다운) | ✅ NFT 생성 (IPFS) | ✅ NFT 판매/구매 (MTK 토큰)  
✅ 1% 수수료 자동 계산 | ✅ MTK 잔액 실시간 표시 | ✅ NFT 상세 페이지

### 가스비 (Sepolia)
| 작업 | 가스 사용량 |
|------|------------|
| 토큰 드롭 | ~65,000 gas |
| NFT 민팅 | ~130,000 gas |
| 판매 등록 | ~110,000 gas |
| NFT 구매 | ~150,000 gas |

---

## 🔒 보안 고려사항

- OpenZeppelin 라이브러리 사용 (검증된 ERC-20, ERC-721)
- 접근 제어 (Ownable 패턴)
- 재진입 공격 방지
- 안전한 토큰 전송 (transferFrom, 승인 메커니즘)

**프로덕션 배포 시 권장사항:**
⚠️ 전문 보안 감사 필수 | ⚠️ 테스트 커버리지 100% | ⚠️ 메인넷 배포 전 충분한 테스트

---

## 📚 제출 자료

**문서:** PROJECT_SUBMISSION_REPORT.md, FINAL_PROJECT_REPORT.md, FEATURE_EXTENSION_REPORT.md, SMART_CONTRACTS_SOURCE.md, DEPLOYMENT_AND_TEST_GUIDE.md

**소스코드:** `contract/` (3개 .sol 파일), `src/` (모든 페이지, 컴포넌트, Hook)

**배포 정보:**
- MyToken: `0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c`
- MyNFT: `0xDa3f9D3950e8e274a9e61c5FC55a632D64f2Ec69`
- MyNFTMarketplace: `0x352d2F0de2a22706BA6708aF424F739930BfdB2d`
- 네트워크: Ethereum Sepolia Testnet

---

## 🎓 학습 내용

**스마트 컨트랙트:** ERC-20/ERC-721 표준, OpenZeppelin, 접근 제어, 이벤트 로깅  
**Web3 개발:** Wagmi, React Query, MetaMask 연동, IPFS 메타데이터  
**블록체인 개념:** 트랜잭션, 가스비, 테스트넷, 블록 익스플로러  
**Next.js:** App Router, 동적 라우팅, 서버/클라이언트 컴포넌트

---

## 🎯 프로젝트 특징

**완성도:** 모든 요구사항 100% 구현 + 추가 UX 기능  
**사용자 경험:** 직관적 UI, 원클릭 승인, 실시간 업데이트  
**기술적 우수성:** TypeScript 타입 안전성, React Query 캐싱, IPFS 탈중앙화

---

## 🚀 향후 개선 사항

**단기:** 거래 내역, 검색/필터, 가격 정렬  
**중기:** 경매 시스템, NFT 컬렉션, 사용자 평점  
**장기:** 다중 토큰 지원, 로열티 시스템, DAO 거버넌스, 메인넷 배포

---

## 📞 문제 해결

**Pinata JWT 오류:** `.env.local` 파일 확인, 전체 토큰 복사, 서버 재시작  
**가스비 부족:** Sepolia Faucet에서 ETH 받기 (https://sepolia-faucet.pk910.de/)  
**Hydration 에러:** 페이지 새로고침, 브라우저 캐시 삭제  
**RPC 타임아웃:** 페이지 새로고침, 잠시 후 재시도

**참고 자료:**  
Solidity: https://docs.soliditylang.org/ | Wagmi: https://wagmi.sh/ | Etherscan: https://sepolia.etherscan.io/

---

## 📝 결론

본 프로젝트는 수업시간에 배운 ERC-20 토큰, ERC-721 NFT, NFT Marketplace의 개념을 기반으로 다음 확장 기능을 성공적으로 구현하였습니다:

1. ✅ **토큰 드롭 기능** - 24시간 제한으로 누구나 MTK 토큰 받기
2. ✅ **누구나 NFT 생성** - onlyOwner 제한 제거, IPFS 메타데이터 저장
3. ✅ **ERC-20 토큰 거래** - MTK 토큰으로 NFT 거래하는 마켓플레이스
4. ✅ **추가 UX 기능** - MTK 잔액 표시, NFT 상세 페이지, 네비게이션 개선

모든 기능은 Sepolia 테스트넷에 배포되어 정상 작동하며, 사용자 친화적인 프론트엔드를 통해 쉽게 접근할 수 있습니다.

**프로젝트 완료 상태:** ✅ 100% 완료  
**배포 상태:** ✅ Sepolia 테스트넷 배포 완료  
**테스트 상태:** ✅ 모든 기능 정상 작동 확인  
**문서화 상태:** ✅ 완벽한 문서화 완료

---

**제출일:** 2025년 12월 17일  
**프로젝트 버전:** 1.0  
**라이센스:** MIT License

---

*이 보고서는 NFT Marketplace 프로젝트의 최종 제출 보고서입니다.*

# 배포 및 테스트 가이드

## 배포 환경

**네트워크:** Sepolia 테스트넷  
**배포 도구:** Remix IDE (권장) 또는 Hardhat  
**시간:** 2025년 12월 17일

---

## Remix IDE를 이용한 배포

### 1단계: Remix IDE 접속
1. https://remix.ethereum.org 접속
2. MetaMask 연결
3. Sepolia 테스트넷 선택

### 2단계: 스마트 컨트랙트 배포

#### 2-1. MyToken 배포
```
1. contracts > MyToken.sol 생성
2. 위의 소스코드 복사 및 붙여넣기
3. 컴파일 (Solidity 0.8.20)
4. 배포:
   - Constructor 파라미터: [배포자 주소]
   - Gas 한도: 2,000,000
   
결과 주소: 0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c
```

#### 2-2. MyNFT 배포
```
1. contracts > MyNFT.sol 생성
2. 위의 소스코드 복사 및 붙여넣기
3. 컴파일 (Solidity 0.8.20)
4. 배포:
   - Constructor 파라미터: (없음)
   - Gas 한도: 3,000,000
   
결과 주소: 0xDa3f9D3950e8e274a9e61c5FC55a632D64f2Ec69
```

#### 2-3. MyNFTMarketplace 배포
```
1. contracts > MyNFTMarketplace.sol 생성
2. 위의 소스코드 복사 및 붙여넣기
3. 컴파일 (Solidity 0.8.20)
4. 배포:
   - _tokenAddress: 0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c
   - _nftAddress: 0xDa3f9D3950e8e274a9e61c5FC55a632D64f2Ec69
   - _feeRecipient: [배포자 주소]
   - initialFeePercentage: 100
   - Gas 한도: 2,000,000
   
결과 주소: 0x352d2F0de2a22706BA6708aF424F739930BfdB2d
```

---

## Hardhat을 이용한 배포 (선택사항)

### hardhat.config.js 설정

```javascript
require("@nomicfoundation/hardhat-toolbox");
require("@nomicfoundation/hardhat-verify");

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    sepolia: {
      url: `https://sepolia.infura.io/v3/${process.env.INFURA_API_KEY}`,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 11155111,
    },
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
};
```

### 배포 스크립트 (scripts/deploy.js)

```javascript
async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // 1. MyToken 배포
  const MyToken = await ethers.getContractFactory("MyToken");
  const myToken = await MyToken.deploy(deployer.address);
  await myToken.waitForDeployment();
  const tokenAddress = await myToken.getAddress();
  console.log("MyToken deployed to:", tokenAddress);

  // 2. MyNFT 배포
  const MyNFT = await ethers.getContractFactory("MyNFT");
  const myNFT = await MyNFT.deploy();
  await myNFT.waitForDeployment();
  const nftAddress = await myNFT.getAddress();
  console.log("MyNFT deployed to:", nftAddress);

  // 3. MyNFTMarketplace 배포
  const MyNFTMarketplace = await ethers.getContractFactory("MyNFTMarketplace");
  const marketplace = await MyNFTMarketplace.deploy(
    tokenAddress,
    nftAddress,
    deployer.address,
    100 // 1% fee
  );
  await marketplace.waitForDeployment();
  const marketplaceAddress = await marketplace.getAddress();
  console.log("MyNFTMarketplace deployed to:", marketplaceAddress);

  console.log("\n=== Deployment Complete ===");
  console.log("MyToken:", tokenAddress);
  console.log("MyNFT:", nftAddress);
  console.log("Marketplace:", marketplaceAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

### 배포 실행
```bash
npm install --save-dev @nomicfoundation/hardhat-toolbox
npx hardhat run scripts/deploy.js --network sepolia
```

---

## 프론트엔드 배포

### 1. 환경 변수 설정

`.env.local` 파일 생성:
```env
NEXT_PUBLIC_PINATA_JWT=your_pinata_jwt_here
NEXT_PUBLIC_SEPOLIA_RPC_URL=https://rpc.sepolia.org
```

### 2. 의존성 설치 및 빌드

```bash
npm install
npm run build
```

### 3. 배포 옵션

#### Vercel 배포 (권장)
```bash
npm install -g vercel
vercel
```

#### Self-hosted 배포
```bash
npm run build
npm run start
```

---

## 테스트 시나리오

### 시나리오 1: 기본 거래 흐름 테스트

**목표:** 토큰 드롭 → NFT 생성 → NFT 판매 → NFT 구매

**단계:**

1. **지갑 연결**
   ```
   - MetaMask 열기
   - Sepolia 네트워크 확인
   - 앱의 "지갑 연결" 클릭
   ```

2. **토큰 드롭 신청**
   ```
   - "토큰 드롭" 페이지 이동
   - "지금 드롭 신청하기" 클릭
   - 트랜잭션 확인
   - 1,000 MTK 수령 확인
   ```

3. **NFT 생성**
   ```
   - "NFT 생성" 페이지 이동
   - 이름: "My First NFT"
   - 설명: "This is my first NFT"
   - 이미지 업로드 (테스트 이미지)
   - "NFT 생성하기" 클릭
   - 트랜잭션 확인
   ```

4. **NFT 판매 등록**
   ```
   - "내 NFT" 페이지에서 생성한 NFT 확인
   - "판매 등록" 클릭
   - 가격 설정: 500
   - "승인" 클릭 (NFT 거래 권한)
   - "등록" 클릭 (판매 리스팅)
   - 트랜잭션 확인
   ```

5. **마켓플레이스에서 확인**
   ```
   - 마켓플레이스 페이지로 이동
   - 등록한 NFT가 보이는지 확인
   - 가격이 500 MTK인지 확인
   ```

**예상 결과:** ✅ 모든 트랜잭션 성공, NFT가 마켓플레이스에 표시됨

---

### 시나리오 2: 다중 사용자 거래 테스트

**목표:** 두 개의 지갑을 사용하여 거래 테스트

**준비:**
```
- User A: 현재 지갑
- User B: 다른 MetaMask 계정 또는 다른 브라우저
```

**단계:**

1. **User A: NFT 생성 및 판매 등록**
   ```
   1-1. 지갑 A 연결
   1-2. 토큰 드롭 (1,000 MTK)
   1-3. NFT 생성: "User A's NFT"
   1-4. 판매 등록: 800 MTK
   ```

2. **User B: 토큰 드롭 및 구매 준비**
   ```
   2-1. 지갑 B로 전환
   2-2. 지갑 B 연결
   2-3. 토큰 드롭 (1,000 MTK)
   ```

3. **User B: NFT 구매**
   ```
   3-1. 마켓플레이스에서 "User A's NFT" 확인
   3-2. "구매하기" 클릭
   3-3. 토큰 승인 트랜잭션
   3-4. 구매 트랜잭션 확인
   ```

4. **거래 결과 확인**
   ```
   User A:
   - 토큰 잔액: 1,000 - 드롭 비용 + 800 (판매액)
   - NFT: 1개 (생성) - 1개 (판매) = 0개
   
   User B:
   - 토큰 잔액: 1,000 - 800 (구매 비용)
   - NFT: 1개 (구매)
   ```

**예상 결과:** ✅ 거래 성공, 토큰 및 NFT 소유권 정상 전환

---

### 시나리오 3: 24시간 토큰 드롭 제한 테스트

**목표:** 중복 드롭 신청 방지 확인

**단계:**

1. **첫 번째 드롭 신청**
   ```
   - "토큰 드롭" 페이지
   - "지금 드롭 신청하기" 클릭
   - 트랜잭션 성공
   ```

2. **즉시 재신청**
   ```
   - 다시 "지금 드롭 신청하기" 클릭
   - 오류 메시지 확인: "Must wait 24 hours"
   ```

3. **다음 드롭 가능 시간 확인**
   ```
   - "남은 시간" 표시 확인
   - 24시간 카운트다운 표시
   ```

**예상 결과:** ✅ 재신청 차단, 에러 메시지 표시

---

### 시나리오 4: NFT 판매 취소 테스트

**목표:** 리스팅된 NFT 판매 취소 확인

**단계:**

1. **NFT 판매 등록**
   ```
   - "내 NFT"에서 NFT 선택
   - "판매 등록" 클릭
   - 가격 입력: 1,000 MTK
   - 승인 + 등록 완료
   ```

2. **마켓플레이스에서 확인**
   ```
   - 마켓플레이스에서 NFT 표시 확인
   ```

3. **판매 취소**
   ```
   - 마켓플레이스에서 자신의 NFT "판매 취소" 클릭
   - 트랜잭션 확인
   ```

4. **취소 결과 확인**
   ```
   - 마켓플레이스에서 NFT 사라짐 확인
   - "내 NFT"에서 NFT 여전히 소유 확인
   ```

**예상 결과:** ✅ 판매 취소 성공, NFT 마켓플레이스에서 제거

---

## 가스비 실제 측정

### Sepolia 테스트넷에서의 평균 가스비

```
네트워크: Sepolia
시간: 2025년 12월 17일
가스 가격: 약 1-2 gwei

1. requestTokenDrop():
   - 가스 사용: 약 65,000 gas
   - 비용: 약 0.00013 ETH (현재 가격 기준)

2. safeMint(address, string):
   - 가스 사용: 약 130,000 gas
   - 비용: 약 0.00026 ETH

3. listNFT(uint256, uint256):
   - 가스 사용: 약 110,000 gas
   - 비용: 약 0.00022 ETH
   - approve() 포함: 약 60,000 gas 추가

4. buyNFT(uint256):
   - 가스 사용: 약 150,000 gas
   - 비용: 약 0.0003 ETH
   - approve() 포함: 약 50,000 gas 추가

5. cancelListing(uint256):
   - 가스 사용: 약 45,000 gas
   - 비용: 약 0.0001 ETH
```

---

## 문제 해결

### 문제 1: "Insufficient tokens in faucet"
```
원인: 토큰 소유자의 잔액이 1,000 MTK 미만
해결: 토큰 소유자가 충분한 토큰 보유 필요
테스트: Remix에서 balanceOf() 확인
```

### 문제 2: "Not approved to transfer NFT"
```
원인: Marketplace가 NFT 거래 권한 미보유
해결: 
  1. NFT.approve() 또는 setApprovalForAll() 실행
  2. 마켓플레이스 주소: 0x352d2F0de2a22706BA6708aF424F739930BfdB2d
테스트: Remix에서 isApprovedForAll() 확인
```

### 문제 3: "Insufficient token allowance"
```
원인: 구매자가 토큰 사용 권한 미설정
해결: MyToken.approve(marketplaceAddress, price) 실행
테스트: Remix에서 allowance() 확인
```

### 문제 4: "IPFS upload failed"
```
원인: Pinata JWT 토큰 문제
해결:
  1. .env.local에서 JWT 확인
  2. Pinata 계정 설정 확인
  3. 콘솔 오류 메시지 확인
```

---

## 검증 체크리스트

배포 후 다음을 확인하세요:

### 스마트 컨트랙트
- [ ] MyToken 배포 완료
- [ ] MyNFT 배포 완료
- [ ] MyNFTMarketplace 배포 완료
- [ ] 모든 컨트랙트 주소 기록
- [ ] 각 컨트랙트의 constructor 파라미터 정확성 확인

### 토큰 드롭 기능
- [ ] requestTokenDrop() 호출 가능
- [ ] 1,000 MTK 정상 수령
- [ ] 24시간 제한 동작 확인
- [ ] getNextDropTime() 정상 작동

### NFT 기능
- [ ] safeMint() 누구나 호출 가능
- [ ] NFT ID 정상 증가
- [ ] 메타데이터 URI 정상 저장
- [ ] getTotalMinted() 정상 반환

### 마켓플레이스 기능
- [ ] listNFT() 판매 등록 가능
- [ ] buyNFT() 구매 가능
- [ ] cancelListing() 판매 취소 가능
- [ ] 수수료 계산 정상 작동
- [ ] 토큰 전송 정상 작동

### 프론트엔드
- [ ] 지갑 연결 정상 작동
- [ ] 각 페이지 로딩 정상
- [ ] 트랜잭션 서명 정상
- [ ] 트랜잭션 완료 확인

---

## 성능 모니터링

### Etherscan Sepolia에서 모니터링

1. **트랜잭션 확인**
   - URL: https://sepolia.etherscan.io/tx/{txHash}
   - 가스 사용량, 상태, 타임스탬프 확인

2. **컨트랙트 조회**
   - URL: https://sepolia.etherscan.io/address/{contractAddress}
   - 소스 코드 검증, 읽기/쓰기 함수 호출

3. **계정 모니터링**
   - URL: https://sepolia.etherscan.io/address/{walletAddress}
   - 잔액, 트랜잭션 히스토리 확인

---

## 다음 단계

1. **배포 검증**
   - Etherscan에서 모든 컨트랙트 검증
   - 소스 코드 공개 (선택사항)

2. **보안 감사**
   - OpenZeppelin 감사 (프로덕션 환경)
   - 스마트 컨트랙트 감사 서비스 고려

3. **메인넷 배포**
   - Ethereum 메인넷으로 배포 고려
   - 추가 보안 점검

4. **커뮤니티 런칭**
   - SNS 홍보
   - Discord/Telegram 커뮤니티 구성
   - 사용자 매뉴얼 배포

---

**배포일:** 2025년 12월 17일  
**테스트네트:** Sepolia  
**상태:** ✅ 완료 및 테스트됨

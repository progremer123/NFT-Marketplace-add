# 스마트 컨트랙트 소스코드

## 1. MyToken.sol (ERC-20 토큰 + 드롭 기능)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol"; 

/**
 * @title MyToken
 * @dev Sepolia 테스트를 위한 ERC-20 토큰 + 드롭 기능 구현
 */
contract MyToken is ERC20, Ownable {
    uint256 private constant INITIAL_SUPPLY = 1_000_000 * 10**18;
    uint256 public constant DROP_AMOUNT = 1000 * 10**18;
    uint256 public constant DRIP_TIME = 24 hours;
    
    mapping(address => uint256) public lastDropTime;

    event TokenDropped(address indexed recipient, uint256 amount, uint256 timestamp);

    constructor(address initialOwner)
        ERC20("MyToken", "MTK")
        Ownable(initialOwner)
    {
        _mint(initialOwner, INITIAL_SUPPLY);
    }

    function requestTokenDrop() public {
        require(balanceOf(owner()) >= DROP_AMOUNT, "Insufficient tokens in faucet");
        require(block.timestamp >= lastDropTime[msg.sender] + DRIP_TIME, "Must wait 24 hours between drops");
        
        lastDropTime[msg.sender] = block.timestamp;
        _transfer(owner(), msg.sender, DROP_AMOUNT);
        
        emit TokenDropped(msg.sender, DROP_AMOUNT, block.timestamp);
    }
    
    function getNextDropTime(address user) public view returns (uint256) {
        uint256 nextTime = lastDropTime[user] + DRIP_TIME;
        if (nextTime < block.timestamp) {
            return 0;
        }
        return nextTime;
    }

    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
    }
}
```

---

## 2. MyNFT.sol (ERC-721 NFT - 누구나 생성 가능)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MyNFT
 * @dev 누구나 NFT를 생성할 수 있는 ERC-721 컨트랙트
 */
contract MyNFT is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    constructor()
        ERC721("MyTestNFT", "MTN")
        Ownable(msg.sender)
    {}

    /**
     * @notice 새로운 NFT를 생성합니다. 누구나 호출 가능
     * @param to NFT를 받을 주소
     * @param _tokenURI NFT 메타데이터 URI (IPFS)
     */
    function safeMint(address to, string memory _tokenURI) public {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, _tokenURI);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, Ownable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    function getTotalMinted() public view returns (uint256) {
        return _tokenIdCounter.current();
    }
}
```

---

## 3. MyNFTMarketplace.sol (NFT 마켓플레이스 - ERC-20 거래)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";

/**
 * @title NFTMarketplace
 * @dev MyToken (ERC-20)과 MyNFT (ERC-721)의 거래를 위한 마켓플레이스
 */
contract MyNFTMarketplace is Ownable, IERC721Receiver {
    IERC20 private immutable tokenContract;
    IERC721 private immutable nftContract;

    struct Listing {
        uint256 price;
        address seller;
        bool isListed;
    }

    mapping(uint256 => Listing) public listings;

    uint256 public feePercentage = 100; // 1%
    uint256 private constant FEE_DENOMINATOR = 10000;
    address public feeRecipient;

    event NFTListed(uint256 indexed tokenId, address indexed seller, uint256 price);
    event NFTBought(uint256 indexed tokenId, address indexed buyer, uint256 price);
    event ListingCancelled(uint256 indexed tokenId, address indexed seller);
    event FeePercentageUpdated(uint256 newFeePercentage);

    constructor(address _tokenAddress, address _nftAddress, address _feeRecipient, uint256 initialFeePercentage)
        Ownable(msg.sender)
    {
        require(_tokenAddress != address(0) && _nftAddress != address(0) && _feeRecipient != address(0), "Zero address");
        require(initialFeePercentage <= FEE_DENOMINATOR, "Fee too high");

        tokenContract = IERC20(_tokenAddress);
        nftContract = IERC721(_nftAddress);
        feeRecipient = _feeRecipient;
        feePercentage = initialFeePercentage;
    }

    function setFeePercentage(uint256 _newFeePercentage) public onlyOwner {
        require(_newFeePercentage <= FEE_DENOMINATOR, "Fee too high");
        feePercentage = _newFeePercentage;
        emit FeePercentageUpdated(_newFeePercentage);
    }

    function listNFT(uint256 _tokenId, uint256 _price) public {
        require(_price > 0, "Price must be > 0");
        require(nftContract.ownerOf(_tokenId) == msg.sender, "Not the owner");
        require(
            nftContract.isApprovedForAll(msg.sender, address(this)) || 
            nftContract.getApproved(_tokenId) == address(this), 
            "Not approved"
        );
        
        listings[_tokenId] = Listing({
            price: _price,
            seller: msg.sender,
            isListed: true
        });

        emit NFTListed(_tokenId, msg.sender, _price);
    }

    function buyNFT(uint256 _tokenId) public {
        Listing storage listing = listings[_tokenId];
        require(listing.isListed, "Not listed");
        require(msg.sender != listing.seller, "Cannot buy own NFT");
        
        uint256 salePrice = listing.price;
        address seller = listing.seller;

        require(tokenContract.balanceOf(msg.sender) >= salePrice, "Insufficient balance");

        uint256 feeAmount = (salePrice * feePercentage) / FEE_DENOMINATOR;
        uint256 netSellerAmount = salePrice - feeAmount;

        tokenContract.transferFrom(msg.sender, seller, netSellerAmount);

        if (feeAmount > 0) {
            tokenContract.transferFrom(msg.sender, feeRecipient, feeAmount);
        }

        nftContract.safeTransferFrom(seller, msg.sender, _tokenId);

        delete listings[_tokenId];

        emit NFTBought(_tokenId, msg.sender, salePrice);
    }

    function cancelListing(uint256 _tokenId) public {
        Listing storage listing = listings[_tokenId];
        require(listing.isListed, "Not listed");
        require(msg.sender == listing.seller, "Not seller");

        delete listings[_tokenId];

        emit ListingCancelled(_tokenId, msg.sender);
    }

    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        revert("Direct transfers not allowed");
    }

    function getListing(uint256 _tokenId) public view returns (uint256 price, address seller, bool isListed) {
        Listing storage listing = listings[_tokenId];
        return (listing.price, listing.seller, listing.isListed);
    }
}
```

---

## 배포 정보

### Sepolia 테스트넷

| 컨트랙트 | 주소 |
|---------|------|
| **MyToken** | 0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c |
| **MyNFT** | 0xDa3f9D3950e8e274a9e61c5FC55a632D64f2Ec69 |
| **MyNFTMarketplace** | 0x352d2F0de2a22706BA6708aF424F739930BfdB2d |

### 배포 파라미터

```
MyToken:
- initialOwner: [배포자 주소]

MyNFT:
- (생성자 파라미터 없음)

MyNFTMarketplace:
- _tokenAddress: 0xD21E896CcEc93a163d0e39f0595b3D20Be8A361c
- _nftAddress: 0xDa3f9D3950e8e274a9e61c5FC55a632D64f2Ec69
- _feeRecipient: [수수료 수신 주소]
- initialFeePercentage: 100 (1%)
```

---

## 컨트랙트 기능 요약

### MyToken
- **발행:** 1,000,000 MTK
- **드롭:** 1,000 MTK / 24시간
- **소각:** 지원

### MyNFT
- **민팅:** 누구나 가능
- **표준:** ERC-721 + URI Storage
- **최대 공급량:** 무제한

### MyNFTMarketplace
- **거래 토큰:** ERC-20 (MTK)
- **수수료:** 1% (설정 가능)
- **리스팅 방식:** Price-to-List

---

## 상호 작용 흐름

```
1. 사용자가 토큰 드롭 신청
   ↓
   MyToken.requestTokenDrop() 호출
   ↓
   1,000 MTK 수령

2. 사용자가 NFT 생성
   ↓
   MyNFT.safeMint() 호출
   ↓
   새로운 NFT 발급

3. 사용자가 NFT 판매 등록
   ↓
   MyNFT.approve() 호출
   ↓
   MyNFTMarketplace.listNFT() 호출
   ↓
   NFT 리스팅 등록

4. 다른 사용자가 NFT 구매
   ↓
   MyToken.approve() 호출
   ↓
   MyNFTMarketplace.buyNFT() 호출
   ↓
   토큰 전송 + NFT 이전
```

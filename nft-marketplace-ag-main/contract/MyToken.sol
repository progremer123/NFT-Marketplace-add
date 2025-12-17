// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// OpenZeppelin 라이브러리에서 ERC20과 Ownable 계약을 가져옵니다.
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol"; 

/**
 * @title MyToken
 * @dev Sepolia 테스트를 위한 기본적인 ERC-20 토큰 구현입니다.
 * 토큰 드롭(Faucet) 기능을 포함합니다.
 */
contract MyToken is ERC20, Ownable {
    // 토큰은 18자리 소수점(decimals)을 사용합니다.
    // 초기 공급량: 1,000,000 * 10^18
    uint256 private constant INITIAL_SUPPLY = 1_000_000 * 10**18;
    
    // 드롭할 토큰 양 (1000 * 10^18 = 1000 토큰)
    uint256 public constant DROP_AMOUNT = 1000 * 10**18;
    
    // 드롭 대기 시간 (24시간)
    uint256 public constant DRIP_TIME = 24 hours;
    
    // 사용자별 마지막 드롭 시간 추적
    mapping(address => uint256) public lastDropTime;

    event TokenDropped(address indexed recipient, uint256 amount, uint256 timestamp);

    // 생성자: 토큰 이름과 심볼을 설정하고, 배포자에게 초기 공급량을 발행합니다.
    // 배포자는 자동으로 토큰의 소유자(Owner)가 됩니다.
    constructor(address initialOwner)
        ERC20("MyToken", "MTK")
        Ownable(initialOwner)
    {
        // 배포자(initialOwner)에게 초기 토큰을 발행(Mint)합니다.
        _mint(initialOwner, INITIAL_SUPPLY);
    }

    /**
     * @notice 토큰 드롭을 신청합니다. 24시간마다 최대 1회 신청 가능합니다.
     * @dev 중복 신청을 방지하기 위해 lastDropTime을 기록합니다.
     */
    function requestTokenDrop() public {
        require(balanceOf(owner()) >= DROP_AMOUNT, "Insufficient tokens in faucet");
        require(block.timestamp >= lastDropTime[msg.sender] + DRIP_TIME, "Must wait 24 hours between drops");
        
        // 마지막 드롭 시간 업데이트
        lastDropTime[msg.sender] = block.timestamp;
        
        // 소유자로부터 사용자에게 토큰 전송
        _transfer(owner(), msg.sender, DROP_AMOUNT);
        
        emit TokenDropped(msg.sender, DROP_AMOUNT, block.timestamp);
    }
    
    /**
     * @notice 사용자가 다음 드롭을 신청할 수 있는 시간을 반환합니다.
     * @param user 조회할 사용자 주소
     * @return 다음 드롭 가능 시간 (Unix timestamp)
     */
    function getNextDropTime(address user) public view returns (uint256) {
        uint256 nextTime = lastDropTime[user] + DRIP_TIME;
        if (nextTime < block.timestamp) {
            return 0; // 지금 바로 신청 가능
        }
        return nextTime;
    }

    // 추가 기능: 소각(Burn) 기능 (선택 사항)
    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
    }
}
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Ownable2Step} from "@openzeppelin/contracts/access/Ownable2Step.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract MarketplaceEscrow is Ownable2Step, Pausable, ReentrancyGuard {
    uint256 public constant BPS_DENOMINATOR = 10_000;
    uint256 public constant MAX_FEE_BPS = 1_000; // 10%

    enum Status {
        None,
        Funded,
        Released,
        Refunded
    }

    struct Payment {
        address buyer;
        address seller;
        uint256 amount;
        uint256 feeAmount;
        Status status;
    }

    address public feeRecipient;
    uint256 public feeBps;

    mapping(bytes32 => Payment) public payments;
    mapping(address => uint256) public claimable;

    event PaymentFunded(
        bytes32 indexed orderId,
        address indexed buyer,
        address indexed seller,
        uint256 amount,
        uint256 feeAmount
    );

    event PaymentReleased(
        bytes32 indexed orderId,
        address indexed seller,
        uint256 sellerAmount,
        uint256 feeAmount
    );

    event PaymentRefunded(
        bytes32 indexed orderId,
        address indexed buyer,
        uint256 amount
    );

    event Withdrawal(address indexed account, uint256 amount);
    event FeeRecipientUpdated(address indexed newRecipient);
    event FeeBpsUpdated(uint256 newFeeBps);

    constructor(
        address initialOwner,
        address initialFeeRecipient,
        uint256 initialFeeBps
    ) Ownable(initialOwner) {
        require(initialFeeRecipient != address(0), "Invalid fee recipient");
        require(initialFeeBps <= MAX_FEE_BPS, "Fee too high");

        feeRecipient = initialFeeRecipient;
        feeBps = initialFeeBps;
    }

    function fund(
        bytes32 orderId,
        address seller
    ) external payable whenNotPaused {
        require(orderId != bytes32(0), "Invalid order ID");
        require(seller != address(0), "Invalid seller");
        require(seller != msg.sender, "Buyer cannot be seller");
        require(msg.value > 0, "No payment supplied");
        require(
            payments[orderId].status == Status.None,
            "Order already exists"
        );

        uint256 feeAmount =
            (msg.value * feeBps) / BPS_DENOMINATOR;

        payments[orderId] = Payment({
            buyer: msg.sender,
            seller: seller,
            amount: msg.value,
            feeAmount: feeAmount,
            status: Status.Funded
        });

        emit PaymentFunded(
            orderId,
            msg.sender,
            seller,
            msg.value,
            feeAmount
        );
    }

    function release(bytes32 orderId) external onlyOwner {
        Payment storage payment = payments[orderId];

        require(payment.status == Status.Funded, "Payment not funded");

        payment.status = Status.Released;

        uint256 sellerAmount =
            payment.amount - payment.feeAmount;

        claimable[payment.seller] += sellerAmount;
        claimable[feeRecipient] += payment.feeAmount;

        emit PaymentReleased(
            orderId,
            payment.seller,
            sellerAmount,
            payment.feeAmount
        );
    }

    function refund(bytes32 orderId) external onlyOwner {
        Payment storage payment = payments[orderId];

        require(payment.status == Status.Funded, "Payment not funded");

        payment.status = Status.Refunded;
        claimable[payment.buyer] += payment.amount;

        emit PaymentRefunded(
            orderId,
            payment.buyer,
            payment.amount
        );
    }

    function withdraw() external nonReentrant {
        uint256 amount = claimable[msg.sender];

        require(amount > 0, "Nothing to withdraw");

        claimable[msg.sender] = 0;

        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Withdrawal failed");

        emit Withdrawal(msg.sender, amount);
    }

    function setFeeRecipient(address newRecipient) external onlyOwner {
        require(newRecipient != address(0), "Invalid recipient");

        feeRecipient = newRecipient;

        emit FeeRecipientUpdated(newRecipient);
    }

    function setFeeBps(uint256 newFeeBps) external onlyOwner {
        require(newFeeBps <= MAX_FEE_BPS, "Fee too high");

        feeBps = newFeeBps;

        emit FeeBpsUpdated(newFeeBps);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}

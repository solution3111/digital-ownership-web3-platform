import { expect } from "chai";
import { network } from "hardhat";

describe("MarketplaceEscrow", function () {
  async function deployEscrow() {
    const { ethers } = await network.create();
    const [owner, feeRecipient, buyer, seller, outsider] =
      await ethers.getSigners();

    const escrow = await ethers.deployContract("MarketplaceEscrow", [
      owner.address,
      feeRecipient.address,
      250,
    ]);

    await escrow.waitForDeployment();

    return {
      ethers,
      escrow,
      owner,
      feeRecipient,
      buyer,
      seller,
      outsider,
    };
  }

  it("funds an order", async function () {
    const { ethers, escrow, buyer, seller } = await deployEscrow();

    const orderId = ethers.id("order-1");
    const amount = ethers.parseEther("1");

    await escrow
      .connect(buyer)
      .fund(orderId, seller.address, { value: amount });

    const payment = await escrow.payments(orderId);

    expect(payment.buyer).to.equal(buyer.address);
    expect(payment.seller).to.equal(seller.address);
    expect(payment.amount).to.equal(amount);
    expect(payment.status).to.equal(1n);
  });

  it("releases funds and allocates the platform fee", async function () {
    const { ethers, escrow, feeRecipient, buyer, seller } =
      await deployEscrow();

    const orderId = ethers.id("order-2");
    const amount = ethers.parseEther("1");

    await escrow
      .connect(buyer)
      .fund(orderId, seller.address, { value: amount });

    await escrow.release(orderId);

    const expectedFee = (amount * 250n) / 10000n;
    const expectedSellerAmount = amount - expectedFee;

    expect(await escrow.claimable(seller.address)).to.equal(
      expectedSellerAmount
    );

    expect(await escrow.claimable(feeRecipient.address)).to.equal(
      expectedFee
    );

    const payment = await escrow.payments(orderId);
    expect(payment.status).to.equal(2n);
  });

  it("refunds the buyer", async function () {
    const { ethers, escrow, buyer, seller } = await deployEscrow();

    const orderId = ethers.id("order-3");
    const amount = ethers.parseEther("0.5");

    await escrow
      .connect(buyer)
      .fund(orderId, seller.address, { value: amount });

    await escrow.refund(orderId);

    expect(await escrow.claimable(buyer.address)).to.equal(amount);

    const payment = await escrow.payments(orderId);
    expect(payment.status).to.equal(3n);
  });

  it("prevents a non-owner from releasing funds", async function () {
    const { ethers, escrow, buyer, seller, outsider } =
      await deployEscrow();

    const orderId = ethers.id("order-4");

    await escrow
      .connect(buyer)
      .fund(orderId, seller.address, {
        value: ethers.parseEther("1"),
      });

    await expect(
      escrow.connect(outsider).release(orderId)
    ).to.revert(ethers);
  });
});

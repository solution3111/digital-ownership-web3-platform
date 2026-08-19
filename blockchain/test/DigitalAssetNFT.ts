import { expect } from "chai";
import { network } from "hardhat";

describe("DigitalAssetNFT", function () {
  it("mints an NFT and stores its metadata URI", async function () {
    const { ethers } = await network.create();
    const [owner, recipient] = await ethers.getSigners();

    const nft = await ethers.deployContract("DigitalAssetNFT", [
      owner.address,
    ]);

    await nft.waitForDeployment();

    const uri = "ipfs://QmExampleMetadataHash";

    await nft.mint(recipient.address, uri);

    expect(await nft.ownerOf(1n)).to.equal(recipient.address);
    expect(await nft.tokenURI(1n)).to.equal(uri);
    expect(await nft.totalMinted()).to.equal(1n);
  });

  it("prevents a non-owner from minting", async function () {
    const { ethers } = await network.create();
    const [owner, attacker] = await ethers.getSigners();

    const nft = await ethers.deployContract("DigitalAssetNFT", [
      owner.address,
    ]);

    await nft.waitForDeployment();

    await expect(
      nft
        .connect(attacker)
        .mint(attacker.address, "ipfs://unauthorized")
    ).to.revert(ethers);
  });
});

import { network } from "hardhat";

const { ethers } = await network.create();

const [deployer] = await ethers.getSigners();
const owner = await deployer.getAddress();

console.log("Deploying DigitalAssetNFT...");
console.log("Owner:", owner);

const nft = await ethers.deployContract(
  "DigitalAssetNFT",
  [owner]
);

await nft.waitForDeployment();

const address = await nft.getAddress();

console.log("DigitalAssetNFT deployed successfully");
console.log("Contract address:", address);
console.log("Owner:", owner);

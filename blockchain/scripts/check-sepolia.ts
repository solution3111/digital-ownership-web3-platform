import { network } from "hardhat";

const { ethers } = await network.create();

const [signer] = await ethers.getSigners();
const address = await signer.getAddress();
const balance = await ethers.provider.getBalance(address);

console.log("Deployer:", address);
console.log("Balance:", ethers.formatEther(balance), "ETH");

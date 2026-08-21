import { network } from "hardhat";

const { ethers } = await network.create();

const address = "0x6Dbc52f3C1B47350644fd02cafBc6bBA0d153A7A";

const nft = await ethers.getContractAt("DigitalAssetNFT", address);

console.log("Contract:", address);
console.log("Name:", await nft.name());
console.log("Symbol:", await nft.symbol());
console.log("Owner:", await nft.owner());
console.log("Total minted:", (await nft.totalMinted()).toString());

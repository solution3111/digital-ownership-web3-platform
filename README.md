# Digital Ownership Web3 Platform

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Solidity](https://img.shields.io/badge/Solidity-ERC--721-363636?logo=solidity)](https://soliditylang.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-Ethereum-yellow)](https://hardhat.org/)
[![Ethereum](https://img.shields.io/badge/Ethereum-Sepolia-627EEA?logo=ethereum)](https://ethereum.org/)
[![IPFS](https://img.shields.io/badge/Storage-IPFS-65C2CB?logo=ipfs)](https://ipfs.tech/)
[![Pinata](https://img.shields.io/badge/IPFS-Pinata-F4C430)](https://www.pinata.cloud/)
[![Render](https://img.shields.io/badge/Deployed_on-Render-46E3B7)](https://render.com/)


A full-stack Web3 application for creating, storing, previewing, and minting digital assets as ERC-721 NFTs on Ethereum Sepolia.

The project demonstrates an end-to-end Web3 architecture using **Next.js**, **TypeScript**, **Solidity**, **Hardhat**, **ethers.js**, **MetaMask**, **Pinata/IPFS**, and **Render**.

## Live Demo

- **Frontend:** https://digital-ownership-frontend.onrender.com
- **Backend health:** https://digital-ownership-web3-platform-par.onrender.com/health
- **Network:** Ethereum Sepolia Testnet
- **NFT contract:** `0x6Dbc52f3C1B47350644fd02cafBc6bBA0d153A7A`
- **Contract explorer:** https://sepolia.etherscan.io/address/0x6Dbc52f3C1B47350644fd02cafBc6bBA0d153A7A

> This deployment runs on Sepolia. Sepolia ETH has no monetary value.

## What the Platform Does

The application provides a complete digital-asset minting workflow:

1. Connect an Ethereum wallet with MetaMask.
2. Select an image from the local device.
3. Preview the asset before minting.
4. Upload the image to IPFS through Pinata.
5. Generate ERC-721 compatible metadata.
6. Store the metadata on IPFS.
7. Sign the mint transaction with MetaMask.
8. Mint the NFT on Ethereum Sepolia.
9. Display the token ID, wallet, metadata URI, and transaction hash.
10. Verify the result through IPFS and Etherscan.

## Architecture

```mermaid
flowchart LR
    U[User Browser]
    F[Next.js Frontend]
    A[Next.js API Routes]
    B[Node.js / Express Backend]
    P[Pinata]
    I[(IPFS)]
    M[MetaMask]
    C[DigitalAssetNFT ERC-721]
    S[Ethereum Sepolia]
    E[Etherscan]

    U --> F
    F --> A
    A --> B
    B --> P
    P --> I
    F --> M
    M --> C
    C --> S
    S --> E
    Data Flow
Local image
   ↓
Next.js frontend
   ↓
Signed upload / backend API
   ↓
Pinata
   ↓
IPFS image URI
   ↓
NFT metadata JSON
   ↓
IPFS metadata URI
   ↓
MetaMask signature
   ↓
DigitalAssetNFT.mint(...)
   ↓
Ethereum Sepolia
   ↓
Token ID + transaction hash
Technology Stack
Layer	Technology
Frontend	Next.js, React, TypeScript, Tailwind CSS
Wallet	MetaMask
Web3 client	ethers.js
Smart contracts	Solidity
Contract framework	Hardhat
Contract libraries	OpenZeppelin
Token standard	ERC-721
Storage	IPFS
IPFS provider	Pinata
Backend	Node.js, Express, TypeScript
Blockchain	Ethereum Sepolia
Explorer	Etherscan
Hosting	Render
Source control	GitHub
Smart Contract

The NFT contract is implemented in:

blockchain/contracts/DigitalAssetNFT.sol

It is based on OpenZeppelin ERC-721 components and provides:

ERC-721 ownership
Token URI storage
Incremental token IDs
Owner-controlled minting
Mint event emission
Total minted counter
Token Information
Name:    Digital Ownership Asset
Symbol:  DOA
Network: Ethereum Sepolia
Deployed Contract
0x6Dbc52f3C1B47350644fd02cafBc6bBA0d153A7A

The current test deployment uses an owner-controlled minting model. A production deployment could extend this with role-based minting, payments, allowlists, or marketplace logic.

IPFS and Pinata

Digital assets are stored independently from the blockchain.

The application stores:

the original NFT image on IPFS;
the ERC-721 metadata JSON on IPFS.

A typical metadata document looks like:

{
  "name": "Digital Ownership Asset",
  "description": "Digital asset created with the Digital Ownership Web3 Platform.",
  "image": "ipfs://IMAGE_CID",
  "attributes": [
    {
      "trait_type": "Platform",
      "value": "Digital Ownership"
    },
    {
      "trait_type": "Network",
      "value": "Sepolia"
    }
  ]
}

Pinata credentials remain server-side and are not exposed in the browser.

MetaMask Integration

MetaMask is used for:

wallet connection;
account discovery;
Sepolia network interaction;
transaction signing;
mint confirmation.

The user signs the blockchain transaction directly in MetaMask. Private keys are never handled by the frontend or backend.

Frontend

The frontend is located in:

frontend/

Important components include:

frontend/src/app/page.tsx
frontend/src/app/api/metadata/route.ts
frontend/src/app/api/upload-url/route.ts
frontend/src/lib/digitalAsset.ts

The UI includes:

wallet connection;
asset name and description;
local image selector;
automatic IPFS upload;
NFT preview card;
mint status;
token ID;
metadata URI;
transaction hash;
IPFS verification link;
Etherscan verification link.
Backend

The backend is located in:

backend/

Primary responsibilities:

Pinata authentication;
IPFS metadata uploads;
signed upload support;
API responses;
health monitoring.

Health endpoint:

GET /health

Example response:

{
  "ok": true,
  "service": "digital-ownership-backend"
}
Project Structure
digital-ownership-web3-platform/
├── blockchain/
│   ├── contracts/
│   │   └── DigitalAssetNFT.sol
│   ├── scripts/
│   │   ├── check-nft.ts
│   │   ├── check-sepolia.ts
│   │   └── deploy-nft.ts
│   ├── test/
│   ├── hardhat.config.ts
│   └── package.json
│
├── backend/
│   ├── src/
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/
│   │   │   │   ├── metadata/
│   │   │   │   │   └── route.ts
│   │   │   │   └── upload-url/
│   │   │   │       └── route.ts
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   └── lib/
│   │       └── digitalAsset.ts
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
Local Development
Requirements
Node.js
npm
Git
MetaMask
Sepolia RPC endpoint
Sepolia test ETH
Pinata account
Blockchain
cd blockchain
npm install
npx hardhat compile

Check the Sepolia deployer:

npx hardhat run scripts/check-sepolia.ts --network sepolia

Deploy:

npx hardhat run scripts/deploy-nft.ts --network sepolia
Backend
cd backend
npm install
npm start
Frontend
cd frontend
npm install
npm run dev

Production build:

npm run build
Environment Variables

Secrets must never be committed to Git.

Typical backend configuration:

PINATA_JWT=your_pinata_jwt
PINATA_GATEWAY=your_pinata_gateway

Frontend deployment configuration:

BACKEND_URL=https://your-backend.example.com

The blockchain deployment account and RPC URL should be stored using secure environment variables or Hardhat's encrypted keystore.

Security Model

The architecture separates public browser operations from sensitive server operations.

Browser

Handles:

wallet connection;
local file selection;
preview;
transaction preparation;
MetaMask signing.
Backend

Handles:

Pinata credentials;
controlled IPFS operations;
metadata upload;
signed upload generation.
Blockchain

Provides:

immutable token ownership;
transaction history;
token IDs;
public verification.

No production private key should ever be exposed in frontend source code.

Verification

Each minted NFT can be independently verified through three layers:

Blockchain ownership
        +
IPFS metadata
        +
IPFS asset storage

The application exposes direct links to:

metadata on IPFS;
the mint transaction on Sepolia Etherscan.
Current Features
 MetaMask wallet connection
 Sepolia network support
 ERC-721 smart contract
 Hardhat deployment workflow
 Local image selection
 NFT image preview
 Image upload to IPFS
 Metadata generation
 Metadata upload to IPFS
 MetaMask transaction signing
 NFT minting on Sepolia
 Token ID display
 Transaction hash display
 IPFS verification link
 Etherscan verification link
 Public frontend deployment
 Public backend deployment
Roadmap

Potential next steps:

Mainnet deployment
Multi-chain support
NFT ownership dashboard
NFT collection explorer
ERC-1155 support
Transfer interface
Marketplace integration
Role-based minting
Wallet activity history
Database indexing
Automated contract verification
CI/CD
Automated tests
Monitoring and observability
Use Cases

This architecture can be adapted for:

digital certificates;
intellectual property records;
collectibles;
art and media;
digital licensing;
membership tokens;
product authenticity;
on-chain credentials;
tokenized real-world assets;
Web3 commerce.
Engineering Scope Demonstrated

This project demonstrates practical implementation of:

full-stack Web3 architecture;
Solidity smart contract development;
ERC-721 standards;
Hardhat workflows;
ethers.js integration;
MetaMask transaction signing;
decentralized IPFS storage;
Pinata API integration;
Next.js server routes;
TypeScript frontend and backend development;
REST APIs;
cloud deployment on Render;
blockchain transaction verification.
Disclaimer

This project currently runs on Ethereum Sepolia for development and demonstration purposes.

Sepolia ETH is test currency and has no monetary value.

License

This repository is provided as a Web3 engineering and demonstration project.
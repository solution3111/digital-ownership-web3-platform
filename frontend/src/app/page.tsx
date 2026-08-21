"use client";

import { useState } from "react";
import { BrowserProvider, Contract } from "ethers";
import {
  DIGITAL_ASSET_ADDRESS,
  DIGITAL_ASSET_ABI,
} from "@/lib/digitalAsset";

declare global {
  interface Window {
    ethereum?: {
      request: (args: {
        method: string;
        params?: unknown[];
      }) => Promise<unknown>;
    };
  }
}

export default function Home() {
  const [account, setAccount] = useState("");
  const [network, setNetwork] = useState("");
  const [name, setName] = useState("Digital Ownership Asset");
  const [description, setDescription] = useState(
    "Digital asset created with the Digital Ownership Web3 Platform."
  );
  const [image, setImage] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [metadataURI, setMetadataURI] = useState("");
  const [tokenId, setTokenId] = useState("");
  const [txHash, setTxHash] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function handleImageUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      setStatus("Please select a valid image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setStatus("Image must be smaller than 10 MB.");
      return;
    }

    try {
      setUploadingImage(true);
      setStatus("Uploading image to IPFS...");

      setImagePreview(URL.createObjectURL(file));

      const signedResponse = await fetch("/api/upload-url", {
        method: "POST",
      });

      const signedData = await signedResponse.json();

      if (!signedResponse.ok || !signedData?.url) {
        throw new Error(
          signedData?.error || "Unable to create Pinata upload URL"
        );
      }

      const formData = new FormData();
      formData.append("network", "public");
      formData.append("file", file);

      const uploadResponse = await fetch(signedData.url, {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(
          uploadData?.error ||
            uploadData?.message ||
            "Image upload failed"
        );
      }

      const cid = uploadData?.data?.cid || uploadData?.cid;

      if (!cid) {
        throw new Error("Pinata did not return an image CID");
      }

      const imageURI = `ipfs://${cid}`;

      setImage(imageURI);
      setStatus("Image stored on IPFS. Ready to mint.");
    } catch (error) {
      console.error(error);
      setStatus(
        error instanceof Error
          ? error.message
          : "Unable to upload image"
      );
    } finally {
      setUploadingImage(false);
    }
  }



  async function connectWallet() {
    if (!window.ethereum) {
      setStatus("MetaMask was not detected.");
      return;
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);

      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const currentNetwork = await provider.getNetwork();

      setAccount(address);
      setNetwork(
        currentNetwork.chainId.toString() === "11155111"
          ? "sepolia"
          : `chain ${currentNetwork.chainId.toString()}`
      );

      if (currentNetwork.chainId.toString() !== "11155111") {
        setStatus("Please switch MetaMask to Sepolia.");
      } else {
        setStatus("Wallet connected.");
      }
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Wallet connection failed."
      );
    }
  }

  async function createMetadataAndMint() {
    if (!window.ethereum) {
      setStatus("MetaMask was not detected.");
      return;
    }

    if (!name.trim()) {
      setStatus("Enter an asset name.");
      return;
    }

    setBusy(true);
    setTokenId("");
    setTxHash("");

    try {
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();
      const currentNetwork = await provider.getNetwork();

      if (currentNetwork.chainId.toString() !== "11155111") {
        throw new Error("MetaMask must be connected to Sepolia.");
      }

      setAccount(signerAddress);
      setNetwork("sepolia");

      setStatus("Uploading metadata to IPFS...");

      const metadataResponse = await fetch("/api/metadata", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          image: image || undefined,
          attributes: [
            {
              trait_type: "Platform",
              value: "Digital Ownership",
            },
            {
              trait_type: "Network",
              value: "Sepolia",
            },
          ],
        }),
      });

      const metadata = await metadataResponse.json();

      if (!metadataResponse.ok || !metadata.ok || !metadata.uri) {
        throw new Error(metadata.error || "IPFS metadata upload failed.");
      }

      setMetadataURI(metadata.uri);
      setStatus("Metadata stored on IPFS. Confirm the mint in MetaMask...");

      const contract = new Contract(
        DIGITAL_ASSET_ADDRESS,
        DIGITAL_ASSET_ABI,
        signer
      );

      const tx = await contract.mint(signerAddress, metadata.uri);

      setTxHash(tx.hash);
      setStatus("Transaction submitted. Waiting for Sepolia confirmation...");

      await tx.wait();

      const total = await contract.totalMinted();

      setTokenId(total.toString());
      setStatus("NFT minted successfully on Sepolia.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Mint transaction failed."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#090909] text-zinc-100">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <header className="flex items-center justify-between border-b border-zinc-800 pb-8">
          <div>
            <h1 className="text-2xl font-semibold">Digital Ownership</h1>
            <p className="mt-1 text-sm text-zinc-500">
              Web3 Digital Asset Platform
            </p>
          </div>

          <button
            onClick={connectWallet}
            className="rounded-xl bg-zinc-100 px-5 py-3 font-medium text-zinc-950"
          >
            {account
              ? `${account.slice(0, 6)}...${account.slice(-4)}`
              : "Connect Wallet"}
          </button>
        </header>

        <section className="py-16">
          <p className="mb-5 text-sm font-semibold tracking-[0.22em] text-zinc-500">
            DIGITAL OWNERSHIP INFRASTRUCTURE
          </p>

          <h2 className="max-w-4xl text-5xl font-semibold leading-tight md:text-6xl">
            Mint, store and manage digital assets on-chain.
          </h2>

          <p className="mt-7 max-w-3xl text-lg leading-8 text-zinc-400">
            Secure NFT minting, IPFS metadata storage and blockchain-based
            ownership from one Web3 platform.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-7">
            <h3 className="text-xl font-semibold">Create Digital Asset</h3>

            <label className="mt-6 block text-sm text-zinc-400">
              Asset name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 outline-none"
            />

            <label className="mt-5 block text-sm text-zinc-400">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 outline-none"
            />

            
              <div className="space-y-3">
                <label className="block text-sm text-zinc-400">
                  NFT Image
                </label>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/gif,image/webp"
                  disabled={uploadingImage || busy}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      void handleImageUpload(file);
                    }
                  }}
                  className="block w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-300 file:mr-4 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-4 file:py-2 file:font-medium file:text-zinc-950"
                />

                {uploadingImage && (
                  <p className="text-sm text-zinc-400">
                    Uploading image to IPFS...
                  </p>
                )}

                {imagePreview && (
                  <div className="overflow-hidden rounded-xl border border-zinc-800">
                    <img
                      src={imagePreview}
                      alt="NFT preview"
                      className="max-h-72 w-full object-contain"
                    />
                  </div>
                )}

                {image && (
                  <p className="break-all text-xs text-zinc-500">
                    {image}
                  </p>
                )}
              </div>

<label className="mt-5 block text-sm text-zinc-400">
              Image IPFS URI (optional)
            </label>
            <input
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="ipfs://..."
              className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 outline-none"
            />

            <button
              onClick={createMetadataAndMint}
              disabled={busy}
              className="mt-7 w-full rounded-xl bg-zinc-100 px-5 py-4 font-semibold text-zinc-950 disabled:opacity-50"
            >
              {busy ? "Processing..." : "Store on IPFS & Mint NFT"}
            </button>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-7">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl font-semibold">NFT Preview</h3>

              <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs text-zinc-300">
                Sepolia Testnet
              </span>
            </div>

            {imagePreview ? (
              <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
                <img
                  src={imagePreview}
                  alt={name || "NFT preview"}
                  className="max-h-80 w-full object-contain"
                />
              </div>
            ) : (
              <div className="mt-6 flex h-48 items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900 text-sm text-zinc-500">
                Select an image to preview your NFT
              </div>
            )}

            <div className="mt-6">
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                Digital Ownership Asset
              </p>

              <h4 className="mt-2 text-2xl font-semibold">
                {name || "Untitled Asset"}
              </h4>

              {description && (
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  {description}
                </p>
              )}
            </div>

            <div className="mt-7 grid gap-5 text-sm">
              <div>
                <p className="text-zinc-500">Token ID</p>
                <p className="mt-1 font-medium">
                  {tokenId || "Not minted yet"}
                </p>
              </div>

              <div>
                <p className="text-zinc-500">Network</p>
                <p className="mt-1 font-medium">Sepolia</p>
              </div>

              <div>
                <p className="text-zinc-500">Wallet</p>
                <p className="mt-1 break-all">
                  {account || "Not connected"}
                </p>
              </div>

              <div>
                <p className="text-zinc-500">Metadata URI</p>
                <p className="mt-1 break-all">
                  {metadataURI || "Not created yet"}
                </p>
              </div>

              <div>
                <p className="text-zinc-500">Transaction</p>
                <p className="mt-1 break-all">
                  {txHash || "Not submitted yet"}
                </p>
              </div>
            </div>

            {(metadataURI || txHash) && (
              <div className="mt-7 flex flex-wrap gap-3">
                {metadataURI && (
                  <a
                    href={`https://cyan-absolute-guineafowl-752.mypinata.cloud/ipfs/${metadataURI.replace("ipfs://", "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-zinc-700 px-4 py-2 text-sm transition hover:bg-zinc-800"
                  >
                    View Metadata on IPFS ↗
                  </a>
                )}

                {txHash && (
                  <a
                    href={`https://sepolia.etherscan.io/tx/${txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-zinc-700 px-4 py-2 text-sm transition hover:bg-zinc-800"
                  >
                    View Transaction on Etherscan ↗
                  </a>
                )}
              </div>
            )}

            {status && (
              <div className="mt-7 rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-sm">
                {status}
              </div>
            )}
          </div>
        </section>

        <footer className="mt-16 border-t border-zinc-800 pt-7 text-sm text-zinc-500">
          Digital Ownership Web3 Platform · Sepolia Testnet
        </footer>
      </div>
    </main>
  );
}

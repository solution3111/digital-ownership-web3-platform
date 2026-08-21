export const DIGITAL_ASSET_ADDRESS =
  "0x6Dbc52f3C1B47350644fd02cafBc6bBA0d153A7A";

export const DIGITAL_ASSET_ABI = [
  "function mint(address recipient, string metadataURI) external returns (uint256 tokenId)",
  "function totalMinted() external view returns (uint256)",
  "function tokenURI(uint256 tokenId) external view returns (string)",
  "function owner() external view returns (address)",
  "function name() external view returns (string)",
  "function symbol() external view returns (string)"
] as const;

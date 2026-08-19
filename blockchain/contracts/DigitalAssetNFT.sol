// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Ownable2Step, Ownable} from "@openzeppelin/contracts/access/Ownable2Step.sol";

contract DigitalAssetNFT is ERC721URIStorage, Ownable2Step {
    uint256 private _nextTokenId;

    event DigitalAssetMinted(
        uint256 indexed tokenId,
        address indexed creator,
        address indexed recipient,
        string metadataURI
    );

    constructor(address initialOwner)
        ERC721("Digital Ownership Asset", "DOA")
        Ownable(initialOwner)
    {}

    function mint(
        address recipient,
        string calldata metadataURI
    ) external onlyOwner returns (uint256 tokenId) {
        require(recipient != address(0), "Invalid recipient");
        require(bytes(metadataURI).length > 0, "Empty metadata URI");

        tokenId = ++_nextTokenId;

        _safeMint(recipient, tokenId);
        _setTokenURI(tokenId, metadataURI);

        emit DigitalAssetMinted(
            tokenId,
            msg.sender,
            recipient,
            metadataURI
        );
    }

    function totalMinted() external view returns (uint256) {
        return _nextTokenId;
    }
}

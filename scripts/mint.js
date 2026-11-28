import hre from "hardhat";
import { validateTokenUri } from "./validation.js";

async function main() {
  const expectedChainId = Number(process.env.SWTR_CHAIN_ID || 1291);
  if (!Number.isSafeInteger(expectedChainId) || expectedChainId <= 0) {
    throw new Error("SWTR_CHAIN_ID must be a positive safe integer.");
  }
  const { ethers } = await hre.network.create();
  const network = await ethers.provider.getNetwork();
  if (network.chainId !== BigInt(expectedChainId)) {
    throw new Error(`Refusing mint: connected chain ${network.chainId} does not match expected chain ${expectedChainId}.`);
  }
  const address = process.env.NFT_ADDRESS;
  if (!address || !ethers.isAddress(address)) {
    throw new Error("NFT_ADDRESS must be a valid contract address");
  }

  const [signer] = await ethers.getSigners();
  if (!signer) throw new Error("PRIVATE_KEY must configure a funded signer");

  const recipient = process.env.RECIPIENT || signer.address;
  if (!ethers.isAddress(recipient) || recipient.toLowerCase() === ethers.ZeroAddress.toLowerCase()) {
    throw new Error("RECIPIENT must be a valid non-zero address");
  }

  const tokenUri = validateTokenUri(process.env.TOKEN_URI);

  const nft = await ethers.getContractAt("SamAlphaNFT", address, signer);
  const owner = await nft.owner();
  if (owner.toLowerCase() !== signer.address.toLowerCase()) {
    throw new Error(`Connected signer ${signer.address} is not NFT owner ${owner}`);
  }

  const tx = await nft.mint(recipient, tokenUri);
  console.log("Transaction:", tx.hash);
  const receipt = await tx.wait();
  if (!receipt || receipt.status !== 1) {
    throw new Error("Mint transaction was not confirmed successfully");
  }
  console.log("Minted in block:", receipt.blockNumber);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

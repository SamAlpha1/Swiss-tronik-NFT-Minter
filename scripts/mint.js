import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.create();
  const address = process.env.NFT_ADDRESS;
  if (!address || !ethers.isAddress(address)) {
    throw new Error("NFT_ADDRESS must be a valid contract address");
  }

  const [signer] = await ethers.getSigners();
  if (!signer) throw new Error("PRIVATE_KEY must configure a funded signer");

  const recipient = process.env.RECIPIENT || signer.address;
  if (!ethers.isAddress(recipient) || recipient === ethers.ZeroAddress) {
    throw new Error("RECIPIENT must be a valid non-zero address");
  }

  const tokenUri = process.env.TOKEN_URI?.trim();
  if (!tokenUri) throw new Error("TOKEN_URI is required");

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

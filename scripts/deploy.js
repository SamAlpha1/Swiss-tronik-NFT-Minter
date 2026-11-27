import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.create();
  const expectedChainId = Number(process.env.SWTR_CHAIN_ID || 1291);
  const network = await ethers.provider.getNetwork();
  if (network.chainId !== BigInt(expectedChainId)) {
    throw new Error(`Refusing deployment: connected chain ${network.chainId} does not match expected chain ${expectedChainId}`);
  }
  if (!process.env.PRIVATE_KEY) {
    throw new Error("PRIVATE_KEY is required for NFT deployment");
  }
  const name = process.env.NFT_NAME || "SamAlpha NFT";
  const symbol = process.env.NFT_SYMBOL || "SAM";
  const Factory = await ethers.getContractFactory("SamAlphaNFT");
  const nft = await Factory.deploy(name, symbol);
  await nft.waitForDeployment();
  console.log("NFT contract:", await nft.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

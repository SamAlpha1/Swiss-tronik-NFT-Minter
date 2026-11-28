import hre from "hardhat";

async function main() {
  const rpcUrl = process.env.SWTR_RPC_URL || "https://json-rpc.testnet.swisstronik.com/";
  let parsedRpcUrl;
  try {
    parsedRpcUrl = new URL(rpcUrl);
  } catch {
    throw new Error("SWTR_RPC_URL must be a valid absolute HTTP(S) URL.");
  }
  if (!["http:", "https:"].includes(parsedRpcUrl.protocol) || !parsedRpcUrl.hostname
      || parsedRpcUrl.username || parsedRpcUrl.password || parsedRpcUrl.hash) {
    throw new Error("SWTR_RPC_URL must use HTTP(S), include a hostname, and omit credentials and fragments.");
  }
  const expectedChainId = Number(process.env.SWTR_CHAIN_ID || 1291);
  if (!Number.isSafeInteger(expectedChainId) || expectedChainId <= 0) {
    throw new Error("SWTR_CHAIN_ID must be a positive safe integer.");
  }
  if (!/^0x[a-fA-F0-9]{64}$/.test(process.env.PRIVATE_KEY || "")) {
    throw new Error("PRIVATE_KEY must be a 32-byte 0x-prefixed hexadecimal key.");
  }
  const { ethers } = await hre.network.create();
  const network = await ethers.provider.getNetwork();
  if (network.chainId !== BigInt(expectedChainId)) {
    throw new Error(`Refusing deployment: connected chain ${network.chainId} does not match expected chain ${expectedChainId}`);
  }
  const name = process.env.NFT_NAME || "SamAlpha NFT";
  const symbol = process.env.NFT_SYMBOL || "SAM";
  if (!name.trim() || !symbol.trim()) {
    throw new Error("NFT_NAME and NFT_SYMBOL must not be empty or whitespace-only.");
  }
  const Factory = await ethers.getContractFactory("SamAlphaNFT");
  const nft = await Factory.deploy(name, symbol);
  await nft.waitForDeployment();
  console.log("NFT contract:", await nft.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

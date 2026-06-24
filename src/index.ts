/**
 * evm-watcher-ts — read-only Ethereum on-chain reader in TypeScript + Node.js
 * using ethers v6. ERC-20 metadata & balances, native ETH, recent Transfer
 * events, and gas. No keys, no signing. Mirrors the Python toolkit, in TS.
 *
 *   npm run dev -- token   0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48
 *   npm run dev -- balance <token> <holder>
 *   npm run dev -- eth     <address>
 *   npm run dev -- transfers <token> [blocks]
 *   npm run dev -- gas
 */
import { ethers } from "ethers";

const RPC = process.env.ETH_RPC ?? "https://ethereum-rpc.publicnode.com";
const provider = new ethers.JsonRpcProvider(RPC);

const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
];

async function tokenInfo(addr: string) {
  const c = new ethers.Contract(addr, ERC20_ABI, provider);
  const [name, symbol, decimals, supply] = await Promise.all([
    c.name(), c.symbol(), c.decimals(), c.totalSupply(),
  ]);
  return {
    address: ethers.getAddress(addr),
    name, symbol,
    decimals: Number(decimals),
    totalSupply: ethers.formatUnits(supply, decimals),
  };
}

async function tokenBalance(token: string, holder: string) {
  const c = new ethers.Contract(token, ERC20_ABI, provider);
  const [dec, sym, raw] = await Promise.all([c.decimals(), c.symbol(), c.balanceOf(holder)]);
  return { symbol: sym, balance: ethers.formatUnits(raw, dec), raw: raw.toString() };
}

async function ethBalance(addr: string) {
  const wei = await provider.getBalance(addr);
  return { address: ethers.getAddress(addr), eth: ethers.formatEther(wei), wei: wei.toString() };
}

async function recentTransfers(token: string, blocks = 500, limit = 15) {
  const c = new ethers.Contract(token, ERC20_ABI, provider);
  const dec = await c.decimals();
  const latest = await provider.getBlockNumber();
  const logs = await c.queryFilter(c.filters.Transfer(), latest - blocks, latest);
  return {
    scannedBlocks: blocks,
    found: logs.length,
    showing: logs.slice(-limit).map((l: any) => ({
      block: l.blockNumber,
      from: l.args[0],
      to: l.args[1],
      amount: ethers.formatUnits(l.args[2], dec),
    })),
  };
}

async function gas() {
  const fee = await provider.getFeeData();
  return {
    block: await provider.getBlockNumber(),
    gasPriceGwei: fee.gasPrice ? ethers.formatUnits(fee.gasPrice, "gwei") : null,
    maxFeeGwei: fee.maxFeePerGas ? ethers.formatUnits(fee.maxFeePerGas, "gwei") : null,
  };
}

async function main() {
  const [cmd, ...a] = process.argv.slice(2);
  let res: unknown;
  switch (cmd) {
    case "token":     res = await tokenInfo(a[0]); break;
    case "balance":   res = await tokenBalance(a[0], a[1]); break;
    case "eth":       res = await ethBalance(a[0]); break;
    case "transfers": res = await recentTransfers(a[0], a[1] ? Number(a[1]) : 500); break;
    case "gas":       res = await gas(); break;
    default:
      console.log("commands: token <addr> | balance <token> <holder> | eth <addr> | transfers <token> [blocks] | gas");
      process.exit(1);
  }
  console.log(JSON.stringify(res, null, 2));
}

main().catch((e) => { console.error("error:", e.message); process.exit(1); });

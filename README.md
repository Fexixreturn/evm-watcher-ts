# evm-watcher-ts

Read-only Ethereum on-chain reader in **TypeScript + Node.js** using
[`ethers` v6](https://docs.ethers.org/v6/) — ERC-20 metadata & balances, native
ETH balance, recent `Transfer` events, and gas. No private keys, no signing.

A TypeScript counterpart to the Python `web3-onchain-toolkit`: same building
blocks (trackers, dashboards, alerting), in the Node/TS stack.

## Install & build

```bash
npm install
npm run build      # tsc -> dist/
```

## Run

```bash
# ERC-20 info (USDC)
npm run dev -- token 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48

# token balance of a holder
npm run dev -- balance <token> <holder>

# native ETH balance
npm run dev -- eth <address>

# recent Transfer events
npm run dev -- transfers <token> 500

# gas
npm run dev -- gas
```

Point at another endpoint with the `ETH_RPC` env var.

## Sample output

```jsonc
// npm run dev -- token 0xA0b8...eB48
{
  "address": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "name": "USD Coin",
  "symbol": "USDC",
  "decimals": 6,
  "totalSupply": "51384749529.180162"
}
```

## Stack

TypeScript (strict), Node.js, ethers v6, `tsc` build to `dist/`. Read-only and
safe to run anywhere.

MIT licensed.

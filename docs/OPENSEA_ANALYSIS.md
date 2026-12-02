# OpenSea analysis and Terrastra product strategy

_Prepared 2026-12-01. Sources: opensea.io (/, /collections, /rankings, /learn), docs.opensea.io (overview, fees, creator-fee enforcement), redswan.us.com, terracity.vercel.app and backgammon-iota-gules.vercel.app. Points marked **(gk)** come from general knowledge of OpenSea rather than the pages fetched today._

---

## 1. What OpenSea is today

OpenSea (Ozone Networks, founded 2017) is no longer just an NFT marketplace. It is a **multi-chain trading terminal** for NFTs, fungible tokens, perpetuals and graded trading cards, with a mobile app and an agent/API platform.

| Area | What we observed |
|---|---|
| **Top navigation** | Explore: Collections, Tokens, Perps, Trading Cards. Social: Feed, Activity. More: Drops, Rewards, Tools, Studio. Right side: Search, **Sign in** (not a bare "Connect wallet"), holdings. |
| **Chains** | Over 26 chains (Ethereum, Base, Solana for tokens only, Arbitrum, Polygon, Ronin, Flow, Zora and others). **Tezos is not supported.** |
| **Categories** | Art, Gaming, PFPs, Photography, Music, Memberships, Domain Names, Virtual Worlds, Sports, Physical Collectibles, Agents and Liquidity Positions. **There is no real-estate category.** |
| **Collections list** | Dense table, not cards. Tabs: Trending, Top, PFP Wearers, Watchlist. Timeframes from 1m to 30d. Columns: floor, 1d change, top offer, volume, sales, owners, supply and a 7d sparkline. Filters: chain, category, floor range, top-offer range, verified, and metadata storage (fully on-chain, decentralized, centralized). |
| **Collection page (gk)** | Banner and avatar, a stats band (floor, top offer, volume, owners, listed %), and tabs for Items, Activity, Analytics and About. Trait filters with counts, sweep (buy the N cheapest), and density toggle. |
| **Item page (gk)** | Large media on the left. Traits with rarity, price history chart, listings, offers and activity. Buy now, Add to cart, Make offer. |
| **Trading primitives** | Seaport protocol. Listings, item offers, **collection offers**, **trait offers**, bulk listing, cart checkout and **cross-chain sweep**. Offers are made in WETH. |
| **Fees** | Docs example: 2.5% OpenSea fee (required) plus a creator fee set per collection (5% in the example, optional). Creator earnings are **enforced only if the collection opts in**, using ERC721-C/1155-C transfer validators. |
| **Creator tools** | Studio for deploying collections and running drops (SeaDrop), with allowlists and per-wallet limits. |
| **Platform** | Public API with an SDK, real-time event stream, MCP server and agent skills, swap and OHLCV endpoints, and portfolio P&L. |
| **Engagement** | Rewards/XP programme, Feed, and a Learn centre with guides. |

### 1.1 OpenSea's strengths, which we should match

1. **Information density.** Traders live in the collections table and the item grid. Sorting, timeframes and sparklines are standard features, not extras.
2. **Fast checkout.** A cart, sweep and one-click "Buy floor" remove friction for repeat buyers.
3. **Market depth signals.** Floor, top offer, listed %, owners % and the listing distribution show liquidity at a glance.
4. **Trust signals.** Verified badges, contract address, metadata storage type and creator earnings are visible on every page.
5. **Drops.** A countdown, mint progress and per-wallet limits create launch moments.

### 1.2 OpenSea's weaknesses, which are our opening

1. **No Tezos.** Tezos collectors currently use objkt.com, fxhash and others. None of them focus on **real-world assets** or **games**.
2. **Generic for every asset.** A property interest, a dice skin and a 1/1 artwork all get the same card. OpenSea shows no yield, no utility, and nothing about compliance.
3. **Weak royalty guarantees.** Creator fees are optional unless a collection opts in to special token standards. Artists and game studios notice this.
4. **High fees and costs.** There is a 2.5% platform fee, and gas on Ethereum L1 can cost more than a cheap game item is worth.
5. **Hard to grasp at first.** Perps, tokens, swaps and trading cards make it a speculation-first experience that intimidates newcomers.
6. **No compliance layer.** It cannot list securities-like assets, such as tokenized real estate, that need KYC-gated transfers.

---

## 2. The ecosystem Terrastra must serve

| Project | Status | What it means for the marketplace |
|---|---|---|
| **TERRACITY / Terra Ledger** (terracity.vercel.app) | Live site. Each property sits in a Delaware SPV, units are FA2 tokens on Tezos, and transfers are KYC-gated. Its own copy describes a marketplace as "in development". | **This is the marketplace that copy refers to.** Property lots must show valuation, target yield, unit price, distributions and documents, and require verification before purchase. |
| **Liquen Arena** (backgammon-iota-gules.vercel.app) | Backgammon and chess are live. Sign-in is wallet-based, and token play is planned (18+, where permitted). | Game items must say **where they can be used**, and the same wallet must work in both places. Season passes and cosmetics come first. Wagering items stay off the marketplace until legal sign-off. |
| **RedSwan** (redswan.us.com) | Institutional real-estate tokenization for accredited investors, through a broker-dealer. | Sets the compliance tone. ⚠️ **Note:** RedSwan's public site currently names **Hedera and Stellar**, not Tezos. Before launch, we need to agree on whether Terrastra's real-estate rail is Tezos-only (TERRACITY) or will bridge RedSwan offerings later. |

---

## 3. Terrastra positioning

> **"Own the city, the game and the gallery."** One Tezos marketplace for assets that **pay** (property), **play** (game items) and **last** (art).

| | OpenSea | Terrastra |
|---|---|---|
| Chain | Over 26 EVM and other chains | **Tezos only**: FA2, TZIP-12/16/21, final in ~15 s, fees of a fraction of a cent |
| Marketplace fee | 2.5% | **1.5%** (demo assumption, to be validated) |
| Creator royalties | Optional unless opted in | **Enforced** by the marketplace contract on every Terrastra sale |
| Real estate | Not supported | First-class category: yield, valuation, SPV, documents and a **KYC transfer allowlist** (TZIP-15 style) |
| Game items | Generic "Gaming" category | **"Playable in Liquen Arena"** badge, a utility description, and the wallet is the game inventory |
| Identity | Sign in per site | **One Tezos address** across TERRACITY, Liquen Arena and Terrastra |
| Look and feel | Neutral and dark, trader-first | Warm "terra" palette, editorial display type, three colour-coded pillars (sand for estate, violet for games, terra for art) and light/dark themes |

---

## 4. What the demo implements

| OpenSea pattern | Terrastra demo |
|---|---|
| Homepage hero and featured carousel | Stacked 3-card showcase (one card per pillar), headline and live market stats |
| Live activity | Scrolling live-sales ticker |
| Categories | Three pillar tiles with 24h volume per pillar |
| Trending / Top table | Trending/Top toggle, category chips, 1h/1d/7d/30d timeframes and sparklines |
| Collections explorer | Sortable table with watchlist stars, verified-only filter and floor range; an Items grid view with filters |
| Collection page | Banner, stats band, **property panel** (valuation, yield, occupancy, funding progress, compliance) or **game utility panel**, trait filters with counts, **sweep slider**, Activity, Analytics (floor chart, volume, listing distribution) and About |
| Item page | Media with fullscreen view, traits with rarity, price box, Buy now / cart / Make offer / List for sale / Cancel listing, **property economics** (estimated rent per year for this lot), price history, offers, details and more from the collection |
| Cart and checkout | Multi-item cart across categories, fee breakdown, wallet signature steps and operation hash |
| — (no OpenSea equivalent) | **KYC gate**: buying a property lot requires one-time investor verification, which adds the address to the token's transfer allowlist |
| Drops | Live mints with a quantity stepper and progress bar, upcoming drops with countdowns and reminders |
| Studio / Create | 4-step wizard for an artwork, a game asset or a **property tokenization** (SPV, valuation, units, yield, then issuer review) |
| Profile | Portfolio value, **estimated annual rent**, and tabs for Collected, Created, Offers, Favorites and Watchlist |
| Global search | Collections and items search with "/" shortcut |
| Wallets | Temple, Kukai, Umami and Beacon (simulated) |

All artwork is **generated SVG** (building elevations, dice, boards, chess pieces, passes and abstract art), so the demo has no image licensing issues and works offline.

---

## 5. Path from demo to production

### 5.1 Smart contracts (SmartPy or LIGO)
- **Marketplace contract:** listings, offers, collection and trait offers, batch buys (cart and sweep). Royalties are read from TZIP-21 `royalties` metadata and paid on every sale. The marketplace fee goes to a treasury.
- **Offers in tez:** either escrowed tez or a signed-permit pattern. Decide which early, because it affects UX.
- **Property token:** FA2 with a **transfer hook / allowlist** (TZIP-15 transferlist or a custom permission set) maintained by the issuer and the KYC provider. Distributions are paid by contract call (tez or a stablecoin such as USDtz).
- **Game items:** standard FA2 multi-asset tokens. Liquen Arena reads balances through an indexer.
- An audit is required before mainnet.

### 5.2 Off-chain
- **Indexer:** TzKT API plus a DipDup indexer for marketplace events (floor, volume, activity, owners).
- **Wallets:** Taquito with `@taquito/beacon-wallet` (TZIP-10). Use sign-in-with-Tezos message signing for sessions.
- **Storage:** IPFS pinning (Pinata or web3.storage) and TZIP-21 metadata.
- **KYC:** a regulated provider. Only an allowlist flag goes on-chain, and no personal data.
- **Frontend:** this Next.js app. Replace `lib/data.ts` with API calls; the components stay the same.

### 5.3 Compliance and legal (blocking for real estate)
- Property interests are probably **securities**. Who is the broker-dealer or transfer agent for secondary trades? RedSwan Markets LLC is a candidate, but RedSwan currently uses other chains.
- Decide on jurisdiction and accreditation rules, and on lock-ups (the demo shows "Lock-up" as a lot trait).
- Game token play is 18+ and permitted only in some jurisdictions, matching Liquen Arena's own copy.

### 5.4 Suggested phases
1. **MVP (art and game items):** marketplace contract, mint and list, cart, offers and Liquen Arena inventory. No securities risk.
2. **Real estate (private beta):** allowlisted FA2, KYC flow, document vault and distributions dashboard.
3. **Growth:** collection and trait offers, analytics API, mobile app, creator rewards and fiat on-ramp.

---

## 6. Open questions for the team

1. **Brand.** Is "Terrastra" (the working folder name) the final marketplace name?
2. **Chains.** Is RedSwan's real-estate inventory meant to appear on Terrastra, and if so, how do we bridge Hedera/Stellar to Tezos?
3. **Fees.** Is the 1.5% marketplace fee and the 0.5% property royalty acceptable?
4. **Settlement currency.** Tez only, or also a USD stablecoin for property lots? Investors usually prefer USD.
5. **Game economy.** Are Liquen Arena items purely cosmetic? The demo assumes yes, which keeps them clear of gambling rules.

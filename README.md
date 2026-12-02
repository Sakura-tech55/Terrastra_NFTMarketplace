<p align="center">
  <img src="public/brand/terrastra-logo.png" alt="Terrastra: Real Estate × Art × Games, on-chain NFT marketplace" width="320" />
</p>

# Terrastra

**Terrastra is the NFT marketplace of the RedSwan digital ecosystem.** It is built on Tezos and brings three kinds of on-chain assets into one place:

| Pillar | What you trade | Why it matters |
|---|---|---|
| **Real estate** | Tokenized property interests from TERRACITY | Fractional ownership with valuation, target yield, rent distributions and documents shown on every lot. Purchases are limited to verified investors. |
| **Games** | Avatars, items, cosmetics and season passes for Liquen Arena | Every item states where it can be used. The wallet you trade with is your in-game inventory. |
| **Art** | Generative editions, 3D sculpture, photography and 1/1s | Creator royalties are paid on every sale. |

> **Status:** in development. This repository is a clickable front-end demo. Collections, listings and trades are mock data, and no transactions are sent to the Tezos network. Token prices on the home page are live.

---

## The ecosystem

Terrastra is the trading layer that connects RedSwan's existing products. One Tezos address works across all of them.

- **[TERRACITY](https://terracity.vercel.app/)** is the real-estate platform. Each property sits in its own legal entity (SPV), and its units are issued as FA2 tokens on Tezos. Terrastra is where those units are bought and resold.
- **Liquen Arena** is the gaming platform, with backgammon and chess live today. Items bought on Terrastra show up in the player's Arena inventory.
- **[RedSwan](https://redswan.us.com/)** brings institutional real-estate tokenization experience and sets the compliance standard for property listings.
- **Tezos (ꜩ)** is the base token. Prices, fees, royalties and settlement are all in tez.

## Key features

- **Built for each asset type.** Property lots show valuation, yield, occupancy, funding progress and estimated rent per lot. Game items carry a "Playable in Liquen Arena" badge and a description of what they do. Artwork gets a gallery-style presentation.
- **Investor verification for property.** Buying a property lot requires one-time verification (KYC). After approval, the wallet is added to the token's transfer allowlist, so property tokens can only move between verified holders.
- **Enforced creator royalties.** Royalties set in the token metadata (TZIP-21) are paid on every Terrastra sale.
- **Low fees.** The marketplace fee is 1.5% (to be confirmed). Tezos network fees are a fraction of a cent, and sales settle in about 15 seconds.
- **Trading tools.** A collections table with timeframes and sparklines, trait filters, a sweep slider that buys the N cheapest items, a multi-item cart, offers, listings, a watchlist and activity history.
- **Drops.** Live mints with per-wallet limits and progress bars, plus upcoming drops with countdowns and reminders.
- **Create.** A 4-step wizard for minting artwork, launching game assets or tokenizing a property (SPV details, valuation, units, yield, then issuer review).
- **Portfolio.** A profile page with portfolio value, estimated annual rent, and collected, created, offers, favourites and watchlist tabs.
- **Self-custodial wallets.** Temple, Kukai, Umami and any Beacon-compatible wallet.
- **Live token prices.** Prices stream in real time. A ticker under the header flows right to left; hovering pauses it and enlarges the token. Clicking a token opens the **Markets** page: a large chart of the selected network (past hour, day, month or year) on the left and every network, with live price, 24h change and 24h range, on the right.
- **Light and dark themes**, with keyboard search (`/`).

## Run the demo

Requires Node 20 or later.

```bash
npm install
npm run dev        # http://localhost:3000
# or
npm run build && npm start
```

### Try this flow

1. **Home.** Browse the showcase, the trending collections table (change the timeframe or category), property cards and drops.
2. **Explore → Real Estate.** Open *The Mercer Block* and look at the property panel, trait filters and the sweep slider.
3. **Buy a property lot.** Click *Buy now* and connect a demo wallet. The investor verification step appears; complete it, then confirm the purchase.
4. **Profile.** The lot appears under *Collected*, with portfolio value and estimated annual rent. Open it and use *List for sale*.
5. **Drops.** Mint dice skins, or set a reminder for an upcoming drop.
6. **Create.** Choose "Property interest" to see the tokenization form.

The home page starts with the live token ticker and price chart. Click a token in the ticker to open its full chart. Hover the NFT tiles on the right to enlarge them and bring them into full colour.

Wallets and transactions are simulated. Demo state (wallet, cart, purchases, offers, watchlist) is kept in the browser's `localStorage`; clear site data to reset it.

## Project structure

```
app/
  page.tsx                    Home
  explore/                    Collections table and items grid
  collection/[slug]/          Collection page (items, activity, analytics, about)
  item/[slug]/[id]/           Item detail, offers, listing
  markets/[coin]/             Live chart for one network, with all networks listed
  drops/  create/  profile/
  icon.png  apple-icon.png    Browser tab and home-screen icons
components/
  Header.tsx  Footer.tsx      Navigation, search, theme toggle, wallet menu
  Cards.tsx                   Item and collection cards
  Overlays.tsx                Wallet, verification, cart, checkout, toasts
  Market.tsx                  Token ticker, price chart, live price
  MarketsView.tsx             Markets page
  home/                       Sheen headline, NFT staircase, ecosystem diagram
  Artwork.tsx                 Token image (online photo, generated SVG fallback)
  CollectionLogo.tsx          Monogram collection logos
  ActivityTable.tsx  ui.tsx   Charts, tez mark, modal, countdown and other primitives
lib/
  data.ts                     Mock collections, items, drops and market data
  photos.ts                   NFT photo ids (one per token, banner and drop)
  coins.ts                    Token list and price formatting
  market.ts                   Live price feed and chart history (Coinbase)
  store.tsx                   Client state: wallet, cart, verification, ownership, offers
public/brand/                 Terrastra logo, mark and wordmark
```

**Stack:** Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript, lucide-react.

### Collections

| Pillar | Collections |
|---|---|
| Real estate | Cascade House (Scottsdale homes), The Mercer Block (Austin apartments), Harborline Lofts (Seattle lofts), Olive Court Towers (Miami-Dade towers), Azure Cove Villas (Los Cabos oceanfront villas) |
| Games | Arena Avatars (3D player avatars), Liquen Dice Forge, Arena Boards, Grandmaster Sets, Arena Season 01 Pass |
| Art | Chromatic Strata (fluid pours), Bauhaus/Tez (geometric), Solar Liturgy (rendered suns), Flowfield Atlas (flowing forms), Glass Bodies (3D sculpture), Concrete Light (architectural photography) |

### Online sources

The project ships no NFT images and stores no price data. Both load from the internet when the site runs:

| What | Source | Where to change it |
|---|---|---|
| NFT images | Unsplash photos (free licence), loaded from `images.unsplash.com` at the size each view needs | `NFT_PHOTOS` in `lib/photos.ts` |
| Token prices | Coinbase Exchange public WebSocket (no API key). One connection carries every token; the screen updates at most once a second, and the connection closes while the tab is hidden | `lib/market.ts`, token list in `lib/coins.ts` |
| Price charts | Coinbase Exchange public candles, cached per range (1 minute to 6 hours). The live price extends the newest candle | `lib/market.ts` |

Every token, collection banner and drop has its own photo, and no image is used twice. Collection logos are generated monograms, so they never repeat a token image. After changing `lib/photos.ts`, run `npm run check:photos` to confirm there are no duplicates.

If a source cannot be reached, the site still works: images fall back to generated artwork, and prices fall back to sample data marked **Sample**. In production, NFT images will come from each token's IPFS metadata instead of Unsplash.

### Design

- Colours come from the logo: near-black backgrounds, electric blue (`--brand`), cyan highlights (`--brand-2`) and brushed silver for real estate. Tokens are defined in `app/globals.css`.
- Fonts: Sora (headings), Geist (text), Instrument Serif italic and Great Vibes script (hero headline).
- A soft highlight follows the mouse inside whichever section it is over, on every page (`components/Spotlight.tsx`). It is mouse-only and adds no layout or stacking changes.

## Roadmap

### 1. Marketplace launch: art and game items
- Connect real wallets with Taquito and Beacon.
- Marketplace smart contract (SmartPy or LIGO): listings, offers, cart and sweep purchases, with royalties and the marketplace fee paid on every sale.
- FA2 game-item tokens, readable by Liquen Arena.
- Index on-chain data with TzKT and DipDup; store metadata on IPFS.
- Security audit before mainnet.

### 2. Real estate (private beta)
- FA2 property tokens with a transfer allowlist managed by the issuer and the KYC provider. Only an allowlist flag goes on-chain, never personal data.
- Integrate a regulated KYC provider.
- Document vault and rent-distribution dashboard.
- Legal review of secondary trading of property interests (securities rules, broker-dealer, jurisdictions, lock-ups).

### 3. Growth
- Collection and trait offers, a public analytics API, a mobile app, creator rewards and a fiat on-ramp.

## Open decisions

- **Fees:** confirm the 1.5% marketplace fee and the default property royalty.
- **Settlement currency for property:** tez only, or also a USD stablecoin.
- **Game economy:** the demo treats Liquen Arena items as cosmetic only. Any item tied to token play needs legal sign-off first.

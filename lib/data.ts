// Demo data layer. Everything is deterministic (seeded) so server and client
// render identical markup. Replace with an indexer (TzKT / custom) in production.

export type Category = "estate" | "games" | "art";

export type ArtStyle =
  | "tower" | "house" | "lofts" | "mixed"      // estate
  | "dice" | "board" | "chess" | "pass"        // games
  | "strata" | "bauhaus" | "solar" | "flow";   // art

// Reference XTZ/USD rate for converting the mock tez prices. The home page and
// header show the live rate from CoinGecko (see lib/market.ts).
export const XTZ_USD = 0.22;
// The mock estate prices were authored at 0.92 USD per tez. Scale them so the
// USD value of a property lot stays the same at the reference rate.
const ESTATE_RATE_ADJ = 0.92 / XTZ_USD;
export const MARKET_FEE = 0.015; // 1.5% marketplace fee (demo)

export const CATEGORY_META: Record<Category, { label: string; short: string; blurb: string; color: string }> = {
  estate: {
    label: "Real Estate",
    short: "Estate",
    blurb: "Fractional property interests issued as FA2 tokens. Each property sits in its own SPV, and rent is paid on-chain.",
    color: "var(--sand)",
  },
  games: {
    label: "Games",
    short: "Games",
    blurb: "Dice, boards, chess sets and season passes you can use in Liquen Arena matches.",
    color: "var(--violet)",
  },
  art: {
    label: "Art",
    short: "Art",
    blurb: "Editions and 1/1s with TZIP-21 provenance and royalties enforced on every resale.",
    color: "var(--brand)",
  },
};

export interface EstateInfo {
  location: string;
  type: string;
  valuationUsd: number;
  targetYield: number;
  minInvestUsd: number;
  unitPriceUsd: number;
  totalUnits: number;
  fundedPct: number;
  spv: string;
  distributions: string;
  occupancy: number;
}

export interface GameInfo {
  game: string;
  utility: string;
}

export interface Collection {
  slug: string;
  name: string;
  category: Category;
  style: ArtStyle;
  palette: string[];
  creator: string;
  creatorAddr: string;
  verified: boolean;
  description: string;
  contract: string;
  supply: number;
  owners: number;
  floor: number;      // tez
  floorChange: number; // % 1d
  topOffer: number;   // tez
  vol1d: number;      // tez
  volTotal: number;   // tez
  sales1d: number;
  listedPct: number;
  royalty: number;    // %
  spark: number[];
  badge?: "new" | "hot";
  estate?: EstateInfo;
  game?: GameInfo;
  traitSpec: Record<string, string[]>;
  itemNoun: string;
}

export interface Trait {
  type: string;
  value: string;
  rarity: number; // % of supply
}

export interface Item {
  key: string; // slug:id
  id: number;
  slug: string;
  name: string;
  seed: number;
  traits: Trait[];
  price: number | null;
  lastSale: number | null;
  topOffer: number | null;
  owner: string;
  rank: number;
  likes: number;
  endsInH: number;
  units?: number;
}

export type ActivityKind = "sale" | "list" | "offer" | "transfer" | "mint";

export interface Activity {
  kind: ActivityKind;
  slug: string;
  itemId: number;
  price: number | null;
  from: string;
  to: string;
  agoMin: number;
}

/* ------------------------------------------------------------ PRNG ---- */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export function fakeAddr(seed: number, prefix = "tz1") {
  const r = mulberry32(seed);
  let s = prefix;
  for (let i = 0; i < 33; i++) s += B58[Math.floor(r() * B58.length)];
  return s;
}
export function fakeOpHash(seed: number) {
  const r = mulberry32(seed);
  let s = "oo";
  for (let i = 0; i < 49; i++) s += B58[Math.floor(r() * B58.length)];
  return s;
}

function series(seed: number, n: number, base: number, vol: number, drift = 0) {
  const r = mulberry32(seed);
  const out: number[] = [];
  let v = base;
  for (let i = 0; i < n; i++) {
    v = Math.max(base * 0.25, v * (1 + (r() - 0.5) * vol + drift));
    out.push(+v.toFixed(2));
  }
  return out;
}

/* ------------------------------------------------------------ Photos -- */
// NFT imagery is loaded at runtime from Unsplash (free licence, hotlinking
// allowed), so the repo ships no image files. Each collection has its own pool
// and every token picks one deterministically from its seed.
export const PHOTO_POOL: Record<ArtStyle, string[]> = {
  house: ["1783125127199-860da9744dcc", "1580587771525-78b9dba3b914", "1613490493576-7fde63acd811", "1670589953882-b94c9cb380f5", "1748063578185-3d68121b11ff", "1600596542815-ffad4c1539a9", "1706808849780-7a04fbac83ef", "1613977257363-707ba9348227", "1613977257365-aaae5a9817ff", "1512917774080-9991f1c4c750", "1582268611958-ebfd161ef9cf", "1721815693498-cc28507c0ba2"],
  mixed: ["1784853879843-f3c5aacf2569", "1760235674447-fe0cc115b697", "1612637968894-660373e23b03", "1545324418-cc1a3fa10c00", "1624204386084-dd8c05e32226", "1780653503232-8d0bb70550bb", "1460317442991-0ec209397118", "1515263487990-61b07816b324"],
  lofts: ["1505873242700-f289a29e1e0f", "1758565811176-ccd94357a844", "1781794902242-f8578908d640", "1668438712649-ffd85f756de5", "1662379940109-1026a0dcfe95", "1670913065594-16a2a3a03cde", "1617817643768-8855fc457e3a", "1758565810954-7c97ad680715", "1628592102751-ba83b0314276"],
  tower: ["1775733924031-521cd86c69cc", "1762172453959-38ab954a7aa4", "1479839672679-a46483c0e7c8", "1580216643062-cf460548a66a", "1758448756207-54505680d130", "1628012209120-d9db7abf7eab", "1505843513577-22bb7d21e455", "1757524492552-d47a66a2b63e", "1759372945658-1e9f56e751bd"],
  dice: ["1551431009-a802eeec77b1", "1776389554587-4594c9f5aacd", "1570303345338-e1f0eddf4946", "1763198461799-1b9a719f7c3d", "1646354380497-92a78ba8dcd8", "1703319952169-4a3ed572ba0f", "1617527019968-052733f9cfe8", "1776389583933-ee56593700ad", "1605870445919-838d190e8e1b", "1666870747605-cca30ed154c5", "1522069213448-443a614da9b6", "1668605105453-4ff145aa5a27"],
  board: ["1781917389789-118083e04903", "1781917389840-f7e45248c2a7", "1748130110932-a15df790f831", "1743571029574-e70b76511c78", "1781917389734-282472b03a2a", "1773425350104-a6f7228bf6be", "1559480423-85de1db621ed", "1781960275248-b57e55e13dae"],
  chess: ["1586165368502-1bad197a6461", "1767972463898-e763a9f14995", "1560174038-da43ac74f01b", "1764105720554-695f1673fb50", "1529699211952-734e80c4d42b", "1767972159735-b529749cdec2", "1528819622765-d6bcf132f793", "1768839722425-4f209a3e4fda", "1619976336288-38db38e4c503", "1768276872690-9b60cc10b520", "1580541832626-2a7131ee809f", "1536743939714-23ec5ac2dbae", "1588412079929-790b9f593d8e"],
  pass: ["1616588589676-62b3bd4ff6d2", "1546443046-ed1ce6ffd1ab", "1585620385456-4759f9b5c7d9", "1513807762437-8c8dee6b3776", "1567843017138-be96cfcbe975", "1685914963658-11d4c18527c1", "1664092815283-19c6196f5319", "1751759195549-453a9103e383", "1545804913-688517980abc", "1701281941392-fd6c2d8d652b"],
  strata: ["1604871000636-074fa5117945", "1772752021241-2d922cadbab1", "1608501821300-4f99e58bba77", "1673720436284-a0af6c6e28cd", "1595878715977-2e8f8df18ea8", "1619726910901-6c8a215dab6f", "1673212815998-a6c519b96aae", "1726412362671-3f18239d17bd", "1636690581110-a512fed05fd3", "1640297013018-adaae8fd5536"],
  bauhaus: ["1622737133809-d95047b9e673", "1676731820551-4b2988ae4e29", "1709626011485-6fe000ea2dbc", "1618005198919-d3d4b5a92ead", "1622547748225-3fc4abd2cca0", "1651611243377-2c15b94ad613", "1500856311637-fc0249e33e4c", "1776053473082-9520f829fbbb", "1559102877-4a2cc0e37fce"],
  solar: ["1643139863038-7355941e9e89", "1650943574955-ac02c65cfc71", "1617791160505-6f00504e3519", "1757167301187-5777536c564c", "1776053517196-19a14579d82b", "1634146330658-b052db81cd15", "1601925165391-e5d6552a4e20", "1781829039656-e34191231506", "1627637819794-fba32f82be16"],
  flow: ["1634017839464-5c339ebe3cb4", "1550353127-b0da3aeaa0ca", "1712397943847-e104395a1a8b", "1714715362537-4aa538a6f0ab", "1702539336564-b37d0f3276e7", "1748885107155-40d31a640bdd", "1777789061958-c89abbd5d5a4", "1778229230259-9fcc9afc2a65", "1772057174956-3ef2d72911c3", "1780433148755-7d9b2b20e388"],
};

export function photoFor(style: ArtStyle, seed: number) {
  const pool = PHOTO_POOL[style];
  return pool[(seed >>> 0) % pool.length];
}

export function photoUrl(id: string, w = 640) {
  return `https://images.unsplash.com/photo-${id}?w=${w}&q=72&auto=format&fit=crop`;
}

/* ------------------------------------------------------- Collections -- */

type Seed = Omit<Collection, "spark" | "contract" | "creatorAddr"> & { sparkDrift?: number };

const SEEDS: Seed[] = [
  // ------------------------------------------------------------ Estate
  {
    slug: "cascade-house",
    name: "Cascade House",
    category: "estate",
    style: "house",
    palette: ["#F4C98B", "#E07A4F", "#2C3A4A", "#9CC5C9", "#F7EFE3"],
    creator: "TERRACITY",
    verified: true,
    description:
      "Single-family desert-modern home in Scottsdale, Arizona, held in a dedicated Delaware SPV. Each lot is a bundle of FA2 membership-interest units. Transfers go through an on-chain permission set, so only verified investors can hold them.",
    supply: 420,
    owners: 311,
    floor: 1090,
    floorChange: 1.8,
    topOffer: 1050,
    vol1d: 48200,
    volTotal: 1_240_000,
    sales1d: 31,
    listedPct: 6.4,
    royalty: 0.5,
    badge: "hot",
    itemNoun: "Lot",
    estate: {
      location: "Scottsdale, Arizona",
      type: "Single-family",
      valuationUsd: 4_200_000,
      targetYield: 6.1,
      minInvestUsd: 500,
      unitPriceUsd: 10,
      totalUnits: 420_000,
      fundedPct: 82,
      spv: "Cascade House SPV LLC (DE)",
      distributions: "Monthly, in tez or USDtz",
      occupancy: 100,
    },
    traitSpec: {
      "Lot size": ["50 units", "100 units", "250 units", "500 units"],
      Tranche: ["Public", "Series A", "Founders"],
      "Lock-up": ["None", "90 days", "12 months"],
    },
  },
  {
    slug: "mercer-block",
    name: "The Mercer Block",
    category: "estate",
    style: "mixed",
    palette: ["#E9B872", "#B4532A", "#1F2A36", "#7FA7A0", "#F2E6D3"],
    creator: "TERRACITY",
    verified: true,
    description:
      "Mixed-use commercial block in Austin, Texas, with ground-floor retail and offices above. Net rental income is paid out by contract call to every unit holder.",
    supply: 600,
    owners: 402,
    floor: 1095,
    floorChange: 3.6,
    topOffer: 1068,
    vol1d: 71400,
    volTotal: 3_910_000,
    sales1d: 44,
    listedPct: 8.1,
    royalty: 0.5,
    itemNoun: "Lot",
    estate: {
      location: "Austin, Texas",
      type: "Mixed-use commercial",
      valuationUsd: 28_600_000,
      targetYield: 7.4,
      minInvestUsd: 1000,
      unitPriceUsd: 10,
      totalUnits: 2_860_000,
      fundedPct: 64,
      spv: "Mercer Block SPV LLC (DE)",
      distributions: "Monthly, in tez or USDtz",
      occupancy: 94,
    },
    traitSpec: {
      "Lot size": ["100 units", "250 units", "500 units", "1000 units"],
      Tranche: ["Public", "Series A", "Anchor"],
      "Lock-up": ["None", "90 days", "12 months"],
    },
  },
  {
    slug: "harborline-lofts",
    name: "Harborline Lofts",
    category: "estate",
    style: "lofts",
    palette: ["#C9D6DF", "#A2503A", "#22313F", "#5E8C9A", "#EEF2F4"],
    creator: "TERRACITY",
    verified: true,
    description:
      "Converted brick warehouse lofts on the Seattle waterfront. A 48-unit multifamily asset with long-term leases and a waitlist.",
    supply: 480,
    owners: 355,
    floor: 1088,
    floorChange: -0.7,
    topOffer: 1040,
    vol1d: 22900,
    volTotal: 2_050_000,
    sales1d: 17,
    listedPct: 5.2,
    royalty: 0.5,
    itemNoun: "Lot",
    estate: {
      location: "Seattle, Washington",
      type: "Multifamily",
      valuationUsd: 16_750_000,
      targetYield: 5.8,
      minInvestUsd: 500,
      unitPriceUsd: 10,
      totalUnits: 1_675_000,
      fundedPct: 91,
      spv: "Harborline Lofts SPV LLC (DE)",
      distributions: "Monthly, in tez or USDtz",
      occupancy: 97,
    },
    traitSpec: {
      "Lot size": ["50 units", "100 units", "250 units", "500 units"],
      Tranche: ["Public", "Series A"],
      "Lock-up": ["None", "90 days", "12 months"],
    },
  },
  {
    slug: "olive-court",
    name: "Olive Court",
    category: "estate",
    style: "tower",
    palette: ["#F3D9A4", "#6E8B5B", "#203040", "#E8A87C", "#FAF4E8"],
    creator: "TERRACITY",
    verified: true,
    description:
      "Mediterranean-revival residence in Coral Gables, Florida. It is newly listed and open for subscription. Early lots carry a founders tranche.",
    supply: 360,
    owners: 120,
    floor: 1092,
    floorChange: 0.4,
    topOffer: 1020,
    vol1d: 9800,
    volTotal: 210_000,
    sales1d: 8,
    listedPct: 11.3,
    royalty: 0.5,
    badge: "new",
    itemNoun: "Lot",
    estate: {
      location: "Coral Gables, Florida",
      type: "Single-family",
      valuationUsd: 5_900_000,
      targetYield: 6.6,
      minInvestUsd: 500,
      unitPriceUsd: 10,
      totalUnits: 590_000,
      fundedPct: 37,
      spv: "Olive Court SPV LLC (DE)",
      distributions: "Monthly, in tez or USDtz",
      occupancy: 100,
    },
    traitSpec: {
      "Lot size": ["50 units", "100 units", "250 units"],
      Tranche: ["Founders", "Public"],
      "Lock-up": ["None", "90 days"],
    },
  },
  // ------------------------------------------------------------- Games
  {
    slug: "liquen-dice-forge",
    name: "Liquen Dice Forge",
    category: "games",
    style: "dice",
    palette: ["#16131F", "#9C8CFF", "#FF6B3D", "#3FD9A0", "#F3F0EA"],
    creator: "Liquen Arena",
    verified: true,
    description:
      "Hand-forged dice skins for Liquen Arena backgammon. Rolls are still server-checked and fair. The skin only changes how they look in every match you play.",
    supply: 5000,
    owners: 2210,
    floor: 18.5,
    floorChange: 12.4,
    topOffer: 17.2,
    vol1d: 6120,
    volTotal: 188_400,
    sales1d: 284,
    listedPct: 9.6,
    royalty: 5,
    badge: "hot",
    itemNoun: "Dice",
    game: { game: "Backgammon", utility: "Equip as your dice skin in ranked and casual matches." },
    traitSpec: {
      Material: ["Obsidian", "Jade", "Ember", "Frost", "Gold"],
      Pips: ["Classic", "Rune", "Star"],
      Finish: ["Matte", "Glossy", "Holo"],
    },
  },
  {
    slug: "arena-boards",
    name: "Arena Boards",
    category: "games",
    style: "board",
    palette: ["#2A1B12", "#C08A55", "#E8D6B5", "#7A2E2E", "#1E3B34"],
    creator: "Liquen Arena",
    verified: true,
    description:
      "Tournament-grade backgammon board skins. Holders get a priority seat in weekly Arena tournaments.",
    supply: 1200,
    owners: 790,
    floor: 64,
    floorChange: -2.1,
    topOffer: 60,
    vol1d: 3480,
    volTotal: 96_200,
    sales1d: 52,
    listedPct: 7.0,
    royalty: 5,
    itemNoun: "Board",
    game: { game: "Backgammon", utility: "Board skin plus priority seating in weekly tournaments." },
    traitSpec: {
      Wood: ["Walnut", "Ash", "Ebony", "Olive"],
      Felt: ["Forest", "Oxblood", "Midnight", "Sand"],
      Points: ["Classic", "Inlay", "Neon"],
    },
  },
  {
    slug: "grandmaster-sets",
    name: "Grandmaster Sets",
    category: "games",
    style: "chess",
    palette: ["#0F1115", "#E8BC7A", "#F3F0EA", "#9C8CFF", "#3FD9A0"],
    creator: "Liquen Arena",
    verified: true,
    description:
      "Collectible chess piece sets for Liquen Arena bullet, blitz and rapid. Each piece type is minted separately. Complete a set to unlock an animated board.",
    supply: 3000,
    owners: 1640,
    floor: 32,
    floorChange: 5.2,
    topOffer: 30,
    vol1d: 4210,
    volTotal: 120_900,
    sales1d: 131,
    listedPct: 8.8,
    royalty: 5,
    itemNoun: "Piece",
    game: { game: "Chess", utility: "Piece skin in rated games. Complete a set to unlock an animated board." },
    traitSpec: {
      Piece: ["Pawn", "Knight", "Bishop", "Rook", "Queen", "King"],
      Style: ["Staunton", "Brutalist", "Glass", "Neon"],
      Side: ["Ivory", "Onyx"],
    },
  },
  {
    slug: "arena-season-01",
    name: "Arena Season 01 Pass",
    category: "games",
    style: "pass",
    palette: ["#9C8CFF", "#FF6B3D", "#3FD9A0", "#E8BC7A", "#0F1115"],
    creator: "Liquen Arena",
    verified: true,
    description:
      "Season pass for Liquen Arena Season 01. It includes quests, an XP boost and prize events where they are permitted. Token play is 18+ and depends on jurisdiction.",
    supply: 2500,
    owners: 2080,
    floor: 9.4,
    floorChange: 21.7,
    topOffer: 8.8,
    vol1d: 2890,
    volTotal: 31_000,
    sales1d: 302,
    listedPct: 4.1,
    royalty: 5,
    badge: "new",
    itemNoun: "Pass",
    game: { game: "All Arena games", utility: "Season quests, a 1.5x XP boost and entry to prize events." },
    traitSpec: {
      Tier: ["Bronze", "Silver", "Gold", "Founder"],
      Edition: ["Standard", "Signed"],
    },
  },
  // --------------------------------------------------------------- Art
  {
    slug: "chromatic-strata",
    name: "Chromatic Strata",
    category: "art",
    style: "strata",
    palette: ["#0E1B2C", "#FF6B3D", "#F4C98B", "#3FD9A0", "#9C8CFF", "#F3F0EA"],
    creator: "Mira Okonkwo",
    verified: true,
    description:
      "Generative sediment. Each mint lays down a new set of colour strata from its token hash, an archive of the moment it was minted.",
    supply: 777,
    owners: 512,
    floor: 210,
    floorChange: 8.9,
    topOffer: 196,
    vol1d: 9940,
    volTotal: 402_000,
    sales1d: 39,
    listedPct: 5.5,
    royalty: 7.5,
    badge: "hot",
    itemNoun: "Stratum",
    traitSpec: {
      Palette: ["Dusk", "Coral", "Glacier", "Moss"],
      Layers: ["Sparse", "Balanced", "Dense"],
      Grain: ["Fine", "Coarse"],
    },
  },
  {
    slug: "bauhaus-tez",
    name: "Bauhaus/Tez",
    category: "art",
    style: "bauhaus",
    palette: ["#F2E6D3", "#E0442E", "#1E4FA8", "#F2B632", "#151515"],
    creator: "Studio Ferro",
    verified: true,
    description:
      "A 4×4 grid of primary shapes and colours. Some compositions are common and some are very rare.",
    supply: 1024,
    owners: 640,
    floor: 88,
    floorChange: -3.4,
    topOffer: 80,
    vol1d: 3020,
    volTotal: 154_600,
    sales1d: 33,
    listedPct: 7.7,
    royalty: 6,
    itemNoun: "Grid",
    traitSpec: {
      Rhythm: ["Calm", "Syncopated", "Chaotic"],
      Dominant: ["Red", "Blue", "Yellow", "Black"],
      Symmetry: ["None", "Mirror"],
    },
  },
  {
    slug: "solar-liturgy",
    name: "Solar Liturgy",
    category: "art",
    style: "solar",
    palette: ["#1A0F1F", "#FF8A5B", "#FFD27A", "#7C4DFF", "#F7EFE3"],
    creator: "Anaïs Verbeek",
    verified: false,
    description:
      "Concentric suns over generated horizons. The 1/1 series is signed and paired with a physical print.",
    supply: 120,
    owners: 98,
    floor: 640,
    floorChange: 0.0,
    topOffer: 600,
    vol1d: 1280,
    volTotal: 61_300,
    sales1d: 2,
    listedPct: 9.1,
    royalty: 10,
    itemNoun: "Sun",
    traitSpec: {
      Hour: ["Dawn", "Noon", "Dusk", "Eclipse"],
      Rings: ["Few", "Many"],
      Print: ["Digital only", "Paired print"],
    },
  },
  {
    slug: "flowfield-atlas",
    name: "Flowfield Atlas",
    category: "art",
    style: "flow",
    palette: ["#0B0C0E", "#3FD9A0", "#9C8CFF", "#FF6B3D", "#F3F0EA"],
    creator: "kenji.tez",
    verified: true,
    description:
      "Wind maps of places that don't exist. Each atlas page traces a few hundred particles through a seeded vector field.",
    supply: 2048,
    owners: 1190,
    floor: 41,
    floorChange: 4.1,
    topOffer: 38,
    vol1d: 2540,
    volTotal: 88_800,
    sales1d: 61,
    listedPct: 6.2,
    royalty: 5,
    itemNoun: "Page",
    traitSpec: {
      Field: ["Laminar", "Turbulent", "Vortex"],
      Ink: ["Mint", "Violet", "Terra", "Bone"],
      Density: ["Light", "Heavy"],
    },
  },
];

export const COLLECTIONS: Collection[] = SEEDS.map((seed) => {
  const s =
    seed.category === "estate"
      ? { ...seed, floor: Math.round(seed.floor * ESTATE_RATE_ADJ), topOffer: Math.round(seed.topOffer * ESTATE_RATE_ADJ), vol1d: Math.round(seed.vol1d * ESTATE_RATE_ADJ), volTotal: Math.round(seed.volTotal * ESTATE_RATE_ADJ) }
      : seed;
  const h = hashStr(s.slug);
  const drift = s.floorChange / 400;
  return {
    ...s,
    creatorAddr: fakeAddr(h + 7),
    contract: fakeAddr(h + 13, "KT1"),
    spark: series(h, 24, s.floor, 0.06, drift),
  };
});

export const getCollection = (slug: string) => COLLECTIONS.find((c) => c.slug === slug);

/* ------------------------------------------------------------- Items -- */

const ITEMS_PER_COLLECTION = 36;
const itemCache = new Map<string, Item[]>();

export function getItems(slug: string): Item[] {
  const cached = itemCache.get(slug);
  if (cached) return cached;
  const c = getCollection(slug);
  if (!c) return [];
  const r = mulberry32(hashStr(slug) ^ 0x9e3779b9);
  const raw = Array.from({ length: ITEMS_PER_COLLECTION }, (_, i) => {
    const id = Math.floor(r() * (c.supply - 1)) + 1;
    const traits = Object.entries(c.traitSpec).map(([type, values]) => {
      // earlier values are more common
      const weights = values.map((_, k) => 1 / (k + 1.2));
      const total = weights.reduce((a, b) => a + b, 0);
      let pick = r() * total;
      let idx = 0;
      for (; idx < values.length - 1; idx++) {
        pick -= weights[idx];
        if (pick <= 0) break;
      }
      return { type, value: values[idx], rarity: +((weights[idx] / total) * 100).toFixed(1) };
    });
    const rarityScore = traits.reduce((a, t) => a + 100 / t.rarity, 0);
    let mult = 1;
    let units: number | undefined;
    if (c.category === "estate") {
      units = parseInt(traits[0].value, 10);
      mult = units / parseInt(c.traitSpec["Lot size"][0], 10);
    } else {
      mult = 1 + (rarityScore / (traits.length * 4)) * (0.4 + r() * 0.8) - 0.35;
    }
    const listed = r() < 0.62;
    const price = +(c.floor * Math.max(1, mult) * (1 + r() * 0.18)).toFixed(c.floor < 100 ? 2 : 0);
    return {
      key: `${slug}:${id}`,
      id,
      slug,
      name: c.category === "estate" ? `${c.itemNoun} #${String(id).padStart(3, "0")} · ${units} units` : `${c.itemNoun} #${id}`,
      seed: hashStr(`${slug}#${id}`),
      traits,
      price: listed ? price : null,
      lastSale: r() < 0.8 ? +(price * (0.8 + r() * 0.3)).toFixed(c.floor < 100 ? 2 : 0) : null,
      topOffer: r() < 0.7 ? +(price * (0.86 + r() * 0.08)).toFixed(c.floor < 100 ? 2 : 0) : null,
      owner: fakeAddr(hashStr(`${slug}#${id}`) + 99),
      rank: 0,
      likes: Math.floor(r() * 240),
      endsInH: 2 + Math.floor(r() * 160),
      units,
      _score: rarityScore,
    };
  });
  // dedupe ids
  const seen = new Set<number>();
  const uniq = raw.filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true)));
  // rarity rank
  [...uniq].sort((a, b) => b._score - a._score).forEach((x, k) => (x.rank = Math.max(1, Math.round(((k + 1) / uniq.length) * c.supply))));
  // ensure the cheapest listing equals the floor
  const listed = uniq.filter((x) => x.price != null).sort((a, b) => (a.price! - b.price!));
  if (listed[0]) listed[0].price = c.floor;
  const items: Item[] = uniq.map(({ _score, ...rest }) => rest);
  itemCache.set(slug, items);
  return items;
}

export function getItem(slug: string, id: number) {
  return getItems(slug).find((x) => x.id === id);
}

export function allItems() {
  return COLLECTIONS.flatMap((c) => getItems(c.slug));
}

/* ---------------------------------------------------------- Activity -- */

export function getActivity(slug?: string, n = 30): Activity[] {
  const pool = slug ? [getCollection(slug)!] : COLLECTIONS;
  const r = mulberry32(hashStr(slug ?? "all") + 5);
  const kinds: ActivityKind[] = ["sale", "sale", "sale", "list", "list", "offer", "transfer", "mint"];
  let ago = 0;
  return Array.from({ length: n }, (_, i) => {
    const c = pool[Math.floor(r() * pool.length)];
    const items = getItems(c.slug);
    const it = items[Math.floor(r() * items.length)];
    const kind = kinds[Math.floor(r() * kinds.length)];
    ago += 1 + Math.floor(r() * (slug ? 40 : 9));
    const base = it.price ?? it.lastSale ?? c.floor;
    return {
      kind,
      slug: c.slug,
      itemId: it.id,
      price: kind === "transfer" ? null : +(base * (0.92 + r() * 0.12)).toFixed(c.floor < 100 ? 2 : 0),
      from: kind === "mint" ? "Mint" : fakeAddr(i * 31 + hashStr(c.slug)),
      to: fakeAddr(i * 17 + 3 + hashStr(c.slug)),
      agoMin: ago,
    };
  });
}

export function priceHistory(seed: number, base: number, points = 60) {
  return series(seed, points, base * 0.78, 0.07, 0.004);
}

export function volumeHistory(seed: number, base: number, points = 30) {
  const r = mulberry32(seed + 1);
  return Array.from({ length: points }, () => +(base * (0.4 + r() * 1.2)).toFixed(0));
}

/* -------------------------------------------------------------- Drops -- */

export interface Drop {
  slug: string;
  name: string;
  creator: string;
  category: Category;
  style: ArtStyle;
  palette: string[];
  price: number;
  supply: number;
  minted: number;
  startsInSec: number; // <=0 means live
  blurb: string;
  perWallet: number;
}

const DROP_SEEDS: Drop[] = [
  {
    slug: "liquen-dice-forge",
    name: "Dice Forge: Ember Run",
    creator: "Liquen Arena",
    category: "games",
    style: "dice",
    palette: ["#1A0E0A", "#FF6B3D", "#FFD27A", "#9C8CFF", "#F3F0EA"],
    price: 15,
    supply: 1500,
    minted: 1137,
    startsInSec: 0,
    blurb: "A limited batch of ember-material dice skins. Equip them in any Liquen Arena backgammon match.",
    perWallet: 5,
  },
  {
    slug: "olive-court",
    name: "Olive Court Founders Tranche",
    creator: "TERRACITY",
    category: "estate",
    style: "tower",
    palette: ["#F3D9A4", "#6E8B5B", "#203040", "#E8A87C", "#FAF4E8"],
    price: 545,
    supply: 1180,
    minted: 436,
    startsInSec: 0,
    blurb: "Founders-tranche lots in Olive Court, Coral Gables. Target yield is 6.6%. You must be a verified investor to buy.",
    perWallet: 20,
  },
  {
    slug: "chromatic-strata",
    name: "Strata II: Abyssal",
    creator: "Mira Okonkwo",
    category: "art",
    style: "strata",
    palette: ["#060B18", "#2E6BFF", "#3FD9A0", "#F3F0EA", "#9C8CFF"],
    price: 120,
    supply: 333,
    minted: 0,
    startsInSec: 3 * 3600 + 1240,
    blurb: "The second Strata chapter goes down into deep-water palettes. Holders of Strata I get an allowlist window.",
    perWallet: 2,
  },
  {
    slug: "grandmaster-sets",
    name: "Grandmaster: Glass Court",
    creator: "Liquen Arena",
    category: "games",
    style: "chess",
    palette: ["#0B1220", "#9CC5C9", "#F3F0EA", "#9C8CFF", "#3FD9A0"],
    price: 28,
    supply: 2000,
    minted: 0,
    startsInSec: 26 * 3600 + 600,
    blurb: "A translucent chess set for rated games. Collect all six pieces to unlock the Glass Court board.",
    perWallet: 6,
  },
  {
    slug: "solar-liturgy",
    name: "Solar Liturgy: Equinox",
    creator: "Anaïs Verbeek",
    category: "art",
    style: "solar",
    palette: ["#140A1A", "#FF8A5B", "#FFD27A", "#7C4DFF", "#F7EFE3"],
    price: 450,
    supply: 24,
    minted: 0,
    startsInSec: 3 * 86400 + 7200,
    blurb: "A run of 24 signed equinox suns, each paired with a museum-grade print.",
    perWallet: 1,
  },
];

export const DROPS: Drop[] = DROP_SEEDS.map((d) => (d.category === "estate" ? { ...d, price: Math.round(d.price * ESTATE_RATE_ADJ) } : d));

/* ---------------------------------------------------------- Helpers -- */

export function tezToUsd(t: number) {
  return t * XTZ_USD;
}

export function fmtNum(n: number, max = 2) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n >= 10_000_000 ? 1 : 2).replace(/\.0+$/, "") + "M";
  if (n >= 10_000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toLocaleString("en-US", { maximumFractionDigits: max });
}

export function fmtUsd(n: number, compact = true) {
  if (compact && n >= 10_000) return "$" + fmtNum(n);
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: n < 100 ? 2 : 0 });
}

export function shortAddr(a: string) {
  return a.length > 12 ? `${a.slice(0, 5)}…${a.slice(-4)}` : a;
}

export function fmtAgo(min: number) {
  if (min < 60) return `${min}m ago`;
  if (min < 1440) return `${Math.floor(min / 60)}h ago`;
  return `${Math.floor(min / 1440)}d ago`;
}

export const timeframeMult: Record<string, number> = { "1h": 0.06, "1d": 1, "7d": 6.3, "30d": 24.8 };

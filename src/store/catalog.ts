export type Cat = "skins" | "capes" | "wings" | "head" | "chest" | "emotes";
export type Rarity = "common" | "rare" | "epic" | "legendary";
export interface Item { id: string; cat: Cat; name: string; rarity: Rarity; desc: string }
export interface Loadout { skin: string; cape?: string; wings?: string; head?: string; chest?: string; emote?: string; back?: boolean }

export const CATS: { id: Cat; label: string; icon: string }[] = [
  { id: "skins", label: "Skins", icon: "🧑" },
  { id: "capes", label: "Animated capes", icon: "🧣" },
  { id: "wings", label: "Wings", icon: "🪽" },
  { id: "head", label: "Head", icon: "👑" },
  { id: "chest", label: "Chest", icon: "🛡️" },
  { id: "emotes", label: "Emotes", icon: "🕺" },
];

export const ITEMS: Item[] = [
  { id: "classic", cat: "skins", name: "Blanc Classic", rarity: "common", desc: "The clean default look." },
  { id: "ronin", cat: "skins", name: "Neon Ronin", rarity: "rare", desc: "A light scans across the suit." },
  { id: "shadow", cat: "skins", name: "Shadow Runner", rarity: "rare", desc: "Pulsing violet outline." },
  { id: "solar", cat: "skins", name: "Solar Knight", rarity: "epic", desc: "Gold plating that catches light." },
  { id: "frost", cat: "skins", name: "Frost Wizard", rarity: "epic", desc: "Icy glow that breathes." },
  { id: "toxic", cat: "skins", name: "Toxic Rave", rarity: "legendary", desc: "Acid-green scanlines." },

  { id: "aurora", cat: "capes", name: "Aurora Flow", rarity: "epic", desc: "Colours drift like the northern lights." },
  { id: "flame", cat: "capes", name: "Inferno Drape", rarity: "legendary", desc: "Flickering flames, ragged edge." },
  { id: "galaxy", cat: "capes", name: "Galaxy Veil", rarity: "legendary", desc: "A twinkling night sky." },
  { id: "glitch", cat: "capes", name: "Glitch Signal", rarity: "rare", desc: "Corrupted slices that jump." },
  { id: "void", cat: "capes", name: "Void Mantle", rarity: "epic", desc: "Darkness with a breathing edge." },
  { id: "royal", cat: "capes", name: "Royal Crimson", rarity: "rare", desc: "Crimson cloth with gold trim." },

  { id: "angel", cat: "wings", name: "Seraph Wings", rarity: "epic", desc: "Soft white feathers, slow flap." },
  { id: "demon", cat: "wings", name: "Ember Wings", rarity: "epic", desc: "Dark wings edged in red." },
  { id: "neon", cat: "wings", name: "Neon Circuit Wings", rarity: "legendary", desc: "Glowing wire-frame wings." },
  { id: "phoenix", cat: "wings", name: "Phoenix Wings", rarity: "legendary", desc: "Feathers of living fire." },

  { id: "halo", cat: "head", name: "Gold Halo", rarity: "rare", desc: "Floats and glows above you." },
  { id: "crown", cat: "head", name: "King's Crown", rarity: "epic", desc: "Gold crown with gems." },
  { id: "horns", cat: "head", name: "Hellfire Horns", rarity: "rare", desc: "Curved red horns." },
  { id: "visor", cat: "head", name: "Cyber Visor", rarity: "rare", desc: "A scanner sweeps the lens." },
  { id: "flamehair", cat: "head", name: "Flame Crown", rarity: "legendary", desc: "A crown of dancing fire." },

  { id: "reactor", cat: "chest", name: "Arc Reactor", rarity: "epic", desc: "Pulsing energy core." },
  { id: "heart", cat: "chest", name: "Heart Core", rarity: "rare", desc: "A beating red heart." },
  { id: "titan", cat: "chest", name: "Titan Plate", rarity: "epic", desc: "Heavy plate with gold trim." },
  { id: "vest", cat: "chest", name: "Neon Vest", rarity: "rare", desc: "Light lines run down the vest." },

  { id: "wave", cat: "emotes", name: "Blanc Wave", rarity: "common", desc: "A friendly hello." },
  { id: "dance", cat: "emotes", name: "Neon Groove", rarity: "rare", desc: "Hop, sway and swing." },
  { id: "spin", cat: "emotes", name: "Vortex Spin", rarity: "epic", desc: "Spin in place, arms wide." },
  { id: "flex", cat: "emotes", name: "Power Flex", rarity: "rare", desc: "Show off with sparkles." },
  { id: "float", cat: "emotes", name: "Zero-G Levitate", rarity: "legendary", desc: "Rise off the ground." },
  { id: "victory", cat: "emotes", name: "Victory Jump", rarity: "epic", desc: "Jump high, confetti falls." },
];

export const byCat = (c: Cat) => ITEMS.filter((i) => i.cat === c);

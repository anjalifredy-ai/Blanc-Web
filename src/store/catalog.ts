export type Cat = "skins" | "capes" | "wings" | "head" | "chest" | "hand" | "pack" | "pets" | "emotes";
export type Rarity = "common" | "rare" | "epic" | "legendary";
export interface Item { id: string; cat: Cat; name: string; rarity: Rarity; desc: string }
export interface Loadout {
  skin: string; cape?: string; wings?: string; head?: string; chest?: string;
  hand?: string; pack?: string; pet?: string; emote?: string; back?: boolean;
}
export type SlotKey = "cape" | "wings" | "head" | "chest" | "hand" | "pack" | "pet" | "emote";

export const CATS: { id: Cat; label: string; icon: string }[] = [
  { id: "skins", label: "Skins", icon: "🧑" },
  { id: "capes", label: "Capes", icon: "🧣" },
  { id: "wings", label: "Wings", icon: "🪽" },
  { id: "head", label: "Hats", icon: "👑" },
  { id: "chest", label: "Chest", icon: "🛡️" },
  { id: "hand", label: "Hand", icon: "🗡️" },
  { id: "pack", label: "Back", icon: "🎒" },
  { id: "pets", label: "Pets", icon: "🐾" },
  { id: "emotes", label: "Emotes", icon: "🕺" },
];

export const SLOT_OF: Record<Exclude<Cat, "skins">, SlotKey> = {
  capes: "cape", wings: "wings", head: "head", chest: "chest", hand: "hand", pack: "pack", pets: "pet", emotes: "emote",
};

export const ITEMS: Item[] = [
  { id: "classic", cat: "skins", name: "Blanc Classic", rarity: "common", desc: "The clean default look." },
  { id: "ronin", cat: "skins", name: "Neon Ronin", rarity: "rare", desc: "A light scans across the suit." },
  { id: "shadow", cat: "skins", name: "Shadow Runner", rarity: "rare", desc: "Pulsing violet outline." },
  { id: "solar", cat: "skins", name: "Solar Knight", rarity: "epic", desc: "Gold plating that catches light." },
  { id: "frost", cat: "skins", name: "Frost Wizard", rarity: "epic", desc: "Icy glow that breathes." },
  { id: "toxic", cat: "skins", name: "Toxic Rave", rarity: "legendary", desc: "Acid-green scanlines." },
  { id: "sakura", cat: "skins", name: "Sakura Samurai", rarity: "rare", desc: "Soft pink armour, pink glow." },
  { id: "cyber", cat: "skins", name: "Cyber Punk", rarity: "epic", desc: "Magenta and cyan neon scan." },
  { id: "lava", cat: "skins", name: "Lava Golem", rarity: "legendary", desc: "Molten cracks that pulse." },
  { id: "diver", cat: "skins", name: "Ocean Diver", rarity: "common", desc: "Deep-sea teal gear." },

  { id: "aurora", cat: "capes", name: "Aurora Flow", rarity: "epic", desc: "Colours drift like the northern lights." },
  { id: "flame", cat: "capes", name: "Inferno Drape", rarity: "legendary", desc: "Flickering flames, ragged edge." },
  { id: "galaxy", cat: "capes", name: "Galaxy Veil", rarity: "legendary", desc: "A twinkling night sky." },
  { id: "glitch", cat: "capes", name: "Glitch Signal", rarity: "rare", desc: "Corrupted slices that jump." },
  { id: "void", cat: "capes", name: "Void Mantle", rarity: "epic", desc: "Darkness with a breathing edge." },
  { id: "royal", cat: "capes", name: "Royal Crimson", rarity: "rare", desc: "Crimson cloth with gold trim." },
  { id: "bloom", cat: "capes", name: "Cherry Bloom", rarity: "rare", desc: "Pink cloth with drifting petals." },
  { id: "tide", cat: "capes", name: "Deep Tide", rarity: "epic", desc: "Rolling blue waves." },

  { id: "angel", cat: "wings", name: "Seraph Wings", rarity: "epic", desc: "Soft white feathers, slow flap." },
  { id: "demon", cat: "wings", name: "Ember Wings", rarity: "epic", desc: "Dark wings edged in red." },
  { id: "neon", cat: "wings", name: "Neon Circuit Wings", rarity: "legendary", desc: "Glowing wire-frame wings." },
  { id: "phoenix", cat: "wings", name: "Phoenix Wings", rarity: "legendary", desc: "Feathers of living fire." },
  { id: "crystal", cat: "wings", name: "Glacier Wings", rarity: "epic", desc: "Ice-blue crystal feathers." },

  { id: "halo", cat: "head", name: "Gold Halo", rarity: "rare", desc: "Floats and glows above you." },
  { id: "crown", cat: "head", name: "King's Crown", rarity: "epic", desc: "Gold crown with gems." },
  { id: "horns", cat: "head", name: "Hellfire Horns", rarity: "rare", desc: "Curved red horns." },
  { id: "visor", cat: "head", name: "Cyber Visor", rarity: "rare", desc: "A scanner sweeps the lens." },
  { id: "flamehair", cat: "head", name: "Flame Crown", rarity: "legendary", desc: "A crown of dancing fire." },
  { id: "wizard", cat: "head", name: "Starlight Hat", rarity: "epic", desc: "A pointed hat with twinkling stars." },
  { id: "phones", cat: "head", name: "Pulse Headphones", rarity: "common", desc: "Cups glow to the beat." },

  { id: "reactor", cat: "chest", name: "Arc Reactor", rarity: "epic", desc: "Pulsing energy core." },
  { id: "heart", cat: "chest", name: "Heart Core", rarity: "rare", desc: "A beating red heart." },
  { id: "titan", cat: "chest", name: "Titan Plate", rarity: "epic", desc: "Heavy plate with gold trim." },
  { id: "vest", cat: "chest", name: "Neon Vest", rarity: "rare", desc: "Light lines run down the vest." },
  { id: "scales", cat: "chest", name: "Dragon Scale", rarity: "legendary", desc: "Green scales that shimmer." },

  { id: "blade", cat: "hand", name: "Light Blade", rarity: "epic", desc: "A humming cyan energy blade." },
  { id: "staff", cat: "hand", name: "Orb Staff", rarity: "rare", desc: "A staff with a pulsing orb." },
  { id: "lantern", cat: "hand", name: "Spirit Lantern", rarity: "common", desc: "A swinging warm lantern." },
  { id: "torch", cat: "hand", name: "Eternal Torch", rarity: "rare", desc: "A flame that never dies." },
  { id: "katana", cat: "hand", name: "Moon Katana", rarity: "legendary", desc: "A pale blade with a red grip." },

  { id: "backpack", cat: "pack", name: "Explorer Pack", rarity: "common", desc: "A sturdy leather backpack." },
  { id: "jetpack", cat: "pack", name: "Rocket Jetpack", rarity: "legendary", desc: "Twin thrusters with real flames." },
  { id: "quiver", cat: "pack", name: "Hunter Quiver", rarity: "rare", desc: "A quiver of feathered arrows." },
  { id: "banner", cat: "pack", name: "War Banner", rarity: "epic", desc: "A flag that waves behind you." },

  { id: "cat", cat: "pets", name: "Ember Cat", rarity: "rare", desc: "A cat with a swishing tail." },
  { id: "dog", cat: "pets", name: "Buddy Pup", rarity: "common", desc: "A pup with a wagging tail." },
  { id: "slime", cat: "pets", name: "Jelly Slime", rarity: "common", desc: "A bouncy green slime." },
  { id: "owl", cat: "pets", name: "Night Owl", rarity: "epic", desc: "A hovering owl with wide eyes." },
  { id: "dragon", cat: "pets", name: "Baby Dragon", rarity: "legendary", desc: "Flaps along and puffs tiny flames." },
  { id: "ghost", cat: "pets", name: "Friendly Ghost", rarity: "rare", desc: "A floaty, wobbly ghost." },
  { id: "robot", cat: "pets", name: "Pocket Bot", rarity: "epic", desc: "A hovering bot with a blinking light." },

  { id: "wave", cat: "emotes", name: "Blanc Wave", rarity: "common", desc: "A friendly hello." },
  { id: "dance", cat: "emotes", name: "Neon Groove", rarity: "rare", desc: "Hop, sway and swing." },
  { id: "spin", cat: "emotes", name: "Vortex Spin", rarity: "epic", desc: "Spin in place, arms wide." },
  { id: "flex", cat: "emotes", name: "Power Flex", rarity: "rare", desc: "Show off with sparkles." },
  { id: "float", cat: "emotes", name: "Zero-G Levitate", rarity: "legendary", desc: "Rise off the ground." },
  { id: "victory", cat: "emotes", name: "Victory Jump", rarity: "epic", desc: "Jump high, confetti falls." },
];

export const byCat = (c: Cat) => ITEMS.filter((i) => i.cat === c);
export const findItem = (id: string) => ITEMS.find((i) => i.id === id);

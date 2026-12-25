export const REPO = "anjalifredy-ai/Blanc-Launcher";
export const RELEASES_URL = `https://github.com/${REPO}/releases`;
export const GITHUB_URL = `https://github.com/${REPO}`;

export type Page = "home" | "download" | "features" | "faq" | "about" | "developers" | "store" | "item" | "cart" | "checkout" | "success" | "orders" | "multiplayer";
export const PAGES: { id: Page; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "download", label: "Download" },
  { id: "features", label: "Features" },
  { id: "multiplayer", label: "Multiplayer" },
  { id: "faq", label: "FAQ" },
  { id: "about", label: "About" },
  { id: "developers", label: "Developers" },
  { id: "store", label: "Store" },
];

export const FEATURES = [
  { icon: "⚡", title: "Fast, premium launcher", text: "A clean Lunar-style home, one-tap launch, quick instance picker and a built-in mod manager for mods, resource packs and shaders." },
  { icon: "🤖", title: "AI bots", text: "Drop up to 8 bots into your world. They chat in Hindi, Hinglish or English, build houses, gather wood and fight with sword, mace, spear, axe, crystal or nethpot styles." },
  { icon: "🎙️", title: "Voice chat with bots", text: "Bots speak out loud in different voices and emotions, and you can talk back with the in-game mic button." },
  { icon: "🧱", title: "Every version", text: "Vanilla, Fabric, Forge and more. Pick a version from a banner grid and create an instance in one tap." },
  { icon: "🦀", title: "Rust Edition", text: "Starling's Rust edition ships inside Blanc with resource-pack and shader install built in." },
  { icon: "🌍", title: "Worlds & servers", text: "Share a world, join friends and keep your server list right on the home screen." },
];

export const FAQ = [
  { q: "Is Blanc Launcher free?", a: "Yes. Everything in the launcher is free to use." },
  { q: "Which devices does it run on?", a: "Blanc Launcher is an Android launcher for Minecraft: Java Edition. Grab the latest APK from the Download page." },
  { q: "Which Minecraft versions have AI bots?", a: "Bots currently work on Fabric 1.21.11. More versions need separate builds and are on the roadmap." },
  { q: "Do I need to buy Minecraft?", a: "Blanc is a launcher, not a copy of the game. You should own Minecraft and respect Mojang's terms." },
  { q: "Are the bots real AI?", a: "They are smart scripted players: they understand common keywords in several languages and react with emotion. They are not a large language model." },
  { q: "Can I install Java mods in the Rust Edition?", a: "No. Rust Edition uses its own mod formats. Resource packs and shaders from the launcher are supported." },
  { q: "Something broke. Where do I report it?", a: "Open an issue on our GitHub with your launcher log and the version you were playing." },
];

export const DEVS = [
  { name: "Remon", role: "Founder & Lead Developer", bio: "Builds Blanc Launcher, the AI bots and this site, mostly from a phone.", github: "anjalifredy-ai", initial: "R" },
];

export const BENTO = [
  { id: "launcher", icon: "⚡", title: "One-tap premium launcher", text: "A clean home with a big LAUNCH button, a quick instance picker popup and a banner grid for creating new versions.", size: "wide" },
  { id: "bots", icon: "🤖", title: "AI bots (up to 8)", text: "Real fake players that gather wood, craft tools, build a house and duel with human-like PvP.", size: "tall" },
  { id: "voice", icon: "🎙️", title: "Talking bots", text: "Every bot has its own voice and emotion. Talk back with the in-game mic button.", size: "small" },
  { id: "mods", icon: "🧩", title: "Mod manager", text: "Enable, disable or delete mods, resource packs and shaders in one place.", size: "small" },
  { id: "browse", icon: "🔎", title: "Built-in browser", text: "Browse mods, packs and shaders with a wide row layout and a green INSTALL button.", size: "small" },
  { id: "rust", icon: "🦀", title: "Rust Edition", text: "Starling's Rust edition bundled inside Blanc, with resource pack and shader install.", size: "small" },
  { id: "render", icon: "🎮", title: "Renderer choice", text: "Pick LTW, MobileGlues, Zink or GL4ES to match your phone's GPU.", size: "wide" },
  { id: "look", icon: "🎨", title: "Skins, capes & looks", text: "Cursor presets, wallpapers, animations and up to 120 Hz refresh.", size: "small" },
  { id: "worlds", icon: "🌍", title: "Worlds & servers", text: "Share a world and keep your server list right on the home screen.", size: "small" },
];

export const BOT_STYLES = ["Sword", "Mace", "Spear", "Axe", "Crystal", "Nethpot", "Elytra-mace"];

export const BOT_LINES: { who: string; text: string; mood: string }[] = [
  { who: "Rahul", text: "bhai ghar ban gaya, aa ja andar", mood: "happy" },
  { who: "You", text: "duel karega?", mood: "" },
  { who: "Rahul", text: "chal aaja, mace nikal raha hu!", mood: "excited" },
  { who: "Aman", text: "pehle shield utha lena", mood: "smug" },
  { who: "Rahul", text: "arre yaar, totem pop ho gaya", mood: "pain" },
  { who: "Rahul", text: "ek aur round? ab nahi harunga", mood: "angry" },
];

export const RENDERERS = [
  { name: "LTW", note: "Default on 1.17+" },
  { name: "MobileGlues", note: "Great on Mali GPUs" },
  { name: "Zink", note: "Vulkan, best on Adreno" },
  { name: "GL4ES", note: "Older versions" },
];

export const ROADMAP: { stage: "done" | "now" | "next"; title: string; text: string }[] = [
  { stage: "done", title: "Premium home & mod manager", text: "New home, instance picker, banner version grid and mod manager." },
  { stage: "done", title: "AI bots with voice", text: "Bots that build, fight and talk on Fabric 1.21.11." },
  { stage: "now", title: "Bots on more versions", text: "Separate builds so bots work beyond 1.21.11." },
  { stage: "now", title: "Rust Edition polish", text: "Smoother setup and more of Starling inside Blanc." },
  { stage: "next", title: "Free server hosting", text: "Spin up a server from the launcher and share it by name." },
  { stage: "next", title: "Blanc Store", text: "Capes, cosmetics and more. Drops soon." },
];

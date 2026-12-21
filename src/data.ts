export const REPO = "anjalifredy-ai/Blanc-Launcher";
export const RELEASES_URL = `https://github.com/${REPO}/releases`;
export const GITHUB_URL = `https://github.com/${REPO}`;

export type Page = "home" | "download" | "features" | "faq" | "about" | "developers" | "store";
export const PAGES: { id: Page; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "download", label: "Download" },
  { id: "features", label: "Features" },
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

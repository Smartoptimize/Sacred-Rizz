export interface Avatar {
  id: string;
  name: string;
  category: "free" | "premium";
  imageUrl: string;
  apCost: number;
  rarity: "common" | "rare" | "epic" | "legendary";
  unlockRequirement?: string;
}

export const freeAvatars: Avatar[] = [
  { id: "flame-heart", name: "Flame Heart", category: "free", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=flame&backgroundColor=f04d98", apCost: 0, rarity: "common" },
  { id: "mystic-rose", name: "Mystic Rose", category: "free", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=rose&backgroundColor=8b5cf6", apCost: 0, rarity: "common" },
  { id: "starlight", name: "Starlight", category: "free", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=star&backgroundColor=f59e0b", apCost: 0, rarity: "common" },
  { id: "ocean-wave", name: "Ocean Wave", category: "free", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=ocean&backgroundColor=3b82f6", apCost: 0, rarity: "common" },
  { id: "cosmic-swirl", name: "Cosmic Swirl", category: "free", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=cosmic&backgroundColor=6366f1", apCost: 0, rarity: "common" },
  { id: "sunset-glow", name: "Sunset Glow", category: "free", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=sunset&backgroundColor=f97316", apCost: 0, rarity: "common" },
  { id: "emerald-dream", name: "Emerald Dream", category: "free", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=emerald&backgroundColor=10b981", apCost: 0, rarity: "common" },
  { id: "velvet-night", name: "Velvet Night", category: "free", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=velvet&backgroundColor=1e1b4b", apCost: 0, rarity: "common" },
];

export const premiumAvatars: Avatar[] = [
  { id: "golden-crown", name: "Golden Crown", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=crown&backgroundColor=eab308&shape=circle", apCost: 500, rarity: "rare", unlockRequirement: "Show your royal rizz" },
  { id: "phoenix-flame", name: "Phoenix Flame", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=phoenix&backgroundColor=ef4444&shape=circle", apCost: 500, rarity: "rare", unlockRequirement: "Rise from rejection" },
  { id: "diamond-soul", name: "Diamond Soul", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=diamond&backgroundColor=0ea5e9&shape=circle", apCost: 750, rarity: "rare", unlockRequirement: "Unbreakable confidence" },
  { id: "midnight-mystery", name: "Midnight Mystery", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=midnight&backgroundColor=312e81&shape=circle", apCost: 750, rarity: "rare", unlockRequirement: "Master the art of intrigue" },
  { id: "cupid-arrow", name: "Cupid's Arrow", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=cupid&backgroundColor=ec4899&shape=circle", apCost: 1000, rarity: "epic", unlockRequirement: "Never miss your shot" },
  { id: "siren-song", name: "Siren Song", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=siren&backgroundColor=14b8a6&shape=circle", apCost: 1000, rarity: "epic", unlockRequirement: "Voice that captivates" },
  { id: "thunder-heart", name: "Thunder Heart", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=thunder&backgroundColor=7c3aed&shape=circle", apCost: 1000, rarity: "epic", unlockRequirement: "Electrifying presence" },
  { id: "aurora-spirit", name: "Aurora Spirit", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=aurora&backgroundColor=22d3ee&shape=circle", apCost: 1250, rarity: "epic", unlockRequirement: "Dance with the cosmos" },
  { id: "dragon-charm", name: "Dragon Charm", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=dragon&backgroundColor=dc2626&shape=circle", apCost: 1250, rarity: "epic", unlockRequirement: "Fierce and irresistible" },
  { id: "moonlight-aura", name: "Moonlight Aura", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=moonlight&backgroundColor=6366f1&shape=circle", apCost: 1500, rarity: "epic", unlockRequirement: "Glow in any room" },
  { id: "celestial-king", name: "Celestial King", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=celestialking&backgroundColor=fbbf24&shape=circle", apCost: 2000, rarity: "legendary", unlockRequirement: "Rule the stars" },
  { id: "goddess-grace", name: "Goddess Grace", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=goddess&backgroundColor=e11d48&shape=circle", apCost: 2000, rarity: "legendary", unlockRequirement: "Divine presence" },
  { id: "shadow-prince", name: "Shadow Prince", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=shadowprince&backgroundColor=1f2937&shape=circle", apCost: 2500, rarity: "legendary", unlockRequirement: "Mystery incarnate" },
  { id: "love-wizard", name: "Love Wizard", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=wizard&backgroundColor=a855f7&shape=circle", apCost: 2500, rarity: "legendary", unlockRequirement: "Cast spells of attraction" },
  { id: "eternal-flame", name: "Eternal Flame", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=eternal&backgroundColor=f97316&shape=circle", apCost: 3000, rarity: "legendary", unlockRequirement: "Passion that never dies" },
  { id: "angel-whisper", name: "Angel Whisper", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=angel&backgroundColor=fce7f3&shape=circle", apCost: 3000, rarity: "legendary", unlockRequirement: "Words from heaven" },
  { id: "chaos-king", name: "Chaos King", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=chaos&backgroundColor=7f1d1d&shape=circle", apCost: 3500, rarity: "legendary", unlockRequirement: "Embrace the unpredictable" },
  { id: "dream-weaver", name: "Dream Weaver", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=dreamweaver&backgroundColor=4c1d95&shape=circle", apCost: 3500, rarity: "legendary", unlockRequirement: "Create fantasies" },
  { id: "rizz-god", name: "Rizz God", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=rizzgod&backgroundColor=f04d98&shape=circle", apCost: 5000, rarity: "legendary", unlockRequirement: "Ultimate charmer" },
  { id: "sacred-soul", name: "Sacred Soul", category: "premium", imageUrl: "https://api.dicebear.com/7.x/shapes/svg?seed=sacredsoul&backgroundColor=be185d&shape=circle", apCost: 5000, rarity: "legendary", unlockRequirement: "The chosen one" },
];

export const allAvatars = [...freeAvatars, ...premiumAvatars];

export function getAvatarById(id: string): Avatar | undefined {
  return allAvatars.find(a => a.id === id);
}

export function getRarityColor(rarity: Avatar["rarity"]): string {
  switch (rarity) {
    case "common": return "text-gray-400 border-gray-400/30";
    case "rare": return "text-blue-400 border-blue-400/30";
    case "epic": return "text-purple-400 border-purple-400/30";
    case "legendary": return "text-amber-400 border-amber-400/30";
  }
}

export function getRarityGlow(rarity: Avatar["rarity"]): string {
  switch (rarity) {
    case "common": return "";
    case "rare": return "shadow-blue-400/30 shadow-lg";
    case "epic": return "shadow-purple-400/30 shadow-xl";
    case "legendary": return "shadow-amber-400/50 shadow-2xl animate-pulse";
  }
}

import { storage } from "../storage";

const ZODIAC_SIGNS = [
  { sign: "Aries", element: "Fire", modality: "Cardinal", start: [3, 21], end: [4, 19] },
  { sign: "Taurus", element: "Earth", modality: "Fixed", start: [4, 20], end: [5, 20] },
  { sign: "Gemini", element: "Air", modality: "Mutable", start: [5, 21], end: [6, 20] },
  { sign: "Cancer", element: "Water", modality: "Cardinal", start: [6, 21], end: [7, 22] },
  { sign: "Leo", element: "Fire", modality: "Fixed", start: [7, 23], end: [8, 22] },
  { sign: "Virgo", element: "Earth", modality: "Mutable", start: [8, 23], end: [9, 22] },
  { sign: "Libra", element: "Air", modality: "Cardinal", start: [9, 23], end: [10, 22] },
  { sign: "Scorpio", element: "Water", modality: "Fixed", start: [10, 23], end: [11, 21] },
  { sign: "Sagittarius", element: "Fire", modality: "Mutable", start: [11, 22], end: [12, 21] },
  { sign: "Capricorn", element: "Earth", modality: "Cardinal", start: [12, 22], end: [1, 19] },
  { sign: "Aquarius", element: "Air", modality: "Fixed", start: [1, 20], end: [2, 18] },
  { sign: "Pisces", element: "Water", modality: "Mutable", start: [2, 19], end: [3, 20] },
];

const MOON_SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const RISING_SIGNS = MOON_SIGNS;

const HUMAN_DESIGN_TYPES = [
  { type: "Generator", strategy: "Wait to Respond", authority: "Sacral", signature: "Satisfaction", notSelfTheme: "Frustration" },
  { type: "Manifesting Generator", strategy: "Wait to Respond + Inform", authority: "Sacral", signature: "Satisfaction", notSelfTheme: "Frustration" },
  { type: "Projector", strategy: "Wait for the Invitation", authority: "Splenic/Emotional/Self-Projected", signature: "Success", notSelfTheme: "Bitterness" },
  { type: "Manifestor", strategy: "Inform Before Acting", authority: "Emotional/Splenic/Ego", signature: "Peace", notSelfTheme: "Anger" },
  { type: "Reflector", strategy: "Wait a Lunar Cycle", authority: "Lunar", signature: "Surprise", notSelfTheme: "Disappointment" },
];

const HD_PROFILES = ["1/3", "1/4", "2/4", "2/5", "3/5", "3/6", "4/6", "4/1", "5/1", "5/2", "6/2", "6/3"];

const ARCHETYPES = [
  "The Mystic Lover", "The Passionate Warrior", "The Dreamy Poet", "The Grounded Sage",
  "The Magnetic Healer", "The Playful Seducer", "The Deep Philosopher", "The Wild Adventurer",
  "The Nurturing Empath", "The Creative Visionary", "The Loyal Protector", "The Mysterious Enchanter"
];

const NICKNAME_ADJECTIVES = [
  "Cosmic", "Starlit", "Lunar", "Solar", "Mystic", "Radiant", "Ethereal", "Enchanted",
  "Golden", "Twilight", "Velvet", "Crystal", "Divine", "Sacred", "Phoenix", "Aurora"
];

const NICKNAME_NOUNS = [
  "Soul", "Heart", "Spirit", "Flame", "Rose", "Star", "Moon", "Sun", "Storm",
  "River", "Dream", "Phoenix", "Dove", "Wolf", "Raven", "Serpent"
];

const LOVE_CARDS = [
  { card: "The Eternal Flame", suit: "Hearts", meaning: "You love with fierce intensity. Your passion is magnetic and transformative, drawing others into your warmth." },
  { card: "The Moonlit Garden", suit: "Hearts", meaning: "You nurture love with patience. Relationships blossom under your care, growing deeper with time." },
  { card: "The Dancing Stars", suit: "Hearts", meaning: "You bring joy and spontaneity to love. Your playful spirit keeps romance alive and exciting." },
  { card: "The Ocean Depths", suit: "Hearts", meaning: "You love with profound emotional depth. Your connections are soulful and transcendent." },
  { card: "The Golden Crown", suit: "Diamonds", meaning: "You love with generosity and grace. Your partnerships are marked by mutual respect and admiration." },
  { card: "The Rising Phoenix", suit: "Diamonds", meaning: "You transform through love. Each relationship helps you become more fully yourself." },
  { card: "The Sacred Mirror", suit: "Diamonds", meaning: "You seek a love that reflects your deepest self. Your ideal partner is your equal and complement." },
  { card: "The Velvet Storm", suit: "Spades", meaning: "You bring intensity and passion. Your love is bold, challenging partners to grow." },
  { card: "The Silent Forest", suit: "Spades", meaning: "You love with quiet strength. Your presence is grounding, offering stability and peace." },
  { card: "The Crystal Tower", suit: "Spades", meaning: "You value clarity and honesty in love. Communication is your love language." },
  { card: "The Wandering Muse", suit: "Clubs", meaning: "You inspire others through love. Your creative spirit attracts those seeking adventure." },
  { card: "The Ancient Oak", suit: "Clubs", meaning: "You build lasting love. Your relationships are rooted in loyalty and enduring commitment." },
];

export function calculateLoveCard(birthDate: Date): { card: string; suit: string; meaning: string } {
  const dayOfYear = Math.floor((birthDate.getTime() - new Date(birthDate.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const birthMonth = birthDate.getMonth();
  const birthDay = birthDate.getDate();
  
  const loveCardIndex = (dayOfYear + birthMonth + birthDay) % LOVE_CARDS.length;
  return LOVE_CARDS[loveCardIndex];
}

export function getSunSign(birthDate: Date): { sign: string; element: string; modality: string } {
  const month = birthDate.getMonth() + 1;
  const day = birthDate.getDate();

  for (const zodiac of ZODIAC_SIGNS) {
    const [startMonth, startDay] = zodiac.start;
    const [endMonth, endDay] = zodiac.end;

    if (startMonth <= endMonth) {
      if ((month === startMonth && day >= startDay) || (month === endMonth && day <= endDay) ||
          (month > startMonth && month < endMonth)) {
        return { sign: zodiac.sign, element: zodiac.element, modality: zodiac.modality };
      }
    } else {
      if ((month === startMonth && day >= startDay) || (month === endMonth && day <= endDay) ||
          month > startMonth || month < endMonth) {
        return { sign: zodiac.sign, element: zodiac.element, modality: zodiac.modality };
      }
    }
  }
  return { sign: "Unknown", element: "Unknown", modality: "Unknown" };
}

export function getMoonSign(birthDate: Date, birthTime?: string): string {
  const dayOfYear = Math.floor((birthDate.getTime() - new Date(birthDate.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const moonCycle = (dayOfYear + (birthTime ? parseInt(birthTime.split(':')[0]) : 12)) % 12;
  return MOON_SIGNS[moonCycle];
}

export function getRisingSign(birthDate: Date, birthTime?: string): string {
  if (!birthTime) return "Unknown (requires birth time)";
  const hour = parseInt(birthTime.split(':')[0]);
  const month = birthDate.getMonth();
  const risingIndex = (Math.floor(hour / 2) + month) % 12;
  return RISING_SIGNS[risingIndex];
}

export function getVenusSign(birthDate: Date): string {
  const year = birthDate.getFullYear();
  const month = birthDate.getMonth();
  const offset = (year + month) % 12;
  return MOON_SIGNS[offset];
}

export function getMarsSign(birthDate: Date): string {
  const year = birthDate.getFullYear();
  const day = birthDate.getDate();
  const offset = (year + day) % 12;
  return MOON_SIGNS[offset];
}

export function getMercurySign(birthDate: Date): string {
  const month = birthDate.getMonth();
  const day = birthDate.getDate();
  const offset = (month + Math.floor(day / 3)) % 12;
  return MOON_SIGNS[offset];
}

export function calculateHumanDesign(birthDate: Date, birthTime?: string): {
  type: string;
  strategy: string;
  authority: string;
  profile: string;
  signature: string;
  notSelfTheme: string;
  definition: string;
  incarnationCross: string;
} {
  const dayOfYear = Math.floor((birthDate.getTime() - new Date(birthDate.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const hour = birthTime ? parseInt(birthTime.split(':')[0]) : 12;
  
  const typeIndex = (dayOfYear + hour) % HUMAN_DESIGN_TYPES.length;
  const hdType = HUMAN_DESIGN_TYPES[typeIndex];
  
  const profileIndex = (birthDate.getDate() + birthDate.getMonth()) % HD_PROFILES.length;
  const profile = HD_PROFILES[profileIndex];
  
  const definitions = ["Single Definition", "Split Definition", "Triple Split", "Quadruple Split", "No Definition"];
  const defIndex = (dayOfYear + birthDate.getFullYear()) % definitions.length;
  
  const crosses = [
    "Right Angle Cross of Planning", "Right Angle Cross of Consciousness", "Left Angle Cross of Education",
    "Juxtaposition Cross of Contribution", "Right Angle Cross of The Sleeping Phoenix", "Left Angle Cross of Revolution"
  ];
  const crossIndex = (birthDate.getMonth() + birthDate.getDate()) % crosses.length;
  
  return {
    type: hdType.type,
    strategy: hdType.strategy,
    authority: hdType.authority,
    profile,
    signature: hdType.signature,
    notSelfTheme: hdType.notSelfTheme,
    definition: definitions[defIndex],
    incarnationCross: crosses[crossIndex],
  };
}

export function generateArchetype(sunSign: string, moonSign: string, hdType: string): string {
  const index = (sunSign.length + moonSign.length + hdType.length) % ARCHETYPES.length;
  return ARCHETYPES[index];
}

export function generateNickname(sunSign: string, hdType: string, mbti?: string): string {
  const adjIndex = (sunSign.charCodeAt(0) + (mbti ? mbti.charCodeAt(0) : 0)) % NICKNAME_ADJECTIVES.length;
  const nounIndex = (hdType.charCodeAt(0) + sunSign.length) % NICKNAME_NOUNS.length;
  return `${NICKNAME_ADJECTIVES[adjIndex]} ${NICKNAME_NOUNS[nounIndex]}`;
}

export async function calculateAndSaveAstroProfile(userId: string): Promise<any> {
  const birthData = await storage.getUserBirthData(userId);
  if (!birthData || !birthData.birthDate) {
    return null;
  }

  const birthDate = new Date(birthData.birthDate);
  const sunData = getSunSign(birthDate);
  const moonSign = getMoonSign(birthDate, birthData.birthTime || undefined);
  const risingSign = getRisingSign(birthDate, birthData.birthTime || undefined);
  const venusSign = getVenusSign(birthDate);
  const marsSign = getMarsSign(birthDate);
  const mercurySign = getMercurySign(birthDate);
  
  const hdData = calculateHumanDesign(birthDate, birthData.birthTime || undefined);
  const archetype = generateArchetype(sunData.sign, moonSign, hdData.type);
  const loveCardData = calculateLoveCard(birthDate);

  const astroProfile = await storage.upsertUserAstroProfile(userId, {
    sunSign: sunData.sign,
    moonSign,
    risingSign,
    venusSign,
    marsSign,
    mercurySign,
    dominantElement: sunData.element,
    dominantModality: sunData.modality,
    astroArchetype: archetype,
    loveCard: loveCardData.card,
    loveCardSuit: loveCardData.suit,
    loveCardMeaning: loveCardData.meaning,
    fullChart: {
      sun: sunData,
      moon: moonSign,
      rising: risingSign,
      venus: venusSign,
      mars: marsSign,
      mercury: mercurySign,
    },
  });

  const humanDesign = await storage.upsertUserHumanDesign(userId, {
    type: hdData.type,
    strategy: hdData.strategy,
    authority: hdData.authority,
    profile: hdData.profile,
    definition: hdData.definition,
    notSelfTheme: hdData.notSelfTheme,
    signature: hdData.signature,
    incarnationCross: hdData.incarnationCross,
  });

  const personalityDims = await storage.getUserPersonalityDimensions(userId);
  const mbti = personalityDims.find(p => p.framework === 'mbti')?.primaryType || undefined;
  const nickname = generateNickname(sunData.sign, hdData.type, mbti);
  
  await storage.updateUser(userId, { 
    personaNickname: nickname,
    profileComplete: true,
  });

  return {
    astroProfile,
    humanDesign,
    nickname,
    archetype,
  };
}

export function getElementCompatibility(element1: string, element2: string): number {
  const compatibilityMap: Record<string, Record<string, number>> = {
    Fire: { Fire: 85, Air: 90, Earth: 50, Water: 40 },
    Earth: { Earth: 85, Water: 90, Fire: 50, Air: 40 },
    Air: { Air: 85, Fire: 90, Water: 50, Earth: 40 },
    Water: { Water: 85, Earth: 90, Air: 50, Fire: 40 },
  };
  return compatibilityMap[element1]?.[element2] || 50;
}

export function getHDTypeCompatibility(type1: string, type2: string): number {
  const compatibilityMap: Record<string, Record<string, number>> = {
    Generator: { Generator: 80, "Manifesting Generator": 85, Projector: 90, Manifestor: 70, Reflector: 75 },
    "Manifesting Generator": { Generator: 85, "Manifesting Generator": 80, Projector: 85, Manifestor: 75, Reflector: 70 },
    Projector: { Generator: 90, "Manifesting Generator": 85, Projector: 70, Manifestor: 80, Reflector: 85 },
    Manifestor: { Generator: 70, "Manifesting Generator": 75, Projector: 80, Manifestor: 60, Reflector: 75 },
    Reflector: { Generator: 75, "Manifesting Generator": 70, Projector: 85, Manifestor: 75, Reflector: 80 },
  };
  return compatibilityMap[type1]?.[type2] || 60;
}

export async function calculateCompatibility(userAId: string, userBId: string): Promise<{
  overallScore: number;
  astroScore: number;
  humanDesignScore: number;
  personalityScore: number;
  breakdown: any;
}> {
  const [astroA, astroB] = await Promise.all([
    storage.getUserAstroProfile(userAId),
    storage.getUserAstroProfile(userBId),
  ]);

  const [hdA, hdB] = await Promise.all([
    storage.getUserHumanDesign(userAId),
    storage.getUserHumanDesign(userBId),
  ]);

  const [personalityA, personalityB] = await Promise.all([
    storage.getUserPersonalityDimensions(userAId),
    storage.getUserPersonalityDimensions(userBId),
  ]);

  let astroScore = 50;
  if (astroA && astroB && astroA.dominantElement && astroB.dominantElement) {
    astroScore = getElementCompatibility(astroA.dominantElement, astroB.dominantElement);
    
    if (astroA.sunSign === astroB.sunSign) astroScore += 5;
    if (astroA.moonSign === astroB.moonSign) astroScore += 10;
    if (astroA.venusSign === astroB.marsSign || astroA.marsSign === astroB.venusSign) astroScore += 8;
    
    astroScore = Math.min(100, astroScore);
  }

  let humanDesignScore = 50;
  if (hdA && hdB && hdA.type && hdB.type) {
    humanDesignScore = getHDTypeCompatibility(hdA.type, hdB.type);
    
    if (hdA.authority === hdB.authority) humanDesignScore += 5;
    if (hdA.profile && hdB.profile) {
      const profileNums = [...hdA.profile.split('/'), ...hdB.profile.split('/')].map(Number);
      if (profileNums[0] === profileNums[3] || profileNums[1] === profileNums[2]) {
        humanDesignScore += 10;
      }
    }
    
    humanDesignScore = Math.min(100, humanDesignScore);
  }

  let personalityScore = 60;
  const mbtiA = personalityA.find(p => p.framework === 'mbti')?.primaryType;
  const mbtiB = personalityB.find(p => p.framework === 'mbti')?.primaryType;
  
  if (mbtiA && mbtiB) {
    const sharedFunctions = [...mbtiA].filter((char, i) => mbtiB[i] === char).length;
    personalityScore = 50 + (sharedFunctions * 12);
  }

  const enneagramA = personalityA.find(p => p.framework === 'enneagram')?.primaryType;
  const enneagramB = personalityB.find(p => p.framework === 'enneagram')?.primaryType;
  
  if (enneagramA && enneagramB) {
    if (enneagramA === enneagramB) personalityScore += 10;
  }

  const loveA = personalityA.find(p => p.framework === 'love_languages')?.primaryType;
  const loveB = personalityB.find(p => p.framework === 'love_languages')?.primaryType;
  
  if (loveA && loveB) {
    if (loveA === loveB) personalityScore += 15;
  }

  personalityScore = Math.min(100, personalityScore);

  const overallScore = Math.round((astroScore * 0.4) + (humanDesignScore * 0.3) + (personalityScore * 0.3));

  return {
    overallScore,
    astroScore,
    humanDesignScore,
    personalityScore,
    breakdown: {
      astrology: {
        elementCompatibility: astroA?.dominantElement && astroB?.dominantElement ? 
          `${astroA.dominantElement} + ${astroB.dominantElement}` : null,
        signSynastry: astroA?.sunSign && astroB?.sunSign ? 
          `${astroA.sunSign} + ${astroB.sunSign}` : null,
        venusMarsDynamics: astroA?.venusSign && astroB?.marsSign ?
          `Venus ${astroA.venusSign} + Mars ${astroB.marsSign}` : null,
      },
      humanDesign: {
        typeInteraction: hdA?.type && hdB?.type ? `${hdA.type} + ${hdB.type}` : null,
        strategyAlignment: hdA?.strategy && hdB?.strategy ? 
          `${hdA.strategy} meets ${hdB.strategy}` : null,
      },
      personality: {
        mbtiDynamics: mbtiA && mbtiB ? `${mbtiA} + ${mbtiB}` : null,
        enneagramConnection: enneagramA && enneagramB ? 
          `Type ${enneagramA} + Type ${enneagramB}` : null,
        loveLanguageMatch: loveA && loveB ? `${loveA} + ${loveB}` : null,
      },
    },
  };
}

export async function findCompatibleUsers(userId: string, limit: number = 10): Promise<any[]> {
  const potentialMatches = await storage.getUsersWithCompleteProfiles(userId, 50);
  
  const compatibilityResults: { user: any; compatibility: any }[] = [];
  
  for (const user of potentialMatches) {
    let cached = await storage.getCompatibilityScore(userId, user.id);
    
    if (!cached || (cached.lastCalculatedAt && 
        Date.now() - new Date(cached.lastCalculatedAt).getTime() > 7 * 24 * 60 * 60 * 1000)) {
      const compatibility = await calculateCompatibility(userId, user.id);
      
      cached = await storage.upsertCompatibilityScore({
        userAId: userId,
        userBId: user.id,
        overallScore: compatibility.overallScore,
        astroScore: compatibility.astroScore,
        humanDesignScore: compatibility.humanDesignScore,
        personalityScore: compatibility.personalityScore,
        breakdown: compatibility.breakdown,
      });
    }
    
    compatibilityResults.push({ user, compatibility: cached });
  }

  return compatibilityResults
    .sort((a, b) => (b.compatibility.overallScore || 0) - (a.compatibility.overallScore || 0))
    .slice(0, limit);
}

import { storage } from "../storage";

interface CompatibilityResult {
  overallScore: number;
  astroScore: number;
  personalityScore: number;
  breakdown: {
    mbtiMatch: number;
    enneagramMatch: number;
    loveLanguageMatch: number;
    sunSignMatch: number;
    moonSignMatch: number;
    elementMatch: number;
    loveCardMatch: number;
  };
  matchReasons: string[];
}

const ZODIAC_SIGNS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"
];

const ELEMENTS: Record<string, string> = {
  aries: "fire", leo: "fire", sagittarius: "fire",
  taurus: "earth", virgo: "earth", capricorn: "earth",
  gemini: "air", libra: "air", aquarius: "air",
  cancer: "water", scorpio: "water", pisces: "water"
};

const MODALITIES: Record<string, string> = {
  aries: "cardinal", cancer: "cardinal", libra: "cardinal", capricorn: "cardinal",
  taurus: "fixed", leo: "fixed", scorpio: "fixed", aquarius: "fixed",
  gemini: "mutable", virgo: "mutable", sagittarius: "mutable", pisces: "mutable"
};

const MBTI_COMPATIBILITY: Record<string, string[]> = {
  INFJ: ["ENFP", "ENTP", "INTJ", "INFP"],
  INFP: ["ENFJ", "ENTJ", "INFJ", "ENFP"],
  ENFJ: ["INFP", "ISFP", "ENFP", "INFJ"],
  ENFP: ["INFJ", "INTJ", "ENFJ", "INFP"],
  INTJ: ["ENFP", "ENTP", "INFP", "ENTJ"],
  INTP: ["ENTJ", "ENFJ", "ENTP", "INTJ"],
  ENTJ: ["INFP", "INTP", "ENFP", "INTJ"],
  ENTP: ["INFJ", "INTJ", "ENFJ", "INTP"],
  ISFJ: ["ESFP", "ESTP", "ISFP", "ESFJ"],
  ISFP: ["ENFJ", "ESFJ", "ESTJ", "ISFJ"],
  ESFJ: ["ISFP", "ISTP", "ESFP", "ISFJ"],
  ESFP: ["ISFJ", "ISTJ", "ESFJ", "ESTP"],
  ISTJ: ["ESFP", "ESTP", "ISFJ", "ESTJ"],
  ISTP: ["ESFJ", "ENFJ", "ESTJ", "ESTP"],
  ESTJ: ["ISFP", "ISTP", "ESFJ", "ISTJ"],
  ESTP: ["ISFJ", "ISTJ", "ESFP", "ISTP"],
};

const ENNEAGRAM_GROWTH_PAIRS: Record<string, string[]> = {
  "1": ["7", "4", "2"],
  "2": ["4", "8", "1"],
  "3": ["6", "9", "1"],
  "4": ["1", "2", "5"],
  "5": ["8", "7", "4"],
  "6": ["9", "3", "1"],
  "7": ["5", "1", "2"],
  "8": ["2", "5", "9"],
  "9": ["3", "6", "4"],
};

function getZodiacCompatibility(sign1: string | null, sign2: string | null): number {
  if (!sign1 || !sign2) return 50;
  
  const s1 = sign1.toLowerCase();
  const s2 = sign2.toLowerCase();
  
  if (s1 === s2) return 75;
  
  const element1 = ELEMENTS[s1];
  const element2 = ELEMENTS[s2];
  
  if (element1 === element2) return 85;
  
  const compatibleElements: Record<string, string[]> = {
    fire: ["air", "fire"],
    air: ["fire", "air"],
    earth: ["water", "earth"],
    water: ["earth", "water"],
  };
  
  if (compatibleElements[element1]?.includes(element2)) return 75;
  
  const idx1 = ZODIAC_SIGNS.indexOf(s1);
  const idx2 = ZODIAC_SIGNS.indexOf(s2);
  
  if (idx1 === -1 || idx2 === -1) return 50;
  
  const diff = Math.abs(idx1 - idx2);
  const opposites = diff === 6;
  if (opposites) return 70;
  
  const trines = diff === 4 || diff === 8;
  if (trines) return 80;
  
  const sextiles = diff === 2 || diff === 10;
  if (sextiles) return 70;
  
  const squares = diff === 3 || diff === 9;
  if (squares) return 45;
  
  return 55;
}

function getMBTICompatibility(type1: string | null, type2: string | null): number {
  if (!type1 || !type2) return 50;
  
  const t1 = type1.toUpperCase();
  const t2 = type2.toUpperCase();
  
  const compatible1 = MBTI_COMPATIBILITY[t1] || [];
  const compatible2 = MBTI_COMPATIBILITY[t2] || [];
  
  if (compatible1.includes(t2) && compatible2.includes(t1)) return 90;
  if (compatible1.includes(t2) || compatible2.includes(t1)) return 75;
  
  let sharedFunctions = 0;
  for (let i = 0; i < 4; i++) {
    if (t1[i] === t2[i]) sharedFunctions++;
  }
  
  if (sharedFunctions >= 3) return 70;
  if (sharedFunctions >= 2) return 60;
  
  return 50;
}

function getEnneagramCompatibility(type1: string | null, type2: string | null): number {
  if (!type1 || !type2) return 50;
  
  const t1 = type1.replace(/\D/g, "");
  const t2 = type2.replace(/\D/g, "");
  
  if (!t1 || !t2) return 50;
  
  if (t1 === t2) return 70;
  
  const growth1 = ENNEAGRAM_GROWTH_PAIRS[t1] || [];
  const growth2 = ENNEAGRAM_GROWTH_PAIRS[t2] || [];
  
  if (growth1.includes(t2) && growth2.includes(t1)) return 90;
  if (growth1.includes(t2) || growth2.includes(t1)) return 75;
  
  return 55;
}

function getLoveLanguageCompatibility(ll1: string | null, ll2: string | null): number {
  if (!ll1 || !ll2) return 50;
  
  if (ll1.toLowerCase() === ll2.toLowerCase()) return 85;
  
  const reciprocal: Record<string, string[]> = {
    "words of affirmation": ["quality time", "acts of service"],
    "quality time": ["words of affirmation", "physical touch"],
    "physical touch": ["quality time", "words of affirmation"],
    "acts of service": ["words of affirmation", "gifts"],
    "gifts": ["acts of service", "physical touch"],
  };
  
  if (reciprocal[ll1.toLowerCase()]?.includes(ll2.toLowerCase())) return 75;
  
  return 60;
}

function getLoveCardCompatibility(card1: string | null, suit1: string | null, card2: string | null, suit2: string | null): number {
  if (!card1 || !card2) return 50;
  
  if (card1 === card2) return 95;
  
  if (!suit1 || !suit2) return 60;
  
  const s1 = suit1.toLowerCase();
  const s2 = suit2.toLowerCase();
  
  if (s1 === s2) return 85;
  
  const compatibleSuits: Record<string, string[]> = {
    hearts: ["diamonds", "hearts"],
    diamonds: ["hearts", "clubs"],
    clubs: ["diamonds", "spades"],
    spades: ["clubs", "hearts"],
  };
  
  if (compatibleSuits[s1]?.includes(s2)) return 75;
  
  return 55;
}

export async function calculateCompatibility(
  userId1: string,
  userId2: string
): Promise<CompatibilityResult> {
  const [astro1, astro2, personality1, personality2] = await Promise.all([
    storage.getUserAstroProfile(userId1),
    storage.getUserAstroProfile(userId2),
    storage.getUserPersonalityDimensions(userId1),
    storage.getUserPersonalityDimensions(userId2),
  ]);
  
  const mbti1 = personality1?.find(p => p.framework === "mbti")?.primaryType;
  const mbti2 = personality2?.find(p => p.framework === "mbti")?.primaryType;
  
  const enneagram1 = personality1?.find(p => p.framework === "enneagram")?.primaryType;
  const enneagram2 = personality2?.find(p => p.framework === "enneagram")?.primaryType;
  
  const loveLanguage1 = personality1?.find(p => p.framework === "love_language")?.primaryType;
  const loveLanguage2 = personality2?.find(p => p.framework === "love_language")?.primaryType;
  
  const sunSignMatch = getZodiacCompatibility(astro1?.sunSign || null, astro2?.sunSign || null);
  const moonSignMatch = getZodiacCompatibility(astro1?.moonSign || null, astro2?.moonSign || null);
  
  let elementMatch = 50;
  if (astro1?.dominantElement && astro2?.dominantElement) {
    const e1 = astro1.dominantElement.toLowerCase();
    const e2 = astro2.dominantElement.toLowerCase();
    if (e1 === e2) elementMatch = 80;
    else {
      const compatible: Record<string, string[]> = {
        fire: ["air"], air: ["fire"], earth: ["water"], water: ["earth"]
      };
      if (compatible[e1]?.includes(e2)) elementMatch = 75;
    }
  }
  
  const loveCardMatch = getLoveCardCompatibility(
    astro1?.loveCard || null, 
    astro1?.loveCardSuit || null,
    astro2?.loveCard || null,
    astro2?.loveCardSuit || null
  );
  
  const mbtiMatch = getMBTICompatibility(mbti1 || null, mbti2 || null);
  const enneagramMatch = getEnneagramCompatibility(enneagram1 || null, enneagram2 || null);
  const loveLanguageMatch = getLoveLanguageCompatibility(loveLanguage1 || null, loveLanguage2 || null);
  
  const astroScore = Math.round((sunSignMatch * 0.3) + (moonSignMatch * 0.25) + (elementMatch * 0.2) + (loveCardMatch * 0.25));
  const personalityScore = Math.round((mbtiMatch * 0.4) + (enneagramMatch * 0.3) + (loveLanguageMatch * 0.3));
  
  const overallScore = Math.round((astroScore * 0.4) + (personalityScore * 0.6));
  
  const matchReasons: string[] = [];
  
  if (sunSignMatch >= 80) {
    matchReasons.push(`Your ${astro1?.sunSign} and their ${astro2?.sunSign} share cosmic harmony`);
  }
  if (moonSignMatch >= 80) {
    matchReasons.push("Emotional wavelengths are aligned");
  }
  if (mbtiMatch >= 80) {
    matchReasons.push(`${mbti1} and ${mbti2} personalities complement each other`);
  }
  if (enneagramMatch >= 80) {
    matchReasons.push("Your Enneagram types support each other's growth");
  }
  if (loveLanguageMatch >= 80) {
    matchReasons.push("You speak the same love language");
  }
  if (elementMatch >= 75) {
    matchReasons.push(`${astro1?.dominantElement} and ${astro2?.dominantElement} elements create natural chemistry`);
  }
  if (loveCardMatch >= 80) {
    matchReasons.push(`Your Love Cards create a powerful romantic connection`);
  }
  
  if (matchReasons.length === 0) {
    matchReasons.push("An intriguing combination worth exploring");
  }
  
  return {
    overallScore,
    astroScore,
    personalityScore,
    breakdown: {
      mbtiMatch,
      enneagramMatch,
      loveLanguageMatch,
      sunSignMatch,
      moonSignMatch,
      elementMatch,
      loveCardMatch,
    },
    matchReasons,
  };
}

export async function findBestMatch(
  userId: string,
  waitingUserIds: string[]
): Promise<{ matchedUserId: string; compatibility: CompatibilityResult } | null> {
  if (waitingUserIds.length === 0) return null;
  
  const compatibilityResults = await Promise.all(
    waitingUserIds.map(async (candidateId) => {
      const compatibility = await calculateCompatibility(userId, candidateId);
      return { candidateId, compatibility };
    })
  );
  
  compatibilityResults.sort((a, b) => b.compatibility.overallScore - a.compatibility.overallScore);
  
  const bestMatch = compatibilityResults[0];
  
  if (bestMatch && bestMatch.compatibility.overallScore >= 40) {
    return {
      matchedUserId: bestMatch.candidateId,
      compatibility: bestMatch.compatibility,
    };
  }
  
  if (compatibilityResults.length > 0) {
    return {
      matchedUserId: compatibilityResults[0].candidateId,
      compatibility: compatibilityResults[0].compatibility,
    };
  }
  
  return null;
}

import { storage } from "../storage";
import type { CosmicEvent, User, UserCompatibilityScore } from "@shared/schema";
import { getElementForSign } from "./eventService";

interface EventCompatibleUser {
  user: User;
  compatibilityScore: number;
  astroMatch: string;
  matchReason: string;
}

const SIGN_COMPATIBILITY: Record<string, string[]> = {
  aries: ["leo", "sagittarius", "gemini", "aquarius"],
  taurus: ["virgo", "capricorn", "cancer", "pisces"],
  gemini: ["libra", "aquarius", "aries", "leo"],
  cancer: ["scorpio", "pisces", "taurus", "virgo"],
  leo: ["aries", "sagittarius", "gemini", "libra"],
  virgo: ["taurus", "capricorn", "cancer", "scorpio"],
  libra: ["gemini", "aquarius", "leo", "sagittarius"],
  scorpio: ["cancer", "pisces", "virgo", "capricorn"],
  sagittarius: ["aries", "leo", "libra", "aquarius"],
  capricorn: ["taurus", "virgo", "scorpio", "pisces"],
  aquarius: ["gemini", "libra", "aries", "sagittarius"],
  pisces: ["cancer", "scorpio", "taurus", "capricorn"],
};

export function getAstroCompatibilityDescription(sign1: string, sign2: string): string {
  const s1 = sign1.toLowerCase();
  const s2 = sign2.toLowerCase();
  
  const element1 = getElementForSign(s1);
  const element2 = getElementForSign(s2);
  
  if (SIGN_COMPATIBILITY[s1]?.includes(s2)) {
    return `${sign1} and ${sign2} share natural chemistry`;
  }
  
  if (element1 === element2) {
    return `Both ${element1} signs - instant understanding`;
  }
  
  const compatible: Record<string, string[]> = {
    fire: ["air"],
    air: ["fire"],
    earth: ["water"],
    water: ["earth"],
  };
  
  if (compatible[element1]?.includes(element2)) {
    return `${element1.charAt(0).toUpperCase() + element1.slice(1)} and ${element2} complement each other`;
  }
  
  return `Intriguing opposites attract energy`;
}

export async function findCompatibleAttendeesForEvent(
  eventId: number,
  forUserId: string
): Promise<EventCompatibleUser[]> {
  const eventPrefs = await storage.getUserEventPreferences(forUserId);
  if (!eventPrefs?.shareEventInterest) {
    return [];
  }

  const visibleAttendees = await storage.getVisibleAttendeesForEvent(eventId, forUserId);
  
  if (visibleAttendees.length === 0) {
    return [];
  }

  const userAstro = await storage.getUserAstroProfile(forUserId);
  const userDimensions = await storage.getUserPersonalityDimensions(forUserId);
  const userMbti = userDimensions.find(d => d.framework === "mbti");
  
  const results: EventCompatibleUser[] = [];

  for (const attendee of visibleAttendees) {
    let existingScore = await storage.getCompatibilityScore(forUserId, attendee.id);
    
    if (!existingScore) {
      existingScore = await calculateAndCacheCompatibility(forUserId, attendee.id);
    }

    const attendeeAstro = await storage.getUserAstroProfile(attendee.id);
    
    let astroMatch = "Cosmic Connection";
    if (userAstro?.sunSign && attendeeAstro?.sunSign) {
      astroMatch = getAstroCompatibilityDescription(userAstro.sunSign, attendeeAstro.sunSign);
    }

    const matchReason = generateMatchReason(existingScore, userAstro?.sunSign, attendeeAstro?.sunSign);

    results.push({
      user: attendee,
      compatibilityScore: existingScore?.overallScore || 50,
      astroMatch,
      matchReason,
    });

    const minScore = eventPrefs.minCompatibilityScore || 60;
    await cacheEventMatch(eventId, forUserId, attendee.id, existingScore?.overallScore || 50, astroMatch, matchReason);
  }

  results.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  
  const minScore = eventPrefs.minCompatibilityScore || 60;
  if (eventPrefs.showOnlyToCompatible) {
    return results.filter(r => r.compatibilityScore >= minScore);
  }

  return results;
}

async function calculateAndCacheCompatibility(userAId: string, userBId: string): Promise<UserCompatibilityScore | undefined> {
  const userAAstro = await storage.getUserAstroProfile(userAId);
  const userBAstro = await storage.getUserAstroProfile(userBId);
  const userADimensions = await storage.getUserPersonalityDimensions(userAId);
  const userBDimensions = await storage.getUserPersonalityDimensions(userBId);

  let astroScore = 50;
  let personalityScore = 50;
  let humanDesignScore = 50;

  if (userAAstro?.sunSign && userBAstro?.sunSign) {
    const s1 = userAAstro.sunSign.toLowerCase();
    const s2 = userBAstro.sunSign.toLowerCase();
    
    if (SIGN_COMPATIBILITY[s1]?.includes(s2)) {
      astroScore = 85;
    } else if (getElementForSign(s1) === getElementForSign(s2)) {
      astroScore = 75;
    } else {
      const compatible: Record<string, string[]> = {
        fire: ["air"],
        air: ["fire"],
        earth: ["water"],
        water: ["earth"],
      };
      if (compatible[getElementForSign(s1)]?.includes(getElementForSign(s2))) {
        astroScore = 70;
      } else {
        astroScore = 45;
      }
    }
  }

  const userAMbti = userADimensions.find(d => d.framework === "mbti")?.primaryType;
  const userBMbti = userBDimensions.find(d => d.framework === "mbti")?.primaryType;
  
  if (userAMbti && userBMbti) {
    const extravertMatch = (userAMbti[0] === "E") === (userBMbti[0] === "I") || 
                          (userAMbti[0] === "I") === (userBMbti[0] === "E");
    const feelingMatch = userAMbti[2] === userBMbti[2];
    
    personalityScore = 50 + (extravertMatch ? 15 : 0) + (feelingMatch ? 20 : 0);
  }

  const overallScore = Math.round(astroScore * 0.4 + humanDesignScore * 0.3 + personalityScore * 0.3);

  const saved = await storage.upsertCompatibilityScore({
    userAId,
    userBId,
    overallScore,
    astroScore,
    humanDesignScore,
    personalityScore,
    breakdown: { astroScore, humanDesignScore, personalityScore },
  });

  return saved;
}

function generateMatchReason(
  score: UserCompatibilityScore | undefined,
  userSign?: string | null,
  attendeeSign?: string | null
): string {
  if (!score) return "Discover your cosmic connection";
  
  const overall = score.overallScore || 50;
  
  if (overall >= 80) {
    return userSign && attendeeSign 
      ? `${userSign} × ${attendeeSign}: Soulmate potential`
      : "Exceptional cosmic alignment";
  } else if (overall >= 65) {
    return userSign && attendeeSign
      ? `${userSign} meets ${attendeeSign}: Strong attraction`
      : "Great chemistry potential";
  } else if (overall >= 50) {
    return "Intriguing energy worth exploring";
  } else {
    return "Opposites can attract";
  }
}

async function cacheEventMatch(
  eventId: number,
  userAId: string,
  userBId: string,
  compatibilityScore: number,
  astroMatch: string,
  matchReason: string
): Promise<void> {
  const prefsA = await storage.getUserEventPreferences(userAId);
  const prefsB = await storage.getUserEventPreferences(userBId);
  
  const bothVisible = !!(prefsA?.shareEventInterest && prefsB?.shareEventInterest);

  await storage.createEventAttendeeMatch({
    eventId,
    userAId,
    userBId,
    compatibilityScore,
    astroMatch,
    matchReason,
    bothVisible,
  });
}

export async function getCompatibleSignsForEvent(
  eventId: number,
  userSign: string
): Promise<string[]> {
  const lowerSign = userSign.toLowerCase();
  return SIGN_COMPATIBILITY[lowerSign] || [];
}

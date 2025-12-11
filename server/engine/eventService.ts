import { storage } from "../storage";
import type { CosmicEvent, InsertCosmicEvent, User } from "@shared/schema";

const TICKETMASTER_API_KEY = process.env.TICKETMASTER_API_KEY;
const TICKETMASTER_BASE_URL = "https://app.ticketmaster.com/discovery/v2";

interface TicketmasterEvent {
  id: string;
  name: string;
  description?: string;
  url: string;
  images?: { url: string; width: number; height: number }[];
  dates?: {
    start?: { localDate?: string; localTime?: string };
    end?: { localDate?: string };
  };
  priceRanges?: { min: number; max: number }[];
  classifications?: { segment?: { name: string }; genre?: { name: string } }[];
  _embedded?: {
    venues?: {
      name: string;
      city?: { name: string };
      state?: { stateCode: string };
      country?: { countryCode: string };
      location?: { latitude: string; longitude: string };
    }[];
  };
}

interface SearchParams {
  city?: string;
  latitude?: string;
  longitude?: string;
  radius?: number;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  keyword?: string;
}

const VIBE_TAG_MAP: Record<string, string[]> = {
  "Music": ["social", "energetic", "expressive"],
  "Sports": ["competitive", "active", "team-oriented"],
  "Arts & Theatre": ["creative", "cultured", "introspective"],
  "Film": ["creative", "relaxed", "observant"],
  "Comedy": ["playful", "social", "lighthearted"],
  "Family": ["nurturing", "patient", "fun-loving"],
  "Miscellaneous": ["adventurous", "curious", "flexible"],
};

const ASTRO_ELEMENT_VIBES: Record<string, string[]> = {
  fire: ["energetic", "competitive", "expressive", "adventurous"],
  earth: ["relaxed", "practical", "sensory", "grounded"],
  air: ["social", "intellectual", "communicative", "curious"],
  water: ["introspective", "creative", "nurturing", "emotional"],
};

const MBTI_PREFERENCES: Record<string, string[]> = {
  "ENFP": ["social", "creative", "expressive"],
  "ENFJ": ["social", "nurturing", "team-oriented"],
  "INFP": ["creative", "introspective", "artistic"],
  "INFJ": ["introspective", "meaningful", "cultured"],
  "ENTP": ["intellectual", "adventurous", "competitive"],
  "ENTJ": ["competitive", "active", "leadership"],
  "INTP": ["intellectual", "curious", "observant"],
  "INTJ": ["strategic", "cultured", "observant"],
  "ESFP": ["energetic", "social", "fun-loving"],
  "ESTP": ["active", "competitive", "adventurous"],
  "ISFP": ["creative", "relaxed", "sensory"],
  "ISTP": ["practical", "active", "independent"],
  "ESFJ": ["social", "nurturing", "team-oriented"],
  "ESTJ": ["organized", "active", "team-oriented"],
  "ISFJ": ["nurturing", "patient", "relaxed"],
  "ISTJ": ["practical", "organized", "observant"],
};

export function getElementForSign(sign: string): string {
  const fireSigns = ["aries", "leo", "sagittarius"];
  const earthSigns = ["taurus", "virgo", "capricorn"];
  const airSigns = ["gemini", "libra", "aquarius"];
  const waterSigns = ["cancer", "scorpio", "pisces"];
  
  const lowerSign = sign.toLowerCase();
  if (fireSigns.includes(lowerSign)) return "fire";
  if (earthSigns.includes(lowerSign)) return "earth";
  if (airSigns.includes(lowerSign)) return "air";
  if (waterSigns.includes(lowerSign)) return "water";
  return "fire";
}

export async function fetchEventsFromTicketmaster(params: SearchParams): Promise<InsertCosmicEvent[]> {
  if (!TICKETMASTER_API_KEY) {
    console.log("No Ticketmaster API key, returning mock events");
    return generateMockEvents(params);
  }

  try {
    const queryParams = new URLSearchParams({
      apikey: TICKETMASTER_API_KEY,
      size: "20",
      sort: "date,asc",
    });

    if (params.city) queryParams.append("city", params.city);
    if (params.latitude && params.longitude) {
      queryParams.append("latlong", `${params.latitude},${params.longitude}`);
      queryParams.append("radius", String(params.radius || 50));
      queryParams.append("unit", "miles");
    }
    if (params.category) queryParams.append("classificationName", params.category);
    if (params.keyword) queryParams.append("keyword", params.keyword);
    if (params.startDate) {
      queryParams.append("startDateTime", params.startDate.toISOString().replace("Z", ""));
    }

    const response = await fetch(`${TICKETMASTER_BASE_URL}/events.json?${queryParams}`);
    
    if (!response.ok) {
      console.error("Ticketmaster API error:", response.status);
      return generateMockEvents(params);
    }

    const data = await response.json();
    const events: TicketmasterEvent[] = data._embedded?.events || [];

    return events.map(event => convertTicketmasterEvent(event));
  } catch (error) {
    console.error("Error fetching from Ticketmaster:", error);
    return generateMockEvents(params);
  }
}

function convertTicketmasterEvent(event: TicketmasterEvent): InsertCosmicEvent {
  const venue = event._embedded?.venues?.[0];
  const category = event.classifications?.[0]?.segment?.name || "Miscellaneous";
  const subcategory = event.classifications?.[0]?.genre?.name;
  const image = event.images?.reduce((best, img) => 
    img.width > (best?.width || 0) ? img : best, event.images[0]);

  const vibeTags = VIBE_TAG_MAP[category] || ["adventurous"];

  return {
    externalId: event.id,
    source: "ticketmaster",
    name: event.name,
    description: event.description,
    imageUrl: image?.url,
    venue: venue?.name,
    city: venue?.city?.name,
    state: venue?.state?.stateCode,
    country: venue?.country?.countryCode || "US",
    latitude: venue?.location?.latitude,
    longitude: venue?.location?.longitude,
    startDate: event.dates?.start?.localDate 
      ? new Date(`${event.dates.start.localDate}T${event.dates.start.localTime || "19:00:00"}`)
      : null,
    endDate: event.dates?.end?.localDate 
      ? new Date(event.dates.end.localDate)
      : null,
    category,
    subcategory,
    priceMin: event.priceRanges?.[0]?.min ? Math.round(event.priceRanges[0].min) : null,
    priceMax: event.priceRanges?.[0]?.max ? Math.round(event.priceRanges[0].max) : null,
    url: event.url,
    vibeTags,
    rawData: event as any,
  };
}

function generateMockEvents(params: SearchParams): InsertCosmicEvent[] {
  const city = params.city || "Los Angeles";
  const baseDate = new Date();
  
  const mockEvents: InsertCosmicEvent[] = [
    {
      externalId: `mock-music-${Date.now()}-1`,
      source: "mock",
      name: "Sunset Jazz Night",
      description: "An intimate evening of smooth jazz under the stars",
      imageUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800",
      venue: "The Blue Room",
      city,
      state: "CA",
      country: "US",
      latitude: "34.0522",
      longitude: "-118.2437",
      startDate: new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000),
      endDate: null,
      category: "Music",
      subcategory: "Jazz",
      priceMin: 25,
      priceMax: 75,
      url: "https://example.com/jazz",
      vibeTags: ["social", "romantic", "relaxed"],
      rawData: null,
    },
    {
      externalId: `mock-comedy-${Date.now()}-2`,
      source: "mock",
      name: "Stand-Up Comedy Showcase",
      description: "Laugh until you cry with the city's best comedians",
      imageUrl: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800",
      venue: "The Laugh Factory",
      city,
      state: "CA",
      country: "US",
      latitude: "34.0902",
      longitude: "-118.3617",
      startDate: new Date(baseDate.getTime() + 3 * 24 * 60 * 60 * 1000),
      endDate: null,
      category: "Comedy",
      subcategory: "Stand-Up",
      priceMin: 20,
      priceMax: 45,
      url: "https://example.com/comedy",
      vibeTags: ["playful", "social", "lighthearted"],
      rawData: null,
    },
    {
      externalId: `mock-art-${Date.now()}-3`,
      source: "mock",
      name: "Modern Art Gallery Opening",
      description: "Experience cutting-edge contemporary art with wine and light bites",
      imageUrl: "https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?w=800",
      venue: "The Broad Museum",
      city,
      state: "CA",
      country: "US",
      latitude: "34.0544",
      longitude: "-118.2503",
      startDate: new Date(baseDate.getTime() + 5 * 24 * 60 * 60 * 1000),
      endDate: null,
      category: "Arts & Theatre",
      subcategory: "Gallery",
      priceMin: 0,
      priceMax: 25,
      url: "https://example.com/art",
      vibeTags: ["creative", "cultured", "introspective"],
      rawData: null,
    },
    {
      externalId: `mock-food-${Date.now()}-4`,
      source: "mock",
      name: "Gourmet Food & Wine Festival",
      description: "Sample exquisite cuisines and fine wines from top local chefs",
      imageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800",
      venue: "Grand Park",
      city,
      state: "CA",
      country: "US",
      latitude: "34.0563",
      longitude: "-118.2468",
      startDate: new Date(baseDate.getTime() + 7 * 24 * 60 * 60 * 1000),
      endDate: null,
      category: "Miscellaneous",
      subcategory: "Food & Drink",
      priceMin: 50,
      priceMax: 150,
      url: "https://example.com/food",
      vibeTags: ["sensory", "social", "indulgent"],
      rawData: null,
    },
    {
      externalId: `mock-sports-${Date.now()}-5`,
      source: "mock",
      name: "Sunset Yoga in the Park",
      description: "Reconnect with your body and mind as the sun sets",
      imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800",
      venue: "Runyon Canyon",
      city,
      state: "CA",
      country: "US",
      latitude: "34.1127",
      longitude: "-118.3481",
      startDate: new Date(baseDate.getTime() + 4 * 24 * 60 * 60 * 1000),
      endDate: null,
      category: "Sports",
      subcategory: "Wellness",
      priceMin: 15,
      priceMax: 30,
      url: "https://example.com/yoga",
      vibeTags: ["relaxed", "grounded", "mindful"],
      rawData: null,
    },
    {
      externalId: `mock-dance-${Date.now()}-6`,
      source: "mock",
      name: "Salsa & Bachata Night",
      description: "Dance the night away with passionate Latin rhythms",
      imageUrl: "https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?w=800",
      venue: "Club Tropicana",
      city,
      state: "CA",
      country: "US",
      latitude: "34.0281",
      longitude: "-118.2595",
      startDate: new Date(baseDate.getTime() + 6 * 24 * 60 * 60 * 1000),
      endDate: null,
      category: "Music",
      subcategory: "Dance",
      priceMin: 15,
      priceMax: 35,
      url: "https://example.com/salsa",
      vibeTags: ["energetic", "romantic", "expressive"],
      rawData: null,
    },
  ];

  return mockEvents;
}

export async function searchAndCacheEvents(params: SearchParams): Promise<CosmicEvent[]> {
  const events = await fetchEventsFromTicketmaster(params);
  const cachedEvents: CosmicEvent[] = [];

  for (const eventData of events) {
    if (eventData.externalId) {
      const existing = await storage.getEventByExternalId(eventData.externalId);
      if (existing) {
        cachedEvents.push(existing);
        continue;
      }
    }
    
    const created = await storage.createEvent(eventData);
    cachedEvents.push(created);
  }

  return cachedEvents;
}

export function scoreEventFitForUser(event: CosmicEvent, userProfile: {
  sunSign?: string;
  mbtiType?: string;
  enneagramType?: string;
}): number {
  let score = 50;
  const eventVibes = event.vibeTags || [];

  if (userProfile.sunSign) {
    const element = getElementForSign(userProfile.sunSign);
    const elementVibes = ASTRO_ELEMENT_VIBES[element] || [];
    const elementMatch = eventVibes.filter(v => elementVibes.includes(v)).length;
    score += elementMatch * 10;
  }

  if (userProfile.mbtiType && MBTI_PREFERENCES[userProfile.mbtiType]) {
    const mbtiVibes = MBTI_PREFERENCES[userProfile.mbtiType];
    const mbtiMatch = eventVibes.filter(v => mbtiVibes.includes(v)).length;
    score += mbtiMatch * 8;
  }

  if (userProfile.enneagramType) {
    const enneagramVibes = getEnneagramVibes(userProfile.enneagramType);
    const enneagramMatch = eventVibes.filter(v => enneagramVibes.includes(v)).length;
    score += enneagramMatch * 7;
  }

  return Math.min(100, Math.max(0, score));
}

function getEnneagramVibes(type: string): string[] {
  const vibeMap: Record<string, string[]> = {
    "1": ["organized", "cultured", "meaningful"],
    "2": ["nurturing", "social", "team-oriented"],
    "3": ["competitive", "active", "leadership"],
    "4": ["creative", "introspective", "artistic"],
    "5": ["intellectual", "observant", "curious"],
    "6": ["team-oriented", "organized", "practical"],
    "7": ["adventurous", "energetic", "fun-loving"],
    "8": ["competitive", "leadership", "active"],
    "9": ["relaxed", "peaceful", "grounded"],
  };
  return vibeMap[type] || ["adventurous"];
}

export async function getRecommendedEventsForUser(userId: string, city?: string): Promise<{ event: CosmicEvent; fitScore: number }[]> {
  const events = await searchAndCacheEvents({ city });
  
  const birthData = await storage.getUserBirthData(userId);
  const astroProfile = await storage.getUserAstroProfile(userId);
  const dimensions = await storage.getUserPersonalityDimensions(userId);
  
  const mbtiDim = dimensions.find(d => d.framework === "mbti");
  const enneagramDim = dimensions.find(d => d.framework === "enneagram");

  const userProfile = {
    sunSign: astroProfile?.sunSign || undefined,
    mbtiType: mbtiDim?.primaryType || undefined,
    enneagramType: enneagramDim?.primaryType || undefined,
  };

  const scoredEvents = events.map(event => ({
    event,
    fitScore: scoreEventFitForUser(event, userProfile),
  }));

  scoredEvents.sort((a, b) => b.fitScore - a.fitScore);

  return scoredEvents;
}

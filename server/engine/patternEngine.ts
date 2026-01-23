const PERSONAL_PATTERNS = {
  fire: [
    "You're in a period of bold self-expression. Your natural charisma is heightened.",
    "Your passion energy is strong. Others are drawn to your enthusiasm.",
    "Now is the time to take initiative in connections. Your confidence inspires.",
  ],
  earth: [
    "Groundedness is your superpower right now. Others find stability in your presence.",
    "This is a time for building lasting connections through patience.",
    "Your reliability is magnetic. Trust develops naturally with you.",
  ],
  air: [
    "Your communication gifts are amplified. Conversations flow with ease.",
    "Mental connections are forming. Ideas and wit attract interest.",
    "This is a time of social expansion. New perspectives enrich you.",
  ],
  water: [
    "Your emotional depth is a gift right now. Authentic vulnerability creates bonds.",
    "Intuition is strong. Trust what you sense in others.",
    "This is a period of emotional attunement. Deep connections are possible.",
  ],
};

const TIMING_THEMES = [
  { theme: "Openness", description: "You're naturally more receptive to new connections", intensity: 0.8 },
  { theme: "Reflection", description: "Past patterns in relationships are becoming clearer", intensity: 0.6 },
  { theme: "Confidence", description: "Self-assurance is rising, making you more magnetic", intensity: 0.9 },
  { theme: "Vulnerability", description: "Walls are coming down, allowing deeper intimacy", intensity: 0.7 },
  { theme: "Playfulness", description: "Lightness and humor attract the right energy", intensity: 0.75 },
  { theme: "Clarity", description: "You're seeing what you truly want in a partner", intensity: 0.85 },
  { theme: "Patience", description: "Good things are developing slowly but surely", intensity: 0.5 },
  { theme: "Action", description: "The time to make moves is now", intensity: 0.95 },
];

const BOND_DYNAMICS = {
  sameElement: [
    "You understand each other's core nature intuitively",
    "Communication feels effortless—you speak the same emotional language",
    "There's a natural rhythm to how you relate",
  ],
  oppositeSign: [
    "You each hold what the other lacks—magnetic polarity",
    "Growth happens through contrast and balance",
    "What frustrates you about them often mirrors something in yourself",
  ],
  complementaryElements: [
    "Your differences create interesting friction",
    "They challenge you to grow in new directions",
    "The attraction comes from curiosity about their world",
  ],
  challenging: [
    "There's tension here that can be transformative or draining",
    "You push each other's buttons—for growth or conflict",
    "Requires conscious effort but offers deep rewards",
  ],
};

const RELATIONSHIP_THEMES = [
  "The Teacher and Student",
  "The Mirror",
  "The Healer and Wounded",
  "The Explorer Duo",
  "The Grounding Force",
  "The Spark Igniters",
  "The Soul Mirrors",
  "The Growth Partners",
];

interface PersonalReading {
  currentPattern: string;
  timingTheme: { theme: string; description: string; intensity: number };
  growthEdge: string;
  connectionAdvice: string;
  cosmicMood: string;
}

interface BondReport {
  overallCompatibility: number;
  bondTheme: string;
  dynamics: string[];
  strengthAreas: string[];
  growthAreas: string[];
  timingInsight: string;
  communicationStyle: string;
}

export function getPersonalReading(
  element: string | null,
  sunSign: string | null,
  moonSign: string | null
): PersonalReading {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const hour = new Date().getHours();
  
  const el = (element || "fire").toLowerCase();
  const patterns = PERSONAL_PATTERNS[el as keyof typeof PERSONAL_PATTERNS] || PERSONAL_PATTERNS.fire;
  const patternIndex = dayOfYear % patterns.length;
  
  const themeIndex = (dayOfYear + (hour > 12 ? 1 : 0)) % TIMING_THEMES.length;
  const timingTheme = TIMING_THEMES[themeIndex];
  
  const growthEdges = [
    "Expressing desire without attachment to outcome",
    "Staying present instead of projecting into the future",
    "Receiving compliments gracefully",
    "Initiating without fear of rejection",
    "Maintaining boundaries while staying open",
    "Letting conversations flow naturally without controlling",
  ];
  const growthEdge = growthEdges[(dayOfYear + (sunSign?.length || 5)) % growthEdges.length];
  
  const advices = [
    "Lead with curiosity rather than performance",
    "Your authenticity is your superpower—don't hide it",
    "Ask deeper questions and truly listen",
    "Silence isn't awkward—it's space for connection",
    "Notice what you appreciate in others and say it",
    "Be interested, not interesting",
  ];
  const connectionAdvice = advices[(dayOfYear + (moonSign?.length || 3)) % advices.length];
  
  const moods = ["Magnetic", "Grounded", "Expansive", "Reflective", "Playful", "Intense", "Serene", "Dynamic"];
  const cosmicMood = moods[(dayOfYear + hour) % moods.length];
  
  return {
    currentPattern: patterns[patternIndex],
    timingTheme,
    growthEdge,
    connectionAdvice,
    cosmicMood,
  };
}

export function getBondReport(
  user1: { sunSign?: string | null; moonSign?: string | null; element?: string | null; mbtiType?: string | null; enneagramType?: string | null },
  user2: { sunSign?: string | null; moonSign?: string | null; element?: string | null; mbtiType?: string | null; enneagramType?: string | null },
  compatibilityScore: number
): BondReport {
  const s1 = (user1.sunSign || "").toLowerCase();
  const s2 = (user2.sunSign || "").toLowerCase();
  const e1 = (user1.element || "fire").toLowerCase();
  const e2 = (user2.element || "fire").toLowerCase();
  
  let dynamics: string[];
  if (e1 === e2) {
    dynamics = BOND_DYNAMICS.sameElement;
  } else if (areOpposites(s1, s2)) {
    dynamics = BOND_DYNAMICS.oppositeSign;
  } else if (areComplementary(e1, e2)) {
    dynamics = BOND_DYNAMICS.complementaryElements;
  } else {
    dynamics = BOND_DYNAMICS.challenging;
  }
  
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const bondTheme = RELATIONSHIP_THEMES[(s1.length + s2.length + dayOfYear) % RELATIONSHIP_THEMES.length];
  
  const strengthAreas = generateStrengthAreas(e1, e2, user1.mbtiType, user2.mbtiType);
  const growthAreas = generateGrowthAreas(e1, e2);
  
  const timingInsights = [
    "Your connection is entering a period of deepening",
    "There's momentum building between you two",
    "This is a good time to explore what you have in common",
    "The energy supports honest, vulnerable conversation",
    "Playfulness will strengthen your bond right now",
  ];
  const timingInsight = timingInsights[(s1.length + s2.length) % timingInsights.length];
  
  const communicationStyles = [
    "Direct and honest works best between you",
    "Emotional validation before problem-solving",
    "Intellectual banter creates sparks",
    "Actions speak louder than words for this bond",
    "Patience and listening deepen trust",
  ];
  const communicationStyle = communicationStyles[(e1.length + e2.length) % communicationStyles.length];
  
  return {
    overallCompatibility: compatibilityScore,
    bondTheme,
    dynamics,
    strengthAreas,
    growthAreas,
    timingInsight,
    communicationStyle,
  };
}

function areOpposites(sign1: string, sign2: string): boolean {
  const opposites: Record<string, string> = {
    aries: "libra", libra: "aries",
    taurus: "scorpio", scorpio: "taurus",
    gemini: "sagittarius", sagittarius: "gemini",
    cancer: "capricorn", capricorn: "cancer",
    leo: "aquarius", aquarius: "leo",
    virgo: "pisces", pisces: "virgo",
  };
  return opposites[sign1] === sign2;
}

function areComplementary(element1: string, element2: string): boolean {
  const complements: Record<string, string[]> = {
    fire: ["air"],
    air: ["fire"],
    earth: ["water"],
    water: ["earth"],
  };
  return complements[element1]?.includes(element2) || false;
}

function generateStrengthAreas(e1: string, e2: string, mbti1?: string | null, mbti2?: string | null): string[] {
  const areas: string[] = [];
  
  if (e1 === e2) {
    areas.push("Natural understanding of each other's needs");
  }
  if (areComplementary(e1, e2)) {
    areas.push("Balancing each other's energies");
  }
  
  if (mbti1 && mbti2) {
    const e1e2 = mbti1[0] === mbti2[0];
    if (e1e2) areas.push("Similar social energy and recharge patterns");
    
    const f1f2 = mbti1[2] === mbti2[2];
    if (f1f2) areas.push("Aligned decision-making approach");
  }
  
  if (areas.length < 2) {
    areas.push("Potential for growth through differences");
    areas.push("Learning from contrasting perspectives");
  }
  
  return areas.slice(0, 3);
}

function generateGrowthAreas(e1: string, e2: string): string[] {
  const areas: string[] = [];
  
  if (e1 === "fire" && e2 === "water") {
    areas.push("Balancing action with emotional processing");
  } else if (e1 === "earth" && e2 === "air") {
    areas.push("Grounding ideas into practical action");
  } else {
    areas.push("Understanding different communication styles");
  }
  
  areas.push("Navigating different paces of emotional intimacy");
  areas.push("Respecting each other's need for independence");
  
  return areas.slice(0, 3);
}

export function getDailyCosmicEnergy(): { energy: string; advice: string; intensity: number } {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const moonPhase = (dayOfYear % 29.5) / 29.5;
  
  let energy: string;
  let advice: string;
  let intensity: number;
  
  if (moonPhase < 0.125) {
    energy = "New Beginnings";
    advice = "Fresh starts in connection are favored. Reach out to someone new.";
    intensity = 0.7;
  } else if (moonPhase < 0.25) {
    energy = "Building Momentum";
    advice = "Follow up on recent connections. Consistency builds trust.";
    intensity = 0.8;
  } else if (moonPhase < 0.5) {
    energy = "Full Expression";
    advice = "Your charisma is at its peak. Be bold in showing interest.";
    intensity = 1.0;
  } else if (moonPhase < 0.75) {
    energy = "Release & Reflect";
    advice = "Let go of connections that drain you. Focus on quality.";
    intensity = 0.6;
  } else {
    energy = "Preparation";
    advice = "Rest and prepare for the next cycle. Self-care enhances attraction.";
    intensity = 0.5;
  }
  
  return { energy, advice, intensity };
}

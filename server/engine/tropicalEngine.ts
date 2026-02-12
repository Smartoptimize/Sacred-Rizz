import type {
  TropicalChartProfile,
  TropicalEngineOutput,
  TropicalFactorType,
  TropicalFlagCode,
  TropicalPenaltyCode,
  TropicalConfidenceInputs,
  TropicalAspect,
  CompatibilityScores,
  ExplainItem,
  SuggestionItem,
  FactorItem,
  SafetyFlag,
  ConfidencePenalty,
  SubscoreCategory,
} from "@shared/compatibilityTypes";
import {
  normalizeScore,
  determineConfidenceLevel,
} from "@shared/compatibilityTypes";

const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

const SIGN_ELEMENTS: Record<string, "fire" | "earth" | "air" | "water"> = {
  Aries: "fire", Taurus: "earth", Gemini: "air", Cancer: "water",
  Leo: "fire", Virgo: "earth", Libra: "air", Scorpio: "water",
  Sagittarius: "fire", Capricorn: "earth", Aquarius: "air", Pisces: "water",
};

const SIGN_MODALITIES: Record<string, "cardinal" | "fixed" | "mutable"> = {
  Aries: "cardinal", Taurus: "fixed", Gemini: "mutable", Cancer: "cardinal",
  Leo: "fixed", Virgo: "mutable", Libra: "cardinal", Scorpio: "fixed",
  Sagittarius: "mutable", Capricorn: "cardinal", Aquarius: "fixed", Pisces: "mutable",
};

const SIGN_POLARITY: Record<string, "yang" | "yin"> = {
  Aries: "yang", Taurus: "yin", Gemini: "yang", Cancer: "yin",
  Leo: "yang", Virgo: "yin", Libra: "yang", Scorpio: "yin",
  Sagittarius: "yang", Capricorn: "yin", Aquarius: "yang", Pisces: "yin",
};

type PlanetKey = "sun" | "moon" | "mercury" | "venus" | "mars" | "jupiter" | "saturn";

const ASPECT_BASE_VALUES: Record<string, number> = {
  conjunction: 0.55,
  trine: 0.85,
  sextile: 0.60,
  square: -0.70,
  opposition: -0.55,
};

const ATTRACTION_SOFTENED_ASPECTS: Record<string, number> = {
  square: -0.35,
  opposition: -0.25,
};

interface PlanetPairWeight {
  weight: number;
  categories: Partial<Record<SubscoreCategory, number>>;
}

const PLANET_PAIR_WEIGHTS: Record<string, PlanetPairWeight> = {
  "moon-moon": { weight: 1.20, categories: { emotional_safety: 1.20 } },
  "moon-venus": { weight: 1.10, categories: { emotional_safety: 1.10, attraction_desire: 0.60 } },
  "moon-sun": { weight: 1.05, categories: { emotional_safety: 1.05, long_term_stability: 0.40 } },
  "venus-venus": { weight: 0.85, categories: { emotional_safety: 0.85, attraction_desire: 0.80, long_term_stability: 0.80 } },
  "venus-mars": { weight: 1.35, categories: { attraction_desire: 1.35 } },
  "mars-mars": { weight: 1.00, categories: { attraction_desire: 1.00 } },
  "sun-mars": { weight: 0.90, categories: { attraction_desire: 0.90 } },
  "sun-venus": { weight: 0.95, categories: { attraction_desire: 0.95, emotional_safety: 0.40 } },
  "moon-mars": { weight: 0.85, categories: { attraction_desire: 0.85 } },
  "mercury-mercury": { weight: 1.25, categories: { communication_flow: 1.25 } },
  "mercury-moon": { weight: 1.10, categories: { communication_flow: 1.10 } },
  "mercury-venus": { weight: 0.85, categories: { communication_flow: 0.85 } },
  "mercury-sun": { weight: 0.95, categories: { communication_flow: 0.95 } },
  "mercury-saturn": { weight: 0.70, categories: { communication_flow: 0.70, long_term_stability: 0.50 } },
  "saturn-sun": { weight: 1.20, categories: { long_term_stability: 1.20 } },
  "saturn-moon": { weight: 1.10, categories: { long_term_stability: 1.10, emotional_safety: 0.75 } },
  "saturn-venus": { weight: 1.10, categories: { long_term_stability: 1.10 } },
  "sun-sun": { weight: 0.85, categories: { long_term_stability: 0.85 } },
  "jupiter-sun": { weight: 0.70, categories: { growth_potential: 1.00, long_term_stability: 0.70 } },
  "jupiter-moon": { weight: 0.70, categories: { growth_potential: 1.00 } },
  "jupiter-venus": { weight: 0.70, categories: { growth_potential: 1.00, attraction_desire: 0.40 } },
  "jupiter-mercury": { weight: 0.70, categories: { growth_potential: 1.00, communication_flow: 0.50 } },
  "saturn-mercury": { weight: 0.80, categories: { growth_potential: 0.80, communication_flow: 0.60 } },
  "saturn-mars": { weight: 0.70, categories: { growth_potential: 0.70, long_term_stability: 0.50 } },
};

const HOUSE_OVERLAY_SCORES: Record<number, number> = {
  7: 6, 5: 5, 4: 5, 8: 4, 1: 4, 10: 2, 6: 1, 12: 2,
};

const ATTRACTION_PLANETS = new Set(["venus", "mars", "sun"]);

function getPlanetSign(profile: TropicalChartProfile, planet: PlanetKey): string | null {
  const map: Record<PlanetKey, string | null> = {
    sun: profile.sun_sign,
    moon: profile.moon_sign,
    mercury: profile.mercury_sign,
    venus: profile.venus_sign,
    mars: profile.mars_sign,
    jupiter: profile.jupiter_sign,
    saturn: profile.saturn_sign,
  };
  return map[planet];
}

function getPairKey(a: string, b: string): string {
  const sorted = [a, b].sort();
  return `${sorted[0]}-${sorted[1]}`;
}

function computeSignAspect(signA: string, signB: string): { type: string; strength: number } | null {
  const idxA = ZODIAC_SIGNS.indexOf(signA as any);
  const idxB = ZODIAC_SIGNS.indexOf(signB as any);
  if (idxA === -1 || idxB === -1) return null;

  const diff = Math.abs(idxA - idxB);
  const distance = Math.min(diff, 12 - diff);

  switch (distance) {
    case 0: return { type: "conjunction", strength: 1.0 };
    case 4: return { type: "trine", strength: 0.9 };
    case 2: return { type: "sextile", strength: 0.85 };
    case 3: return { type: "square", strength: 0.8 };
    case 6: return { type: "opposition", strength: 0.75 };
    default: return null;
  }
}

function scoreAspects(
  profileA: TropicalChartProfile,
  profileB: TropicalChartProfile,
): {
  rawScores: Record<SubscoreCategory, number>;
  factors: FactorItem<TropicalFactorType>[];
  flags: SafetyFlag<TropicalFlagCode>[];
} {
  const rawScores: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<TropicalFactorType>[] = [];
  const flags: SafetyFlag<TropicalFlagCode>[] = [];

  const planets: PlanetKey[] = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"];

  for (let i = 0; i < planets.length; i++) {
    for (let j = i; j < planets.length; j++) {
      const planetA = planets[i];
      const planetB = planets[j];

      const signA_planetA = getPlanetSign(profileA, planetA);
      const signB_planetB = getPlanetSign(profileB, planetB);
      if (!signA_planetA || !signB_planetB) continue;

      const aspect = computeSignAspect(signA_planetA, signB_planetB);
      if (!aspect) continue;

      const pairKey = getPairKey(planetA, planetB);
      const pairWeight = PLANET_PAIR_WEIGHTS[pairKey];
      if (!pairWeight) continue;

      for (const [cat, weight] of Object.entries(pairWeight.categories) as [SubscoreCategory, number][]) {
        let baseVal = ASPECT_BASE_VALUES[aspect.type] ?? 0;

        if (cat === "attraction_desire" &&
            (ATTRACTION_PLANETS.has(planetA) || ATTRACTION_PLANETS.has(planetB)) &&
            ATTRACTION_SOFTENED_ASPECTS[aspect.type] !== undefined) {
          baseVal = ATTRACTION_SOFTENED_ASPECTS[aspect.type];
        }

        const contribution = baseVal * aspect.strength * weight;
        rawScores[cat] += contribution;

        if (Math.abs(contribution) > 0.3) {
          const factorType = getFactorType(planetA, planetB);
          factors.push({
            type: factorType,
            label: `${capitalize(planetA)}(${signA_planetA}) ${aspect.type} ${capitalize(planetB)}(${signB_planetB})`,
            impact: parseFloat(contribution.toFixed(2)),
            category: cat,
            details: { planetA, planetB, aspect: aspect.type, strength: aspect.strength },
          });
        }
      }

      if (planetA === "venus" && planetB === "mars" && (aspect.type === "square" || aspect.type === "opposition")) {
        flags.push({
          code: "VENUS_MARS_VOLATILE",
          severity: "caution",
          message: `Venus-Mars ${aspect.type}: intense chemistry that can swing between passion and conflict. Channel this energy with awareness.`,
        });
      }
      if (planetA === "moon" && planetB === "moon" && aspect.type === "square") {
        flags.push({
          code: "MOON_SQUARE_MOON",
          severity: "caution",
          message: "Moon square Moon: emotional needs may feel at odds. Practice patience and learn each other's comfort language.",
        });
      }
      if (planetA === "sun" && planetB === "sun" && aspect.type === "opposition") {
        flags.push({
          code: "SUN_OPPOSITION_SUN",
          severity: "info",
          message: "Sun opposition Sun: opposite qualities create magnetism but require balance. You naturally complement each other when you appreciate differences.",
        });
      }
    }

    if (i < planets.length) {
      const signB_planetA = getPlanetSign(profileB, planets[i]);
      const signA_planetI = getPlanetSign(profileA, planets[i]);
      if (!signB_planetA || !signA_planetI) continue;

      for (let j = i + 1; j < planets.length; j++) {
        const planetB2 = planets[j];
        const signA_planetJ = getPlanetSign(profileA, planetB2);
        if (!signA_planetJ) continue;

        const reverseAspect = computeSignAspect(signB_planetA, signA_planetJ);
        if (!reverseAspect) continue;

        const reversePairKey = getPairKey(planets[i], planetB2);
        const reversePairWeight = PLANET_PAIR_WEIGHTS[reversePairKey];
        if (!reversePairWeight) continue;

        for (const [cat, weight] of Object.entries(reversePairWeight.categories) as [SubscoreCategory, number][]) {
          let baseVal = ASPECT_BASE_VALUES[reverseAspect.type] ?? 0;
          if (cat === "attraction_desire" &&
              (ATTRACTION_PLANETS.has(planets[i]) || ATTRACTION_PLANETS.has(planetB2)) &&
              ATTRACTION_SOFTENED_ASPECTS[reverseAspect.type] !== undefined) {
            baseVal = ATTRACTION_SOFTENED_ASPECTS[reverseAspect.type];
          }
          const contribution = baseVal * reverseAspect.strength * weight;
          rawScores[cat] += contribution;
        }
      }
    }
  }

  let saturnHarshCount = 0;
  for (const planet of ["sun", "moon", "venus"] as PlanetKey[]) {
    const signA = getPlanetSign(profileA, "saturn");
    const signB = getPlanetSign(profileB, planet);
    if (signA && signB) {
      const asp = computeSignAspect(signA, signB);
      if (asp && (asp.type === "square" || asp.type === "opposition")) saturnHarshCount++;
    }
    const signA2 = getPlanetSign(profileA, planet);
    const signB2 = getPlanetSign(profileB, "saturn");
    if (signA2 && signB2) {
      const asp = computeSignAspect(signA2, signB2);
      if (asp && (asp.type === "square" || asp.type === "opposition")) saturnHarshCount++;
    }
  }
  if (saturnHarshCount >= 3) {
    flags.push({
      code: "SATURN_HEAVY",
      severity: "caution",
      message: "Multiple Saturn stress aspects: the relationship may feel heavy with responsibility or restriction. Balancing duty with lightness is important.",
    });
    rawScores.long_term_stability -= 1.0;
  }

  return { rawScores, factors, flags };
}

function scoreHouseOverlays(
  profileA: TropicalChartProfile,
  profileB: TropicalChartProfile,
): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<TropicalFactorType>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<TropicalFactorType>[] = [];

  if (!profileA.houses || !profileB.houses) return { modifiers, factors };

  let totalOverlayPoints = 0;
  const overlayPlanets: PlanetKey[] = ["sun", "moon", "venus", "mars", "mercury"];

  for (const planet of overlayPlanets) {
    const signA = getPlanetSign(profileA, planet);
    if (!signA) continue;

    for (const [houseStr, houseSign] of Object.entries(profileB.houses)) {
      const houseNum = parseInt(houseStr);
      if (isNaN(houseNum)) continue;
      const points = HOUSE_OVERLAY_SCORES[houseNum];
      if (points === undefined || points === 0) continue;

      if (signA === houseSign) {
        totalOverlayPoints += points;
        if (points >= 4) {
          factors.push({
            type: "house_overlay",
            label: `${capitalize(planet)} in partner's ${getHouseLabel(houseNum)} house`,
            impact: points / 10,
            category: houseNum === 7 || houseNum === 4 ? "emotional_safety" :
                     houseNum === 5 || houseNum === 1 ? "attraction_desire" : "long_term_stability",
          });
        }
      }
    }

    const signB = getPlanetSign(profileB, planet);
    if (!signB) continue;

    for (const [houseStr, houseSign] of Object.entries(profileA.houses)) {
      const houseNum = parseInt(houseStr);
      if (isNaN(houseNum)) continue;
      const points = HOUSE_OVERLAY_SCORES[houseNum];
      if (points === undefined || points === 0) continue;

      if (signB === houseSign) {
        totalOverlayPoints += points;
      }
    }
  }

  const normalizedOverlay = Math.min(totalOverlayPoints / 30, 1.0);
  modifiers.emotional_safety += normalizedOverlay * 2.0 * 0.40;
  modifiers.attraction_desire += normalizedOverlay * 2.0 * 0.35;
  modifiers.long_term_stability += normalizedOverlay * 2.0 * 0.25;

  return { modifiers, factors };
}

function getHouseLabel(house: number): string {
  const labels: Record<number, string> = {
    1: "1st (self/attraction)", 4: "4th (home/safety)", 5: "5th (romance)",
    6: "6th (routine)", 7: "7th (partnership)", 8: "8th (intimacy)",
    10: "10th (status)", 12: "12th (spiritual)",
  };
  return labels[house] ?? `${house}th`;
}

function scoreElementBalance(
  profileA: TropicalChartProfile,
  profileB: TropicalChartProfile,
): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<TropicalFactorType>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<TropicalFactorType>[] = [];

  const countElements = (p: TropicalChartProfile): Record<string, number> => {
    const elements: Record<string, number> = { fire: 0, earth: 0, air: 0, water: 0 };
    for (const sign of [p.sun_sign, p.moon_sign, p.venus_sign, p.mars_sign, p.mercury_sign]) {
      if (sign && SIGN_ELEMENTS[sign]) elements[SIGN_ELEMENTS[sign]]++;
    }
    return elements;
  };

  const elemA = countElements(profileA);
  const elemB = countElements(profileB);

  const domA = Object.entries(elemA).sort((a, b) => b[1] - a[1])[0];
  const domB = Object.entries(elemB).sort((a, b) => b[1] - a[1])[0];

  if (domA && domB) {
    const [elA] = domA;
    const [elB] = domB;

    if (elA === elB) {
      modifiers.communication_flow += 1.0;
      modifiers.long_term_stability += 1.0;
      factors.push({
        type: "element_balance",
        label: `Shared dominant element (${elA}): natural understanding`,
        impact: 1.0,
        category: "communication_flow",
      });
    } else {
      const complementary = (elA === "fire" && elB === "air") || (elA === "air" && elB === "fire") ||
                            (elA === "earth" && elB === "water") || (elA === "water" && elB === "earth");
      const clashing = (elA === "fire" && elB === "water") || (elA === "water" && elB === "fire") ||
                       (elA === "air" && elB === "earth") || (elA === "earth" && elB === "air");

      if (complementary) {
        modifiers.attraction_desire += 1.0;
        modifiers.emotional_safety += 1.0;
        factors.push({
          type: "element_balance",
          label: `Complementary elements (${elA}/${elB}): natural magnetism and support`,
          impact: 1.0,
          category: "attraction_desire",
        });
      } else if (clashing) {
        modifiers.communication_flow -= 1.0;
        modifiers.emotional_safety -= 1.0;
        factors.push({
          type: "element_balance",
          label: `Challenging element mix (${elA}/${elB}): requires strong communication to bridge`,
          impact: -1.0,
          category: "communication_flow",
        });
      }
    }
  }

  return { modifiers, factors };
}

function scoreModalityBalance(
  profileA: TropicalChartProfile,
  profileB: TropicalChartProfile,
): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<TropicalFactorType>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<TropicalFactorType>[] = [];

  const countModalities = (p: TropicalChartProfile): Record<string, number> => {
    const mods: Record<string, number> = { cardinal: 0, fixed: 0, mutable: 0 };
    for (const sign of [p.sun_sign, p.moon_sign, p.venus_sign, p.mars_sign, p.mercury_sign]) {
      if (sign && SIGN_MODALITIES[sign]) mods[SIGN_MODALITIES[sign]]++;
    }
    return mods;
  };

  const modA = countModalities(profileA);
  const modB = countModalities(profileB);

  const domModA = Object.entries(modA).sort((a, b) => b[1] - a[1])[0];
  const domModB = Object.entries(modB).sort((a, b) => b[1] - a[1])[0];

  if (domModA && domModB) {
    const [mA] = domModA;
    const [mB] = domModB;

    if (mA === mB) {
      modifiers.long_term_stability += 0.5;
      factors.push({
        type: "modality_balance",
        label: `Shared dominant modality (${mA}): similar pacing and approach`,
        impact: 0.5,
        category: "long_term_stability",
      });
    }
    if ((mA === "fixed" && mB === "mutable") || (mA === "mutable" && mB === "fixed")) {
      modifiers.communication_flow -= 1.0;
      factors.push({
        type: "modality_balance",
        label: "Fixed/Mutable tension: one wants consistency, the other flexibility",
        impact: -1.0,
        category: "communication_flow",
      });
    }
  }

  return { modifiers, factors };
}

function scorePolarityBalance(
  profileA: TropicalChartProfile,
  profileB: TropicalChartProfile,
): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<TropicalFactorType>[];
  flags: SafetyFlag<TropicalFlagCode>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<TropicalFactorType>[] = [];
  const flags: SafetyFlag<TropicalFlagCode>[] = [];

  const computeYinYang = (p: TropicalChartProfile) => {
    let yin = 0, yang = 0;
    for (const sign of [p.sun_sign, p.moon_sign, p.venus_sign, p.mars_sign, p.mercury_sign]) {
      if (sign && SIGN_POLARITY[sign] === "yin") yin++;
      if (sign && SIGN_POLARITY[sign] === "yang") yang++;
    }
    return { yin: yin / 5, yang: yang / 5 };
  };

  const polA = computeYinYang(profileA);
  const polB = computeYinYang(profileB);

  const bothHighYin = polA.yin > 0.8 && polB.yin > 0.8;
  const extremeComplementary = (polA.yin > 0.8 && polB.yang > 0.8) || (polA.yang > 0.8 && polB.yin > 0.8);

  if (bothHighYin) {
    modifiers.attraction_desire -= 1.5;
    factors.push({
      type: "polarity",
      label: "Both strongly yin-oriented: connection is gentle but may lack energetic spark",
      impact: -1.5,
      category: "attraction_desire",
    });
  } else if (extremeComplementary) {
    modifiers.attraction_desire += 1.5;
    modifiers.emotional_safety -= 0.5;
    factors.push({
      type: "polarity",
      label: "Strong yin/yang polarity: powerful magnetism with potential for intensity",
      impact: 1.5,
      category: "attraction_desire",
    });
    flags.push({
      code: "EXTREME_POLARITY_GAP",
      severity: "info",
      message: "Extreme polarity difference creates strong attraction but requires emotional grounding. Moon and Venus connections will determine if it feels safe or overwhelming.",
    });
  } else {
    const gap = Math.abs(polA.yin - polB.yin);
    if (gap > 0.2 && gap <= 0.6) {
      modifiers.attraction_desire += 0.8;
      factors.push({
        type: "polarity",
        label: "Healthy polarity contrast: enough difference for spark, enough similarity for ease",
        impact: 0.8,
        category: "attraction_desire",
      });
    }
  }

  return { modifiers, factors, flags };
}

function computeConfidence(confidenceInputs: TropicalConfidenceInputs): {
  score: number;
  penalties: ConfidencePenalty<TropicalPenaltyCode>[];
} {
  let score = 100;
  const penalties: ConfidencePenalty<TropicalPenaltyCode>[] = [];

  if (!confidenceInputs.time_known) {
    penalties.push({ code: "TIME_UNKNOWN", points: 30, message: "Birth time unknown: houses and angles unavailable" });
    score -= 30;
  }

  if (confidenceInputs.place_precision === "low") {
    penalties.push({ code: "PLACE_APPROXIMATE", points: 15, message: "Birth place approximate: reduced precision for house calculations" });
    score -= 15;
  } else if (confidenceInputs.place_precision === "medium") {
    penalties.push({ code: "PLACE_APPROXIMATE", points: 8, message: "Birth place has moderate precision" });
    score -= 8;
  }

  if (confidenceInputs.moon_certainty === "uncertain") {
    penalties.push({ code: "MOON_UNCERTAIN", points: 20, message: "Moon sign may have changed during the day of birth" });
    score -= 20;
  }

  return { score: Math.max(0, score), penalties };
}

function buildExplainability(
  scores: CompatibilityScores,
  factors: FactorItem<TropicalFactorType>[],
  profileA: TropicalChartProfile,
  profileB: TropicalChartProfile,
): {
  strengths: ExplainItem[];
  challenges: ExplainItem[];
  suggestions: SuggestionItem[];
} {
  const strengths: ExplainItem[] = [];
  const challenges: ExplainItem[] = [];
  const suggestions: SuggestionItem[] = [];

  const categories: SubscoreCategory[] = [
    "emotional_safety", "attraction_desire", "communication_flow",
    "long_term_stability", "growth_potential",
  ];

  for (const cat of categories) {
    const score = scores[cat];
    if (score >= 65) {
      const topFactor = factors.find(f => f.category === cat && f.impact > 0);
      strengths.push({
        category: cat,
        label: topFactor?.label ?? getDefaultStrengthLabel(cat),
        detail: getStrengthDetail(cat, score, profileA, profileB),
      });
    } else if (score < 45) {
      const topChallenge = factors.find(f => f.category === cat && f.impact < 0);
      challenges.push({
        category: cat,
        label: topChallenge?.label ?? getDefaultChallengeLabel(cat),
        detail: getChallengeDetail(cat, score),
      });
      suggestions.push({
        category: cat,
        prompt: getSuggestionPrompt(cat),
        why_it_helps: getSuggestionWhy(cat),
      });
    }
  }

  if (strengths.length === 0) {
    const best = categories.reduce((a, b) => scores[a] >= scores[b] ? a : b);
    strengths.push({
      category: best,
      label: getDefaultStrengthLabel(best),
      detail: `Your strongest cosmic alignment area at ${scores[best]}%.`,
    });
  }
  if (suggestions.length === 0) {
    suggestions.push({
      category: "growth_potential",
      prompt: "Explore each other's Jupiter sign qualities to find shared sources of joy and expansion.",
      why_it_helps: "Jupiter connections reveal where your relationship naturally expands and feels abundant.",
    });
  }

  return { strengths, challenges, suggestions };
}

function getDefaultStrengthLabel(cat: SubscoreCategory): string {
  const labels: Record<SubscoreCategory, string> = {
    emotional_safety: "Emotional resonance in your charts",
    attraction_desire: "Natural astrological chemistry",
    communication_flow: "Mercury connections support understanding",
    long_term_stability: "Saturn bonds create lasting structure",
    growth_potential: "Jupiter aspects inspire mutual growth",
  };
  return labels[cat];
}

function getDefaultChallengeLabel(cat: SubscoreCategory): string {
  const labels: Record<SubscoreCategory, string> = {
    emotional_safety: "Emotional wavelengths may need tuning",
    attraction_desire: "Chemistry requires intentional cultivation",
    communication_flow: "Communication styles may differ",
    long_term_stability: "Building structure requires shared effort",
    growth_potential: "Growth patterns may need alignment",
  };
  return labels[cat];
}

function getStrengthDetail(cat: SubscoreCategory, score: number, a: TropicalChartProfile, b: TropicalChartProfile): string {
  const details: Record<SubscoreCategory, string> = {
    emotional_safety: `Your Moon and Venus placements create a naturally comforting emotional atmosphere (${score}%).`,
    attraction_desire: `Venus-Mars and Sun connections generate genuine chemistry and mutual fascination (${score}%).`,
    communication_flow: `Mercury alignments help you understand each other's thinking and expression style (${score}%).`,
    long_term_stability: `Saturn and Sun connections provide a solid foundation for lasting commitment (${score}%).`,
    growth_potential: `Jupiter aspects indicate mutual inspiration and shared expansion (${score}%).`,
  };
  return details[cat];
}

function getChallengeDetail(cat: SubscoreCategory, score: number): string {
  const details: Record<SubscoreCategory, string> = {
    emotional_safety: `Emotional needs may not always align naturally. Conscious reassurance strengthens the bond (${score}%).`,
    attraction_desire: `Physical chemistry may build more slowly. Shared experiences and novelty can ignite the spark (${score}%).`,
    communication_flow: `Communication styles may clash at times. Active listening and patience are your tools (${score}%).`,
    long_term_stability: `Long-term structure may need deliberate building. Shared goals and routines will help (${score}%).`,
    growth_potential: `Growth may happen in different directions. Regular check-ins keep you aligned (${score}%).`,
  };
  return details[cat];
}

function getSuggestionPrompt(cat: SubscoreCategory): string {
  const prompts: Record<SubscoreCategory, string> = {
    emotional_safety: "Create a daily check-in ritual where you share one feeling and one need. This builds the emotional language your charts need.",
    attraction_desire: "Introduce intentional novelty: try new experiences together that activate both of your Mars signs' energies.",
    communication_flow: "When disagreements arise, pause and restate what you heard before responding. Mercury challenges respond well to patience.",
    long_term_stability: "Build one shared weekly ritual that honors both of your needs. Consistency creates the Saturn-supported structure you need.",
    growth_potential: "Take turns teaching each other something new each month. Jupiter loves expansion through shared learning.",
  };
  return prompts[cat];
}

function getSuggestionWhy(cat: SubscoreCategory): string {
  const whys: Record<SubscoreCategory, string> = {
    emotional_safety: "Emotional safety is built through consistent, predictable responsiveness, not grand gestures.",
    attraction_desire: "Desire responds to novelty and intentional pursuit, keeping the energetic spark alive over time.",
    communication_flow: "Mercury-related friction softens dramatically with active listening and reflective communication.",
    long_term_stability: "Saturn energies are strengthened by structure, commitment, and shared responsibility.",
    growth_potential: "Growth happens when both partners feel supported in their individual evolution and exploration.",
  };
  return whys[cat];
}

function getFactorType(planetA: string, planetB: string): TropicalFactorType {
  const p = getPairKey(planetA, planetB);
  if (p.includes("sun") && p.includes("moon")) return "sun_moon";
  if (p.includes("venus") && p.includes("mars")) return "venus_mars";
  if (p.includes("mercury")) return "mercury_aspect";
  if (p === "moon-moon") return "moon_moon";
  if (p.includes("saturn")) return "saturn_aspect";
  if (p.includes("jupiter")) return "outer_planet";
  return "sun_moon";
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function computeTropicalCompatibility(
  userAId: string,
  userBId: string,
  profileA: TropicalChartProfile,
  profileB: TropicalChartProfile,
  confidenceInputs: TropicalConfidenceInputs = {
    time_known: false,
    place_precision: "medium",
    moon_certainty: "certain",
  },
): TropicalEngineOutput {
  const startTime = Date.now();

  const aspectResult = scoreAspects(profileA, profileB);
  const houseOverlayResult = scoreHouseOverlays(profileA, profileB);
  const elementResult = scoreElementBalance(profileA, profileB);
  const modalityResult = scoreModalityBalance(profileA, profileB);
  const polarityResult = scorePolarityBalance(profileA, profileB);

  const rawScores = { ...aspectResult.rawScores };
  for (const mods of [houseOverlayResult.modifiers, elementResult.modifiers, modalityResult.modifiers, polarityResult.modifiers]) {
    for (const cat of Object.keys(rawScores) as SubscoreCategory[]) {
      rawScores[cat] += mods[cat];
    }
  }

  const normalizedScores = {
    emotional_safety: normalizeScore(rawScores.emotional_safety, 0.9, 0),
    attraction_desire: normalizeScore(rawScores.attraction_desire, 0.9, 0),
    communication_flow: normalizeScore(rawScores.communication_flow, 0.9, 0),
    long_term_stability: normalizeScore(rawScores.long_term_stability, 0.9, 0),
    growth_potential: normalizeScore(rawScores.growth_potential, 0.9, 0),
  };

  const overallWeights: Partial<Record<SubscoreCategory, number>> = {
    emotional_safety: 0.28,
    attraction_desire: 0.22,
    communication_flow: 0.18,
    long_term_stability: 0.22,
    growth_potential: 0.10,
  };
  const overall = Math.round(
    normalizedScores.emotional_safety * 0.28 +
    normalizedScores.attraction_desire * 0.22 +
    normalizedScores.communication_flow * 0.18 +
    normalizedScores.long_term_stability * 0.22 +
    normalizedScores.growth_potential * 0.10
  );

  const scores: CompatibilityScores = { overall, ...normalizedScores };

  const allFactors = [
    ...aspectResult.factors,
    ...houseOverlayResult.factors,
    ...elementResult.factors,
    ...modalityResult.factors,
    ...polarityResult.factors,
  ];
  const allFlags: SafetyFlag<TropicalFlagCode>[] = [
    ...aspectResult.flags,
    ...polarityResult.flags,
  ];

  const confidenceResult = computeConfidence(confidenceInputs);
  if (confidenceResult.score < 40) {
    allFlags.push({
      code: "LOW_CONFIDENCE_INPUTS",
      severity: "caution",
      message: "Astrological data confidence is low. Results should be interpreted as directional, not definitive.",
    });
  }

  if (scores.emotional_safety < 40 && scores.attraction_desire > 75) {
    allFlags.push({
      code: "VENUS_MARS_VOLATILE",
      severity: "caution",
      message: "Intense chemistry with limited emotional safety. This combination needs conscious boundaries and emotional skills.",
    });
  }

  const { strengths, challenges, suggestions } = buildExplainability(scores, allFactors, profileA, profileB);

  const sortedFactors = [...allFactors]
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
    .slice(0, 20);

  const runtimeMs = Date.now() - startTime;

  return {
    schema_version: "1.0.0",
    engine: { branch: "tropical", version: "1.0.0" },
    pair: { user_a_id: userAId, user_b_id: userBId },
    inputs: { user_a: profileA, user_b: profileB },
    scores,
    confidence: {
      score: confidenceResult.score,
      level: determineConfidenceLevel(confidenceResult.score),
      penalties: confidenceResult.penalties,
      inputs: confidenceInputs,
    },
    explainability: {
      strengths,
      challenges,
      suggestions,
      top_factors: sortedFactors,
    },
    flags: allFlags,
    metadata: {
      generated_at: new Date().toISOString(),
      runtime_ms: runtimeMs,
      inputs_used: {
        time_known: confidenceInputs.time_known,
        place_precision: confidenceInputs.place_precision !== "low",
        moon_calculated: confidenceInputs.moon_certainty === "certain",
        houses_calculated: confidenceInputs.time_known,
        aspects_calculated: true,
      },
    },
  };
}

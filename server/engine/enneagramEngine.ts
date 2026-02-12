import type {
  EnneagramProfile,
  EnneagramEngineOutput,
  EnneagramFactorType,
  EnneagramFlagCode,
  EnneagramPenaltyCode,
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
  computeOverall,
  determineConfidenceLevel,
} from "@shared/compatibilityTypes";

const CORE_PAIRING_MATRIX: Record<string, {
  emotional_safety: number;
  attraction_desire: number;
  communication_flow: number;
  long_term_stability: number;
  growth_potential: number;
}> = {
  "1-1": { emotional_safety: 3, attraction_desire: 1, communication_flow: 2, long_term_stability: 4, growth_potential: 2 },
  "1-2": { emotional_safety: 3, attraction_desire: 3, communication_flow: 3, long_term_stability: 4, growth_potential: 4 },
  "1-3": { emotional_safety: 2, attraction_desire: 3, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "1-4": { emotional_safety: 2, attraction_desire: 4, communication_flow: 2, long_term_stability: 2, growth_potential: 4 },
  "1-5": { emotional_safety: 3, attraction_desire: 2, communication_flow: 2, long_term_stability: 4, growth_potential: 3 },
  "1-6": { emotional_safety: 4, attraction_desire: 2, communication_flow: 3, long_term_stability: 4, growth_potential: 3 },
  "1-7": { emotional_safety: 2, attraction_desire: 4, communication_flow: 3, long_term_stability: 2, growth_potential: 4 },
  "1-8": { emotional_safety: 2, attraction_desire: 3, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "1-9": { emotional_safety: 4, attraction_desire: 2, communication_flow: 3, long_term_stability: 4, growth_potential: 3 },
  "2-2": { emotional_safety: 4, attraction_desire: 3, communication_flow: 3, long_term_stability: 3, growth_potential: 2 },
  "2-3": { emotional_safety: 3, attraction_desire: 4, communication_flow: 3, long_term_stability: 3, growth_potential: 3 },
  "2-4": { emotional_safety: 3, attraction_desire: 4, communication_flow: 3, long_term_stability: 2, growth_potential: 4 },
  "2-5": { emotional_safety: 2, attraction_desire: 2, communication_flow: 1, long_term_stability: 2, growth_potential: 3 },
  "2-6": { emotional_safety: 4, attraction_desire: 2, communication_flow: 3, long_term_stability: 4, growth_potential: 3 },
  "2-7": { emotional_safety: 2, attraction_desire: 4, communication_flow: 3, long_term_stability: 2, growth_potential: 3 },
  "2-8": { emotional_safety: 2, attraction_desire: 4, communication_flow: 2, long_term_stability: 3, growth_potential: 4 },
  "2-9": { emotional_safety: 4, attraction_desire: 2, communication_flow: 3, long_term_stability: 4, growth_potential: 3 },
  "3-3": { emotional_safety: 2, attraction_desire: 4, communication_flow: 3, long_term_stability: 3, growth_potential: 2 },
  "3-4": { emotional_safety: 2, attraction_desire: 3, communication_flow: 2, long_term_stability: 2, growth_potential: 4 },
  "3-5": { emotional_safety: 2, attraction_desire: 2, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "3-6": { emotional_safety: 3, attraction_desire: 2, communication_flow: 3, long_term_stability: 3, growth_potential: 3 },
  "3-7": { emotional_safety: 2, attraction_desire: 4, communication_flow: 4, long_term_stability: 2, growth_potential: 3 },
  "3-8": { emotional_safety: 2, attraction_desire: 4, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "3-9": { emotional_safety: 3, attraction_desire: 2, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "4-4": { emotional_safety: 3, attraction_desire: 4, communication_flow: 3, long_term_stability: 1, growth_potential: 3 },
  "4-5": { emotional_safety: 3, attraction_desire: 3, communication_flow: 2, long_term_stability: 3, growth_potential: 4 },
  "4-6": { emotional_safety: 3, attraction_desire: 2, communication_flow: 3, long_term_stability: 3, growth_potential: 3 },
  "4-7": { emotional_safety: 1, attraction_desire: 4, communication_flow: 2, long_term_stability: 1, growth_potential: 4 },
  "4-8": { emotional_safety: 2, attraction_desire: 4, communication_flow: 2, long_term_stability: 2, growth_potential: 4 },
  "4-9": { emotional_safety: 4, attraction_desire: 2, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "5-5": { emotional_safety: 4, attraction_desire: 1, communication_flow: 2, long_term_stability: 4, growth_potential: 2 },
  "5-6": { emotional_safety: 3, attraction_desire: 2, communication_flow: 3, long_term_stability: 3, growth_potential: 3 },
  "5-7": { emotional_safety: 2, attraction_desire: 3, communication_flow: 3, long_term_stability: 2, growth_potential: 4 },
  "5-8": { emotional_safety: 2, attraction_desire: 3, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "5-9": { emotional_safety: 4, attraction_desire: 1, communication_flow: 2, long_term_stability: 4, growth_potential: 2 },
  "6-6": { emotional_safety: 4, attraction_desire: 2, communication_flow: 3, long_term_stability: 4, growth_potential: 2 },
  "6-7": { emotional_safety: 2, attraction_desire: 3, communication_flow: 3, long_term_stability: 2, growth_potential: 3 },
  "6-8": { emotional_safety: 2, attraction_desire: 3, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "6-9": { emotional_safety: 4, attraction_desire: 2, communication_flow: 3, long_term_stability: 4, growth_potential: 3 },
  "7-7": { emotional_safety: 2, attraction_desire: 4, communication_flow: 4, long_term_stability: 1, growth_potential: 2 },
  "7-8": { emotional_safety: 1, attraction_desire: 4, communication_flow: 2, long_term_stability: 2, growth_potential: 3 },
  "7-9": { emotional_safety: 3, attraction_desire: 2, communication_flow: 3, long_term_stability: 3, growth_potential: 3 },
  "8-8": { emotional_safety: 1, attraction_desire: 4, communication_flow: 1, long_term_stability: 2, growth_potential: 2 },
  "8-9": { emotional_safety: 3, attraction_desire: 2, communication_flow: 2, long_term_stability: 3, growth_potential: 4 },
  "9-9": { emotional_safety: 4, attraction_desire: 1, communication_flow: 2, long_term_stability: 4, growth_potential: 1 },
};

const ENNEAGRAM_CENTERS: Record<number, "heart" | "head" | "gut"> = {
  2: "heart", 3: "heart", 4: "heart",
  5: "head", 6: "head", 7: "head",
  8: "gut", 9: "gut", 1: "gut",
};

const STRESS_LINES: Record<number, number> = {
  1: 4, 2: 8, 3: 9, 4: 2, 5: 7, 6: 3, 7: 1, 8: 5, 9: 6,
};

const SECURITY_LINES: Record<number, number> = {
  1: 7, 2: 4, 3: 6, 4: 1, 5: 8, 6: 9, 7: 5, 8: 2, 9: 3,
};

const TYPE_LABELS: Record<number, string> = {
  1: "The Reformer", 2: "The Helper", 3: "The Achiever",
  4: "The Individualist", 5: "The Investigator", 6: "The Loyalist",
  7: "The Enthusiast", 8: "The Challenger", 9: "The Peacemaker",
};

function getPairingKey(a: number, b: number): string {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return `${lo}-${hi}`;
}

function getCorePairingScores(a: number, b: number) {
  const key = getPairingKey(a, b);
  return CORE_PAIRING_MATRIX[key] ?? {
    emotional_safety: 2, attraction_desire: 2,
    communication_flow: 2, long_term_stability: 2, growth_potential: 2,
  };
}

function scoreWingInteraction(a: EnneagramProfile, b: EnneagramProfile): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<EnneagramFactorType>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<EnneagramFactorType>[] = [];

  if (!a.wing || !b.wing) return { modifiers, factors };

  const wingNumA = parseInt(a.wing.split("w")[1]);
  const wingNumB = parseInt(b.wing.split("w")[1]);

  if (wingNumA === b.core_type || wingNumB === a.core_type) {
    modifiers.communication_flow += 0.4;
    modifiers.emotional_safety += 0.3;
    factors.push({
      type: "wing_interaction",
      label: `Wing-to-core resonance: ${a.wing} ↔ Type ${b.core_type}`,
      impact: 0.7,
      category: "communication_flow",
      details: { wingA: a.wing, wingB: b.wing },
    });
  }

  if (wingNumA === wingNumB) {
    modifiers.communication_flow += 0.3;
    modifiers.attraction_desire += 0.2;
    factors.push({
      type: "wing_interaction",
      label: `Shared wing direction toward ${wingNumA}`,
      impact: 0.5,
      category: "communication_flow",
    });
  }

  const aCenter = ENNEAGRAM_CENTERS[wingNumA];
  const bCenter = ENNEAGRAM_CENTERS[wingNumB];
  if (aCenter && bCenter && aCenter !== bCenter) {
    modifiers.growth_potential += 0.2;
  }

  return { modifiers, factors };
}

function scoreInstinctStack(a: EnneagramProfile, b: EnneagramProfile): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<EnneagramFactorType>[];
  flags: SafetyFlag<EnneagramFlagCode>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<EnneagramFactorType>[] = [];
  const flags: SafetyFlag<EnneagramFlagCode>[] = [];

  if (!a.instinct_stack || !b.instinct_stack) return { modifiers, factors, flags };

  const domA = a.instinct_stack[0];
  const domB = b.instinct_stack[0];

  if (domA === domB) {
    const instinctLabel = { sp: "Self-Preservation", sx: "One-to-One", so: "Social" }[domA];
    if (domA === "sx") {
      modifiers.attraction_desire += 0.6;
      modifiers.emotional_safety -= 0.2;
      factors.push({
        type: "instinct_stack",
        label: `Shared sx-dominant: intense mutual desire`,
        impact: 0.6,
        category: "attraction_desire",
      });
    } else if (domA === "sp") {
      modifiers.long_term_stability += 0.5;
      modifiers.emotional_safety += 0.3;
      modifiers.attraction_desire -= 0.2;
      factors.push({
        type: "instinct_stack",
        label: `Shared sp-dominant: grounded, safety-oriented bond`,
        impact: 0.5,
        category: "long_term_stability",
      });
    } else {
      modifiers.communication_flow += 0.4;
      modifiers.long_term_stability += 0.2;
      factors.push({
        type: "instinct_stack",
        label: `Shared so-dominant: connected through shared belonging`,
        impact: 0.4,
        category: "communication_flow",
      });
    }
  } else {
    if ((domA === "sx" && domB === "sp") || (domA === "sp" && domB === "sx")) {
      modifiers.attraction_desire += 0.3;
      modifiers.emotional_safety -= 0.3;
      flags.push({
        code: "PURSUER_WITHDRAWER_RISK",
        severity: "caution",
        message: "sx-dominant and sp-dominant pairing may create a pursuer-withdrawer dynamic. The sx-lead may feel the sp-lead is withholding; the sp-lead may feel overwhelmed.",
      });
      factors.push({
        type: "instinct_stack",
        label: `sx/sp tension: intensity vs. safety needs`,
        impact: -0.3,
        category: "emotional_safety",
      });
    }
    if ((domA === "sx" && domB === "so") || (domA === "so" && domB === "sx")) {
      modifiers.attraction_desire += 0.2;
      modifiers.communication_flow -= 0.2;
      factors.push({
        type: "instinct_stack",
        label: `sx/so contrast: private intensity vs. social focus`,
        impact: -0.2,
        category: "communication_flow",
      });
    }
  }

  const blindA = a.instinct_stack[2];
  const blindB = b.instinct_stack[2];
  if (blindA === blindB) {
    modifiers.growth_potential -= 0.2;
    factors.push({
      type: "instinct_stack",
      label: `Shared blind spot (${blindA}) may create relational gaps`,
      impact: -0.2,
      category: "growth_potential",
    });
  }

  return { modifiers, factors, flags };
}

function scoreStressSecurityLines(a: EnneagramProfile, b: EnneagramProfile): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<EnneagramFactorType>[];
  flags: SafetyFlag<EnneagramFlagCode>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<EnneagramFactorType>[] = [];
  const flags: SafetyFlag<EnneagramFlagCode>[] = [];

  const stressA = STRESS_LINES[a.core_type];
  const stressB = STRESS_LINES[b.core_type];
  const securityA = SECURITY_LINES[a.core_type];
  const securityB = SECURITY_LINES[b.core_type];

  if (securityA === b.core_type || securityB === a.core_type) {
    modifiers.growth_potential += 0.5;
    modifiers.emotional_safety += 0.3;
    const direction = securityA === b.core_type ? "A→B" : "B→A";
    factors.push({
      type: "growth_line",
      label: `Security line connection (${direction}): one partner embodies the other's growth direction`,
      impact: 0.5,
      category: "growth_potential",
    });
  }

  if (stressA === b.core_type || stressB === a.core_type) {
    modifiers.emotional_safety -= 0.3;
    modifiers.long_term_stability -= 0.2;
    const direction = stressA === b.core_type ? "A→B" : "B→A";
    factors.push({
      type: "stress_line",
      label: `Stress line activation (${direction}): one partner may trigger reactive patterns in the other`,
      impact: -0.3,
      category: "emotional_safety",
    });
    flags.push({
      code: "CONFLICT_ESCALATION_RISK",
      severity: "caution",
      message: `Stress line connection detected. Under pressure, one partner's reactive behavior mirrors what the other fears most. Awareness and skills can transform this into growth.`,
    });
  }

  if (stressA === b.core_type && stressB === a.core_type) {
    modifiers.emotional_safety -= 0.4;
    modifiers.long_term_stability -= 0.3;
    flags.push({
      code: "SHAME_SPIRAL_RISK",
      severity: "caution",
      message: "Mutual stress line activation: both partners can trigger each other's reactive patterns simultaneously. Requires strong emotional regulation skills.",
    });
  }

  return { modifiers, factors, flags };
}

function scoreHealthLevels(a: EnneagramProfile, b: EnneagramProfile): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<EnneagramFactorType>[];
  flags: SafetyFlag<EnneagramFlagCode>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<EnneagramFactorType>[] = [];
  const flags: SafetyFlag<EnneagramFlagCode>[] = [];

  if (a.average_health_level == null || b.average_health_level == null) return { modifiers, factors, flags };

  const gap = Math.abs(a.average_health_level - b.average_health_level);
  const avgHealth = (a.average_health_level + b.average_health_level) / 2;

  if (avgHealth <= 3) {
    modifiers.emotional_safety += 0.4;
    modifiers.growth_potential += 0.3;
    modifiers.long_term_stability += 0.3;
    factors.push({
      type: "health_level",
      label: "Both partners show healthy integration and emotional regulation",
      impact: 0.4,
      category: "emotional_safety",
    });
  } else if (avgHealth >= 7) {
    modifiers.emotional_safety -= 0.4;
    modifiers.long_term_stability -= 0.3;
    factors.push({
      type: "health_level",
      label: "Both partners may be operating from reactive patterns",
      impact: -0.4,
      category: "emotional_safety",
    });
  }

  if (gap >= 3) {
    modifiers.long_term_stability -= 0.3;
    modifiers.communication_flow -= 0.2;
    factors.push({
      type: "health_level",
      label: `Significant health level gap (${gap} levels): may create imbalance in emotional labor`,
      impact: -0.3,
      category: "long_term_stability",
    });
  }

  return { modifiers, factors, flags };
}

function scoreCenterBalance(a: EnneagramProfile, b: EnneagramProfile): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<EnneagramFactorType>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<EnneagramFactorType>[] = [];

  const centerA = ENNEAGRAM_CENTERS[a.core_type];
  const centerB = ENNEAGRAM_CENTERS[b.core_type];

  if (centerA === centerB) {
    modifiers.communication_flow += 0.3;
    modifiers.emotional_safety += 0.2;
    modifiers.growth_potential -= 0.2;
    factors.push({
      type: "center_balance",
      label: `Same center (${centerA}): natural understanding but may amplify shared blind spots`,
      impact: 0.3,
      category: "communication_flow",
    });
  } else {
    const centers = [centerA, centerB].sort();
    const key = centers.join("/");
    if (key === "gut/heart") {
      modifiers.attraction_desire += 0.3;
      modifiers.growth_potential += 0.3;
      factors.push({
        type: "center_balance",
        label: "Gut/Heart balance: action meets feeling for passionate growth",
        impact: 0.3,
        category: "growth_potential",
      });
    } else if (key === "head/heart") {
      modifiers.communication_flow += 0.2;
      modifiers.growth_potential += 0.3;
      factors.push({
        type: "center_balance",
        label: "Head/Heart balance: thought meets emotion for deeper understanding",
        impact: 0.3,
        category: "growth_potential",
      });
    } else if (key === "gut/head") {
      modifiers.long_term_stability += 0.2;
      modifiers.growth_potential += 0.3;
      factors.push({
        type: "center_balance",
        label: "Gut/Head balance: instinct meets analysis for grounded decisions",
        impact: 0.3,
        category: "growth_potential",
      });
    }
  }

  return { modifiers, factors };
}

function computeConfidence(a: EnneagramProfile, b: EnneagramProfile): {
  score: number;
  penalties: ConfidencePenalty<EnneagramPenaltyCode>[];
} {
  let score = 100;
  const penalties: ConfidencePenalty<EnneagramPenaltyCode>[] = [];

  if (a.typing_method === "unknown") {
    penalties.push({ code: "TYPE_UNKNOWN_A", points: 30, message: "User A's Enneagram type is unverified" });
    score -= 30;
  }
  if (b.typing_method === "unknown") {
    penalties.push({ code: "TYPE_UNKNOWN_B", points: 30, message: "User B's Enneagram type is unverified" });
    score -= 30;
  }

  const avgCertainty = (a.certainty + b.certainty) / 2;
  if (avgCertainty < 0.5) {
    const penalty = Math.round((0.5 - avgCertainty) * 40);
    penalties.push({ code: "LOW_CERTAINTY", points: penalty, message: `Low typing certainty (avg ${Math.round(avgCertainty * 100)}%)` });
    score -= penalty;
  }

  if (!a.wing || !b.wing) {
    penalties.push({ code: "MISSING_WING", points: 10, message: "Wing data missing for one or both users" });
    score -= 10;
  }
  if (!a.instinct_stack || !b.instinct_stack) {
    penalties.push({ code: "MISSING_INSTINCTS", points: 15, message: "Instinct stack missing for one or both users" });
    score -= 15;
  }

  return { score: Math.max(0, score), penalties };
}

function buildExplainability(
  scores: CompatibilityScores,
  factors: FactorItem<EnneagramFactorType>[],
  a: EnneagramProfile,
  b: EnneagramProfile,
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

  const labelA = TYPE_LABELS[a.core_type];
  const labelB = TYPE_LABELS[b.core_type];

  for (const cat of categories) {
    const score = scores[cat];
    if (score >= 65) {
      strengths.push({
        category: cat,
        label: getStrengthLabel(cat, a.core_type, b.core_type),
        detail: getStrengthDetail(cat, score, labelA, labelB),
      });
    } else if (score < 45) {
      challenges.push({
        category: cat,
        label: getChallengeLabel(cat, a.core_type, b.core_type),
        detail: getChallengeDetail(cat, score, labelA, labelB),
      });
      suggestions.push({
        category: cat,
        prompt: getSuggestionPrompt(cat, a.core_type, b.core_type),
        why_it_helps: getSuggestionWhy(cat),
      });
    }
  }

  if (strengths.length === 0) {
    const best = categories.reduce((a, b) => scores[a] >= scores[b] ? a : b);
    strengths.push({
      category: best,
      label: getStrengthLabel(best, a.core_type, b.core_type),
      detail: `Your strongest alignment area at ${scores[best]}%.`,
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      category: "growth_potential",
      prompt: "Explore what each of you values most in connection and share it openly.",
      why_it_helps: "Understanding motivational differences builds empathy and prevents misinterpretation.",
    });
  }

  return { strengths, challenges, suggestions };
}

function getStrengthLabel(cat: SubscoreCategory, a: number, b: number): string {
  const labels: Record<SubscoreCategory, string> = {
    emotional_safety: `Types ${a} and ${b} create a safe emotional container`,
    attraction_desire: `Natural chemistry between Types ${a} and ${b}`,
    communication_flow: `Types ${a} and ${b} speak each other's language`,
    long_term_stability: `Types ${a} and ${b} build lasting structure together`,
    growth_potential: `Types ${a} and ${b} catalyze each other's growth`,
  };
  return labels[cat];
}

function getStrengthDetail(cat: SubscoreCategory, score: number, a: string, b: string): string {
  const details: Record<SubscoreCategory, string> = {
    emotional_safety: `${a} and ${b} naturally create space for vulnerability and authentic expression (${score}%).`,
    attraction_desire: `${a} and ${b} share a compelling energetic pull that sustains desire (${score}%).`,
    communication_flow: `${a} and ${b} find it natural to express, listen, and repair in conversation (${score}%).`,
    long_term_stability: `${a} and ${b} have complementary approaches to commitment and responsibility (${score}%).`,
    growth_potential: `${a} and ${b} challenge each other in ways that promote transformation (${score}%).`,
  };
  return details[cat];
}

function getChallengeLabel(cat: SubscoreCategory, a: number, b: number): string {
  const labels: Record<SubscoreCategory, string> = {
    emotional_safety: `Types ${a} and ${b} may struggle with emotional regulation together`,
    attraction_desire: `Chemistry between Types ${a} and ${b} may need cultivation`,
    communication_flow: `Types ${a} and ${b} may have different communication rhythms`,
    long_term_stability: `Types ${a} and ${b} may face sustainability challenges`,
    growth_potential: `Types ${a} and ${b} may reinforce each other's patterns`,
  };
  return labels[cat];
}

function getChallengeDetail(cat: SubscoreCategory, score: number, a: string, b: string): string {
  const details: Record<SubscoreCategory, string> = {
    emotional_safety: `${a} and ${b} may trigger each other's core fears under stress. Intentional reassurance and boundary awareness are important (${score}%).`,
    attraction_desire: `${a} and ${b} may experience a slower-building or different kind of attraction that requires patience and exploration (${score}%).`,
    communication_flow: `${a} and ${b} may have different timing, styles, or approaches to conflict. Learning each other's language is key (${score}%).`,
    long_term_stability: `${a} and ${b} may face challenges sustaining momentum without active effort and shared structure (${score}%).`,
    growth_potential: `${a} and ${b} may stay comfortable rather than challenging each other. Intentional growth conversations can shift this (${score}%).`,
  };
  return details[cat];
}

function getSuggestionPrompt(cat: SubscoreCategory, a: number, b: number): string {
  const prompts: Record<SubscoreCategory, string> = {
    emotional_safety: `Practice naming your emotional needs before they become reactive. As a ${a} and ${b}, your triggers are different—learn them together.`,
    attraction_desire: `Create novelty through shared experiences that activate both of your energies. Surprise and intentional pursuit can reignite chemistry.`,
    communication_flow: `Establish a shared repair ritual for after misunderstandings. Agree on a "pause and return" signal when conversations get heated.`,
    long_term_stability: `Build shared rituals and routines that honor both partners' needs for autonomy and connection. Structure supports freedom.`,
    growth_potential: `Set quarterly "growth check-ins" where you share one thing you've learned about yourself and one thing you appreciate about the other.`,
  };
  return prompts[cat];
}

function getSuggestionWhy(cat: SubscoreCategory): string {
  const whys: Record<SubscoreCategory, string> = {
    emotional_safety: "Proactive emotional communication prevents the buildup of resentment and reactive patterns.",
    attraction_desire: "Intentional engagement with desire keeps the relationship dynamic and prevents stagnation.",
    communication_flow: "Having agreed-upon repair strategies reduces conflict escalation and builds trust in the process.",
    long_term_stability: "Shared structure creates predictability, which is the foundation of lasting security.",
    growth_potential: "Regular reflection transforms automatic patterns into conscious choices and mutual evolution.",
  };
  return whys[cat];
}

export function computeEnneagramCompatibility(
  userAId: string,
  userBId: string,
  profileA: EnneagramProfile,
  profileB: EnneagramProfile,
): EnneagramEngineOutput {
  const startTime = Date.now();

  const baseScores = getCorePairingScores(profileA.core_type, profileB.core_type);

  const rawScores: Record<SubscoreCategory, number> = {
    emotional_safety: baseScores.emotional_safety,
    attraction_desire: baseScores.attraction_desire,
    communication_flow: baseScores.communication_flow,
    long_term_stability: baseScores.long_term_stability,
    growth_potential: baseScores.growth_potential,
  };

  const allFactors: FactorItem<EnneagramFactorType>[] = [];
  const allFlags: SafetyFlag<EnneagramFlagCode>[] = [];

  allFactors.push({
    type: "core_pairing",
    label: `Type ${profileA.core_type} (${TYPE_LABELS[profileA.core_type]}) × Type ${profileB.core_type} (${TYPE_LABELS[profileB.core_type]})`,
    impact: (baseScores.emotional_safety + baseScores.attraction_desire + baseScores.communication_flow + baseScores.long_term_stability + baseScores.growth_potential) / 5,
    category: "emotional_safety",
    details: { scores: baseScores },
  });

  const wing = scoreWingInteraction(profileA, profileB);
  const instinct = scoreInstinctStack(profileA, profileB);
  const stressSecurity = scoreStressSecurityLines(profileA, profileB);
  const health = scoreHealthLevels(profileA, profileB);
  const center = scoreCenterBalance(profileA, profileB);

  const allModifierSets = [wing.modifiers, instinct.modifiers, stressSecurity.modifiers, health.modifiers, center.modifiers];
  for (const mods of allModifierSets) {
    for (const cat of Object.keys(rawScores) as SubscoreCategory[]) {
      rawScores[cat] += mods[cat];
    }
  }

  allFactors.push(...wing.factors, ...instinct.factors, ...stressSecurity.factors, ...health.factors, ...center.factors);
  allFlags.push(...instinct.flags, ...stressSecurity.flags, ...health.flags);

  const normalizedScores = {
    emotional_safety: normalizeScore(rawScores.emotional_safety, 0.9, 2),
    attraction_desire: normalizeScore(rawScores.attraction_desire, 0.9, 2),
    communication_flow: normalizeScore(rawScores.communication_flow, 0.9, 2),
    long_term_stability: normalizeScore(rawScores.long_term_stability, 0.9, 2),
    growth_potential: normalizeScore(rawScores.growth_potential, 0.9, 2),
  };

  const overall = computeOverall(normalizedScores);
  const scores: CompatibilityScores = { overall, ...normalizedScores };

  const confidenceResult = computeConfidence(profileA, profileB);

  if (confidenceResult.score < 40) {
    allFlags.push({
      code: "LOW_CONFIDENCE_INPUTS",
      severity: "caution",
      message: "Enneagram data confidence is low. Results should be interpreted as directional, not definitive.",
    });
  }

  const { strengths, challenges, suggestions } = buildExplainability(scores, allFactors, profileA, profileB);

  const sortedFactors = [...allFactors]
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
    .slice(0, 20);

  const runtimeMs = Date.now() - startTime;

  return {
    schema_version: "1.0.0",
    engine: { branch: "enneagram", version: "1.0.0" },
    pair: { user_a_id: userAId, user_b_id: userBId },
    inputs: { user_a: profileA, user_b: profileB },
    scores,
    confidence: {
      score: confidenceResult.score,
      level: determineConfidenceLevel(confidenceResult.score),
      penalties: confidenceResult.penalties,
      inputs: {
        typing_method: profileA.typing_method === profileB.typing_method
          ? profileA.typing_method
          : "self_report",
        certainty_a: profileA.certainty,
        certainty_b: profileB.certainty,
      },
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
        core_type: true,
        wing: !!(profileA.wing && profileB.wing),
        instincts: !!(profileA.instinct_stack && profileB.instinct_stack),
        levels: !!(profileA.average_health_level != null && profileB.average_health_level != null),
      },
    },
  };
}

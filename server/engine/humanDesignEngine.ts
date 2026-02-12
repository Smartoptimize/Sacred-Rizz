import type {
  HumanDesignProfile,
  HumanDesignEngineOutput,
  HumanDesignFactorType,
  HumanDesignFlagCode,
  HumanDesignPenaltyCode,
  HumanDesignType,
  HumanDesignAuthority,
  HumanDesignCenter,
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

const TYPE_LABELS: Record<HumanDesignType, string> = {
  generator: "Generator",
  manifesting_generator: "Manifesting Generator",
  manifestor: "Manifestor",
  projector: "Projector",
  reflector: "Reflector",
};

interface TypePairingScores {
  emotional_safety: number;
  attraction_desire: number;
  communication_flow: number;
  long_term_stability: number;
  growth_potential: number;
}

function getTypePairingKey(a: HumanDesignType, b: HumanDesignType): string {
  const order: HumanDesignType[] = ["generator", "manifesting_generator", "manifestor", "projector", "reflector"];
  const [lo, hi] = [a, b].sort((x, y) => order.indexOf(x) - order.indexOf(y));
  return `${lo}|${hi}`;
}

const TYPE_PAIRING_MATRIX: Record<string, TypePairingScores> = {
  "generator|generator": { emotional_safety: 4, attraction_desire: 2, communication_flow: 3, long_term_stability: 4, growth_potential: 2 },
  "generator|manifesting_generator": { emotional_safety: 3, attraction_desire: 3, communication_flow: 3, long_term_stability: 3, growth_potential: 3 },
  "generator|manifestor": { emotional_safety: 2, attraction_desire: 4, communication_flow: 2, long_term_stability: 2, growth_potential: 3 },
  "generator|projector": { emotional_safety: 3, attraction_desire: 3, communication_flow: 3, long_term_stability: 4, growth_potential: 4 },
  "generator|reflector": { emotional_safety: 3, attraction_desire: 2, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "manifesting_generator|manifesting_generator": { emotional_safety: 3, attraction_desire: 3, communication_flow: 3, long_term_stability: 3, growth_potential: 2 },
  "manifesting_generator|manifestor": { emotional_safety: 2, attraction_desire: 4, communication_flow: 2, long_term_stability: 2, growth_potential: 3 },
  "manifesting_generator|projector": { emotional_safety: 2, attraction_desire: 3, communication_flow: 3, long_term_stability: 3, growth_potential: 4 },
  "manifesting_generator|reflector": { emotional_safety: 3, attraction_desire: 2, communication_flow: 2, long_term_stability: 3, growth_potential: 3 },
  "manifestor|manifestor": { emotional_safety: 1, attraction_desire: 4, communication_flow: 2, long_term_stability: 2, growth_potential: 2 },
  "manifestor|projector": { emotional_safety: 2, attraction_desire: 3, communication_flow: 2, long_term_stability: 2, growth_potential: 3 },
  "manifestor|reflector": { emotional_safety: 2, attraction_desire: 2, communication_flow: 2, long_term_stability: 2, growth_potential: 3 },
  "projector|projector": { emotional_safety: 4, attraction_desire: 2, communication_flow: 4, long_term_stability: 3, growth_potential: 3 },
  "projector|reflector": { emotional_safety: 3, attraction_desire: 2, communication_flow: 3, long_term_stability: 3, growth_potential: 4 },
  "reflector|reflector": { emotional_safety: 3, attraction_desire: 1, communication_flow: 3, long_term_stability: 2, growth_potential: 3 },
};

function scoreTypePairing(a: HumanDesignProfile, b: HumanDesignProfile): {
  scores: TypePairingScores;
  factors: FactorItem<HumanDesignFactorType>[];
  flags: SafetyFlag<HumanDesignFlagCode>[];
} {
  const key = getTypePairingKey(a.type, b.type);
  const scores = TYPE_PAIRING_MATRIX[key] ?? {
    emotional_safety: 2, attraction_desire: 2,
    communication_flow: 2, long_term_stability: 2, growth_potential: 2,
  };

  const factors: FactorItem<HumanDesignFactorType>[] = [{
    type: "type_pairing",
    label: `${TYPE_LABELS[a.type]} × ${TYPE_LABELS[b.type]}`,
    impact: (scores.emotional_safety + scores.attraction_desire + scores.communication_flow + scores.long_term_stability + scores.growth_potential) / 5,
    category: "emotional_safety",
    details: { typeA: a.type, typeB: b.type },
  }];

  const flags: SafetyFlag<HumanDesignFlagCode>[] = [];

  if ((a.type === "generator" || a.type === "manifesting_generator") && b.type === "manifestor") {
    flags.push({
      code: "GENERATOR_INITIATING_BURNOUT_RISK",
      severity: "info",
      message: `${TYPE_LABELS[a.type]} may feel pressured to initiate rather than respond when paired with a Manifestor. Honoring natural rhythms prevents burnout.`,
    });
  }
  if (b.type === "generator" && a.type === "manifestor") {
    flags.push({
      code: "MANIFESTOR_CONSTRAINED_RISK",
      severity: "info",
      message: "Manifestor may feel constrained by Generator's need for response-based pacing. Both need space to operate in their natural rhythm.",
    });
  }

  return { scores, factors, flags };
}

function scoreStrategy(a: HumanDesignProfile, b: HumanDesignProfile): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<HumanDesignFactorType>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<HumanDesignFactorType>[] = [];

  const bothRespond = (a.strategy === "wait_to_respond" || a.strategy === "wait_to_respond_then_inform") &&
                      (b.strategy === "wait_to_respond" || b.strategy === "wait_to_respond_then_inform");

  if (bothRespond) {
    modifiers.emotional_safety += 0.4;
    modifiers.long_term_stability += 0.3;
    modifiers.attraction_desire -= 0.2;
    factors.push({
      type: "strategy",
      label: "Both wait to respond: comfortable pacing with low pressure",
      impact: 0.4,
      category: "emotional_safety",
    });
  }

  if (a.strategy === "inform_before_acting" && b.strategy !== "inform_before_acting") {
    modifiers.communication_flow -= 0.2;
    factors.push({
      type: "strategy",
      label: "Manifestor's informing strategy requires partner's patience with autonomous action",
      impact: -0.2,
      category: "communication_flow",
    });
  }

  if (a.strategy === "wait_for_recognition_and_invitation" || b.strategy === "wait_for_recognition_and_invitation") {
    const projectorSide = a.strategy === "wait_for_recognition_and_invitation" ? "A" : "B";
    modifiers.communication_flow += 0.2;
    modifiers.emotional_safety += 0.2;
    factors.push({
      type: "strategy",
      label: `Projector (User ${projectorSide}) thrives when recognized and invited. This creates depth when honored.`,
      impact: 0.2,
      category: "emotional_safety",
    });
  }

  if (a.strategy === "wait_a_lunar_cycle" || b.strategy === "wait_a_lunar_cycle") {
    modifiers.long_term_stability -= 0.2;
    modifiers.growth_potential += 0.3;
    factors.push({
      type: "strategy",
      label: "Reflector's lunar timing adds depth but requires patience from partner",
      impact: 0.3,
      category: "growth_potential",
    });
  }

  return { modifiers, factors };
}

function scoreAuthority(a: HumanDesignProfile, b: HumanDesignProfile): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<HumanDesignFactorType>[];
  flags: SafetyFlag<HumanDesignFlagCode>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<HumanDesignFactorType>[] = [];
  const flags: SafetyFlag<HumanDesignFlagCode>[] = [];

  if (a.authority === b.authority) {
    modifiers.emotional_safety += 0.3;
    modifiers.long_term_stability += 0.2;
    factors.push({
      type: "authority",
      label: `Shared ${a.authority} authority: natural understanding of decision-making timing`,
      impact: 0.3,
      category: "emotional_safety",
    });
  }

  const bothEmotional = a.authority === "emotional" && b.authority === "emotional";
  const oneEmotional = a.authority === "emotional" || b.authority === "emotional";

  if (bothEmotional) {
    modifiers.emotional_safety += 0.2;
    modifiers.long_term_stability += 0.2;
    modifiers.attraction_desire -= 0.1;
    factors.push({
      type: "authority",
      label: "Both have emotional authority: deep understanding of emotional waves but patience required",
      impact: 0.2,
      category: "emotional_safety",
    });
  } else if (oneEmotional) {
    const sacralPartner = a.authority === "sacral" || b.authority === "sacral";
    if (sacralPartner) {
      modifiers.communication_flow -= 0.2;
      factors.push({
        type: "authority",
        label: "Emotional/Sacral timing mismatch: one needs time, the other responds immediately",
        impact: -0.2,
        category: "communication_flow",
      });
      flags.push({
        code: "EMOTIONAL_AUTHORITY_RUSH_RISK",
        severity: "caution",
        message: "Emotional authority needs time for clarity while sacral authority wants immediate response. Rushing decisions can erode trust.",
      });
    }
  }

  if (a.authority === "splenic" || b.authority === "splenic") {
    modifiers.emotional_safety += 0.1;
    factors.push({
      type: "authority",
      label: "Splenic intuition brings quiet awareness and in-the-moment trust",
      impact: 0.1,
      category: "emotional_safety",
    });
  }

  return { modifiers, factors, flags };
}

const RELATIONSHIP_CENTERS: HumanDesignCenter[] = [
  "emotional_solar_plexus", "sacral", "ego_heart", "g_identity", "throat",
];

function scoreCenters(a: HumanDesignProfile, b: HumanDesignProfile): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<HumanDesignFactorType>[];
  flags: SafetyFlag<HumanDesignFlagCode>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<HumanDesignFactorType>[] = [];
  const flags: SafetyFlag<HumanDesignFlagCode>[] = [];

  if (!a.centers || !b.centers) return { modifiers, factors, flags };

  for (const center of RELATIONSHIP_CENTERS) {
    const defA = a.centers[center]?.defined ?? false;
    const defB = b.centers[center]?.defined ?? false;

    if (center === "emotional_solar_plexus") {
      if (defA && defB) {
        modifiers.emotional_safety += 0.2;
        modifiers.long_term_stability += 0.1;
        factors.push({
          type: "centers",
          label: "Both have defined Emotional Centers: mutual emotional waves need respect and space",
          impact: 0.2,
          category: "emotional_safety",
        });
      } else if (defA !== defB) {
        modifiers.emotional_safety -= 0.1;
        modifiers.attraction_desire += 0.2;
        factors.push({
          type: "centers",
          label: "Defined/Undefined Emotional Center: one feels deeply, the other amplifies. Requires gentleness.",
          impact: -0.1,
          category: "emotional_safety",
        });
      }
    }

    if (center === "sacral") {
      if (defA && defB) {
        modifiers.long_term_stability += 0.3;
        modifiers.attraction_desire += 0.2;
        factors.push({
          type: "centers",
          label: "Both have defined Sacral: shared life-force energy sustains the relationship",
          impact: 0.3,
          category: "long_term_stability",
        });
      } else if (defA !== defB) {
        modifiers.attraction_desire += 0.3;
        modifiers.long_term_stability -= 0.1;
        factors.push({
          type: "centers",
          label: "Sacral energy flows from defined to undefined: energizing but requires pacing awareness",
          impact: 0.3,
          category: "attraction_desire",
        });
      }
    }

    if (center === "g_identity") {
      if (defA && defB) {
        modifiers.long_term_stability += 0.2;
        factors.push({
          type: "centers",
          label: "Both have defined G Center: strong sense of shared direction and purpose",
          impact: 0.2,
          category: "long_term_stability",
        });
      } else if (defA !== defB) {
        modifiers.growth_potential += 0.2;
        factors.push({
          type: "centers",
          label: "Defined/Undefined G Center: one provides direction, the other explores identity through the relationship",
          impact: 0.2,
          category: "growth_potential",
        });
      }
    }

    if (center === "throat") {
      if (defA && defB) {
        modifiers.communication_flow += 0.3;
        factors.push({
          type: "centers",
          label: "Both have defined Throat Centers: strong mutual expression capacity",
          impact: 0.3,
          category: "communication_flow",
        });
      } else if (defA !== defB) {
        modifiers.communication_flow += 0.1;
        modifiers.growth_potential += 0.1;
        factors.push({
          type: "centers",
          label: "Throat Center dynamic: one leads expression, the other learns to voice through the connection",
          impact: 0.1,
          category: "communication_flow",
        });
      }
    }

    if (center === "ego_heart") {
      if (defA && defB) {
        modifiers.attraction_desire += 0.2;
        modifiers.long_term_stability += 0.1;
        factors.push({
          type: "centers",
          label: "Both have defined Ego/Heart: strong willpower and shared drive",
          impact: 0.2,
          category: "attraction_desire",
        });
      }
    }
  }

  const allCenters: HumanDesignCenter[] = [
    "head", "ajna", "throat", "g_identity", "ego_heart",
    "emotional_solar_plexus", "sacral", "spleen", "root",
  ];
  let definedCountA = 0, definedCountB = 0;
  for (const c of allCenters) {
    if (a.centers[c]?.defined) definedCountA++;
    if (b.centers[c]?.defined) definedCountB++;
  }

  const definitionGap = Math.abs(definedCountA - definedCountB);
  if (definitionGap >= 4) {
    modifiers.emotional_safety -= 0.2;
    modifiers.growth_potential += 0.2;
    factors.push({
      type: "centers",
      label: `Significant definition gap (${definedCountA} vs ${definedCountB} defined centers): one partner carries more consistent energy`,
      impact: -0.2,
      category: "emotional_safety",
    });
  }

  return { modifiers, factors, flags };
}

function scoreChannels(a: HumanDesignProfile, b: HumanDesignProfile): {
  modifiers: Record<SubscoreCategory, number>;
  factors: FactorItem<HumanDesignFactorType>[];
  flags: SafetyFlag<HumanDesignFlagCode>[];
} {
  const modifiers: Record<SubscoreCategory, number> = {
    emotional_safety: 0, attraction_desire: 0,
    communication_flow: 0, long_term_stability: 0, growth_potential: 0,
  };
  const factors: FactorItem<HumanDesignFactorType>[] = [];
  const flags: SafetyFlag<HumanDesignFlagCode>[] = [];

  if (!a.channels_gates || !b.channels_gates) return { modifiers, factors, flags };

  const channelsA = new Set(a.channels_gates.channels);
  const channelsB = new Set(b.channels_gates.channels);
  const gatesA = new Set(a.channels_gates.gates);
  const gatesB = new Set(b.channels_gates.gates);

  let sharedChannels = 0;
  Array.from(channelsA).forEach(ch => {
    if (channelsB.has(ch)) sharedChannels++;
  });

  if (sharedChannels > 0) {
    modifiers.emotional_safety += 0.2 * Math.min(sharedChannels, 3);
    modifiers.communication_flow += 0.2 * Math.min(sharedChannels, 3);
    factors.push({
      type: "channel_match",
      label: `${sharedChannels} shared channel(s): natural familiarity and energetic ease`,
      impact: 0.2 * Math.min(sharedChannels, 3),
      category: "emotional_safety",
    });
  }

  let electromagneticCount = 0;
  Array.from(gatesA).forEach(gate => {
    const complement = getComplementGate(gate);
    if (complement !== null && gatesB.has(complement)) {
      electromagneticCount++;
    }
  });

  if (electromagneticCount > 0) {
    modifiers.attraction_desire += 0.3 * Math.min(electromagneticCount, 4);
    factors.push({
      type: "electromagnetic",
      label: `${electromagneticCount} electromagnetic connection(s): powerful magnetic pull`,
      impact: 0.3 * Math.min(electromagneticCount, 4),
      category: "attraction_desire",
    });

    if (electromagneticCount >= 3) {
      modifiers.emotional_safety -= 0.2;
      flags.push({
        code: "INTENSE_ELECTROMAGNETIC_LOW_SAFETY",
        severity: "caution",
        message: "Multiple electromagnetic connections create intense attraction. Grounding practices and emotional check-ins help keep the intensity sustainable.",
      });
    }
  }

  const totalChannels = channelsA.size + channelsB.size;
  const compromiseEstimate = Math.max(0, totalChannels - sharedChannels * 2 - electromagneticCount) * 0.1;
  if (compromiseEstimate > 0.5) {
    modifiers.long_term_stability -= 0.2;
    factors.push({
      type: "compromise",
      label: "Many non-overlapping channels may create friction points requiring awareness",
      impact: -0.2,
      category: "long_term_stability",
    });
    if (compromiseEstimate > 1.0) {
      flags.push({
        code: "EXCESS_COMPROMISE_CHANNELS_RISK",
        severity: "caution",
        message: "Many compromise channels detected. This can lead to energetic friction unless both partners practice patience and clear communication.",
      });
    }
  }

  return { modifiers, factors, flags };
}

function getComplementGate(gate: number): number | null {
  const GATE_PAIRS: Record<number, number> = {
    1: 2, 2: 1, 3: 60, 60: 3, 4: 63, 63: 4, 5: 15, 15: 5,
    6: 59, 59: 6, 7: 31, 31: 7, 8: 1, 9: 52, 52: 9, 10: 34, 34: 10,
    11: 56, 56: 11, 12: 22, 22: 12, 13: 33, 33: 13, 14: 2,
    16: 48, 48: 16, 17: 62, 62: 17, 18: 58, 58: 18, 19: 49, 49: 19,
    20: 57, 57: 20, 21: 45, 45: 21, 23: 43, 43: 23, 24: 61, 61: 24,
    25: 51, 51: 25, 26: 44, 44: 26, 27: 50, 50: 27, 28: 38, 38: 28,
    29: 46, 46: 29, 30: 41, 41: 30, 32: 54, 54: 32, 35: 36, 36: 35,
    37: 40, 40: 37, 39: 55, 55: 39, 42: 53, 53: 42, 47: 64, 64: 47,
  };
  return GATE_PAIRS[gate] ?? null;
}

function computeConfidence(a: HumanDesignProfile, b: HumanDesignProfile): {
  score: number;
  penalties: ConfidencePenalty<HumanDesignPenaltyCode>[];
  inputsUsed: {
    type: boolean; strategy: boolean; authority: boolean;
    centers: boolean; channels_gates: boolean; composite: boolean;
  };
} {
  let score = 100;
  const penalties: ConfidencePenalty<HumanDesignPenaltyCode>[] = [];

  const hasCenters = !!(a.centers && b.centers);
  const hasChannels = !!(a.channels_gates && b.channels_gates);

  if (!hasCenters) {
    penalties.push({ code: "MISSING_CENTERS", points: 25, message: "Center data missing: emotional and energetic interaction scoring limited" });
    score -= 25;
  }
  if (!hasChannels) {
    penalties.push({ code: "MISSING_CHANNELS", points: 20, message: "Channel/gate data missing: electromagnetic and bonding analysis unavailable" });
    score -= 20;
  }

  const inputsUsed = {
    type: true,
    strategy: true,
    authority: true,
    centers: hasCenters,
    channels_gates: hasChannels,
    composite: hasCenters && hasChannels,
  };

  return { score: Math.max(0, score), penalties, inputsUsed };
}

function buildExplainability(
  scores: CompatibilityScores,
  factors: FactorItem<HumanDesignFactorType>[],
  a: HumanDesignProfile,
  b: HumanDesignProfile,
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

  const labelA = TYPE_LABELS[a.type];
  const labelB = TYPE_LABELS[b.type];

  for (const cat of categories) {
    const score = scores[cat];
    if (score >= 65) {
      const topFactor = factors.find(f => f.category === cat && f.impact > 0);
      strengths.push({
        category: cat,
        label: topFactor?.label ?? getDefaultStrengthLabel(cat, labelA, labelB),
        detail: getStrengthDetail(cat, score, labelA, labelB),
      });
    } else if (score < 45) {
      challenges.push({
        category: cat,
        label: getDefaultChallengeLabel(cat, labelA, labelB),
        detail: getChallengeDetail(cat, score, labelA, labelB),
      });
      suggestions.push({
        category: cat,
        prompt: getSuggestionPrompt(cat, a, b),
        why_it_helps: getSuggestionWhy(cat),
      });
    }
  }

  if (strengths.length === 0) {
    const best = categories.reduce((a, b) => scores[a] >= scores[b] ? a : b);
    strengths.push({
      category: best,
      label: getDefaultStrengthLabel(best, labelA, labelB),
      detail: `Your strongest energetic alignment area at ${scores[best]}%.`,
    });
  }
  if (suggestions.length === 0) {
    suggestions.push({
      category: "growth_potential",
      prompt: `Learn each other's Human Design strategy and practice honoring it daily. ${labelA} and ${labelB} thrive when their natural energy flow is respected.`,
      why_it_helps: "Honoring each other's energetic design creates trust and reduces friction naturally.",
    });
  }

  return { strengths, challenges, suggestions };
}

function getDefaultStrengthLabel(cat: SubscoreCategory, a: string, b: string): string {
  const labels: Record<SubscoreCategory, string> = {
    emotional_safety: `${a} and ${b} create a regulated emotional environment`,
    attraction_desire: `Natural energetic chemistry between ${a} and ${b}`,
    communication_flow: `${a} and ${b} naturally sync in expression timing`,
    long_term_stability: `${a} and ${b} sustain energy together long-term`,
    growth_potential: `${a} and ${b} catalyze each other's deconditioning`,
  };
  return labels[cat];
}

function getDefaultChallengeLabel(cat: SubscoreCategory, a: string, b: string): string {
  const labels: Record<SubscoreCategory, string> = {
    emotional_safety: `${a} and ${b} may experience energetic overwhelm together`,
    attraction_desire: `Energetic polarity between ${a} and ${b} may need cultivation`,
    communication_flow: `${a} and ${b} may have different expression timing`,
    long_term_stability: `${a} and ${b} may face energy sustainability challenges`,
    growth_potential: `${a} and ${b} may reinforce conditioning rather than growth`,
  };
  return labels[cat];
}

function getStrengthDetail(cat: SubscoreCategory, score: number, a: string, b: string): string {
  const details: Record<SubscoreCategory, string> = {
    emotional_safety: `${a} and ${b}'s energetic design creates a naturally calming and regulated emotional space (${score}%).`,
    attraction_desire: `${a} and ${b} have magnetic energetic interplay that sustains desire and engagement (${score}%).`,
    communication_flow: `${a} and ${b} naturally sync in their timing and expression patterns (${score}%).`,
    long_term_stability: `${a} and ${b}'s energy types sustain each other, preventing burnout and creating lasting rhythm (${score}%).`,
    growth_potential: `${a} and ${b} support each other's deconditioning journey and authentic expression (${score}%).`,
  };
  return details[cat];
}

function getChallengeDetail(cat: SubscoreCategory, score: number, a: string, b: string): string {
  const details: Record<SubscoreCategory, string> = {
    emotional_safety: `${a} and ${b} may experience energetic pressure or overwhelm together. Conscious pacing and boundaries help (${score}%).`,
    attraction_desire: `Energetic chemistry may need intentional cultivation. Creating space for each other's aura builds attraction (${score}%).`,
    communication_flow: `Expression timing may differ. ${a} and ${b} benefit from learning each other's communication rhythm (${score}%).`,
    long_term_stability: `Sustaining energy long-term requires awareness of each other's rest and activity cycles (${score}%).`,
    growth_potential: `Growth may require intentional disruption of comfortable patterns. Challenge each other gently (${score}%).`,
  };
  return details[cat];
}

function getSuggestionPrompt(cat: SubscoreCategory, a: HumanDesignProfile, b: HumanDesignProfile): string {
  const prompts: Record<SubscoreCategory, string> = {
    emotional_safety: `Practice the 'emotional wave protocol': when one partner is in an emotional wave, the other simply holds space without trying to fix. ${TYPE_LABELS[a.type]} and ${TYPE_LABELS[b.type]} benefit from honoring timing.`,
    attraction_desire: "Create intentional space for aura interaction: quality time without screens where your energies can naturally interplay and magnetize.",
    communication_flow: "Establish a 'strategy check': before important conversations, each person connects to their authority first. This prevents reactive communication.",
    long_term_stability: "Build a weekly energy review: share what energized you and what drained you. This prevents burnout and builds sustainable intimacy.",
    growth_potential: "Monthly deconditioning reflections: share one pattern you've noticed in yourself and one thing your partner helped you see more clearly.",
  };
  return prompts[cat];
}

function getSuggestionWhy(cat: SubscoreCategory): string {
  const whys: Record<SubscoreCategory, string> = {
    emotional_safety: "Emotional safety in Human Design comes from respecting each person's timing and energy flow, not from emotional fusion.",
    attraction_desire: "Aura-level attraction is sustained through presence and space, not force or pursuit.",
    communication_flow: "Authority-aligned communication reduces reactivity and creates trust in the conversational flow.",
    long_term_stability: "Sustainability comes from awareness of energy patterns, preventing the slow burnout that erodes relationships.",
    growth_potential: "Human Design growth happens through deconditioning, seeing where you've been living someone else's design.",
  };
  return whys[cat];
}

export function computeHumanDesignCompatibility(
  userAId: string,
  userBId: string,
  profileA: HumanDesignProfile,
  profileB: HumanDesignProfile,
): HumanDesignEngineOutput {
  const startTime = Date.now();

  const typePairing = scoreTypePairing(profileA, profileB);
  const strategyResult = scoreStrategy(profileA, profileB);
  const authorityResult = scoreAuthority(profileA, profileB);
  const centersResult = scoreCenters(profileA, profileB);
  const channelsResult = scoreChannels(profileA, profileB);

  const rawScores: Record<SubscoreCategory, number> = { ...typePairing.scores };

  for (const mods of [strategyResult.modifiers, authorityResult.modifiers, centersResult.modifiers, channelsResult.modifiers]) {
    for (const cat of Object.keys(rawScores) as SubscoreCategory[]) {
      rawScores[cat] += mods[cat];
    }
  }

  const normalizedScores = {
    emotional_safety: normalizeScore(rawScores.emotional_safety, 0.9, 2),
    attraction_desire: normalizeScore(rawScores.attraction_desire, 0.9, 2),
    communication_flow: normalizeScore(rawScores.communication_flow, 0.9, 2),
    long_term_stability: normalizeScore(rawScores.long_term_stability, 0.9, 2),
    growth_potential: normalizeScore(rawScores.growth_potential, 0.9, 2),
  };

  const overall = Math.round(
    normalizedScores.emotional_safety * 0.30 +
    normalizedScores.attraction_desire * 0.20 +
    normalizedScores.communication_flow * 0.15 +
    normalizedScores.long_term_stability * 0.25 +
    normalizedScores.growth_potential * 0.10
  );

  const scores: CompatibilityScores = { overall, ...normalizedScores };

  const allFactors: FactorItem<HumanDesignFactorType>[] = [
    ...typePairing.factors,
    ...strategyResult.factors,
    ...authorityResult.factors,
    ...centersResult.factors,
    ...channelsResult.factors,
  ];
  const allFlags: SafetyFlag<HumanDesignFlagCode>[] = [
    ...typePairing.flags,
    ...authorityResult.flags,
    ...centersResult.flags,
    ...channelsResult.flags,
  ];

  const confidenceResult = computeConfidence(profileA, profileB);
  if (confidenceResult.score < 40) {
    allFlags.push({
      code: "LOW_CONFIDENCE_INPUTS",
      severity: "caution",
      message: "Human Design data is incomplete. Results should be interpreted as directional guidance.",
    });
  }

  const { strengths, challenges, suggestions } = buildExplainability(scores, allFactors, profileA, profileB);

  const sortedFactors = [...allFactors]
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
    .slice(0, 20);

  const runtimeMs = Date.now() - startTime;

  return {
    schema_version: "1.0.0",
    engine: { branch: "human_design", version: "1.0.0" },
    pair: { user_a_id: userAId, user_b_id: userBId },
    inputs: { user_a: profileA, user_b: profileB },
    scores,
    confidence: {
      score: confidenceResult.score,
      level: determineConfidenceLevel(confidenceResult.score),
      penalties: confidenceResult.penalties,
      inputs: confidenceResult.inputsUsed,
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
      inputs_used: confidenceResult.inputsUsed,
    },
  };
}

import type {
  TropicalEngineOutput,
  TropicalChartProfile,
  TropicalConfidenceInputs,
  EnneagramEngineOutput,
  EnneagramProfile,
  HumanDesignEngineOutput,
  HumanDesignProfile,
  SynthesizedOutput,
  CompatibilityScores,
  ExplainItem,
  SuggestionItem,
  FactorItem,
  SafetyFlag,
  BranchWeight,
  EngineBranch,
  SubscoreCategory,
} from "@shared/compatibilityTypes";
import {
  DEFAULT_ENGINE_WEIGHTS,
  determineConfidenceLevel,
} from "@shared/compatibilityTypes";
import { computeTropicalCompatibility } from "./tropicalEngine";
import { computeEnneagramCompatibility } from "./enneagramEngine";
import { computeHumanDesignCompatibility } from "./humanDesignEngine";

export interface SynthesizerInputs {
  userAId: string;
  userBId: string;
  tropical?: {
    profileA: TropicalChartProfile;
    profileB: TropicalChartProfile;
    confidenceA?: TropicalConfidenceInputs;
    confidenceB?: TropicalConfidenceInputs;
  };
  enneagram?: {
    profileA: EnneagramProfile;
    profileB: EnneagramProfile;
  };
  humanDesign?: {
    profileA: HumanDesignProfile;
    profileB: HumanDesignProfile;
  };
  weightOverrides?: Partial<Record<EngineBranch, number>>;
}

export function synthesizeCompatibility(inputs: SynthesizerInputs): SynthesizedOutput {
  const startTime = Date.now();

  let tropicalResult: TropicalEngineOutput | undefined;
  let enneagramResult: EnneagramEngineOutput | undefined;
  let humanDesignResult: HumanDesignEngineOutput | undefined;

  if (inputs.tropical) {
    const confA = inputs.tropical.confidenceA ?? { time_known: false, place_precision: "medium" as const, moon_certainty: "certain" as const };
    const confB = inputs.tropical.confidenceB ?? { time_known: false, place_precision: "medium" as const, moon_certainty: "certain" as const };
    const precisionOrder = { low: 0, medium: 1, high: 2 } as const;
    const moonOrder = { uncertain: 0, estimated: 1, certain: 2 } as const;
    const mergedConfidence: TropicalConfidenceInputs = {
      time_known: confA.time_known && confB.time_known,
      place_precision: precisionOrder[confA.place_precision] <= precisionOrder[confB.place_precision]
        ? confA.place_precision : confB.place_precision,
      moon_certainty: moonOrder[confA.moon_certainty] <= moonOrder[confB.moon_certainty]
        ? confA.moon_certainty : confB.moon_certainty,
    };
    tropicalResult = computeTropicalCompatibility(
      inputs.userAId, inputs.userBId,
      inputs.tropical.profileA, inputs.tropical.profileB,
      mergedConfidence,
    );
  }

  if (inputs.enneagram) {
    enneagramResult = computeEnneagramCompatibility(
      inputs.userAId, inputs.userBId,
      inputs.enneagram.profileA, inputs.enneagram.profileB,
    );
  }

  if (inputs.humanDesign) {
    humanDesignResult = computeHumanDesignCompatibility(
      inputs.userAId, inputs.userBId,
      inputs.humanDesign.profileA, inputs.humanDesign.profileB,
    );
  }

  const enginesAvailable: EngineBranch[] = [];
  const enginesMissing: EngineBranch[] = [];
  const allBranches: EngineBranch[] = ["tropical", "enneagram", "human_design"];

  if (tropicalResult) enginesAvailable.push("tropical");
  else enginesMissing.push("tropical");
  if (enneagramResult) enginesAvailable.push("enneagram");
  else enginesMissing.push("enneagram");
  if (humanDesignResult) enginesAvailable.push("human_design");
  else enginesMissing.push("human_design");

  const baseWeights = { ...DEFAULT_ENGINE_WEIGHTS, ...inputs.weightOverrides };
  const weights = normalizeWeights(baseWeights, enginesAvailable);

  const blendedScores = blendSubscores(
    tropicalResult, enneagramResult, humanDesignResult, weights,
  );

  const overall = Math.round(
    blendedScores.emotional_safety * 0.25 +
    blendedScores.attraction_desire * 0.20 +
    blendedScores.communication_flow * 0.20 +
    blendedScores.long_term_stability * 0.20 +
    blendedScores.growth_potential * 0.15
  );

  const scores: CompatibilityScores = { overall, ...blendedScores };

  const confidenceScore = computeSynthesizedConfidence(
    tropicalResult, enneagramResult, humanDesignResult, weights,
  );

  const mergedFlags = mergeFlags(tropicalResult, enneagramResult, humanDesignResult);
  const mergedExplainability = mergeExplainability(
    tropicalResult, enneagramResult, humanDesignResult, weights,
  );

  const branchWeights: BranchWeight[] = enginesAvailable.map(branch => ({
    branch,
    version: "1.0.0",
    weight: weights[branch] ?? 0,
  }));

  const runtimeMs = Date.now() - startTime;

  return {
    schema_version: "1.0.0",
    pair: { user_a_id: inputs.userAId, user_b_id: inputs.userBId },
    scores,
    confidence: {
      score: confidenceScore,
      level: determineConfidenceLevel(confidenceScore),
      engines_available: enginesAvailable,
      engines_missing: enginesMissing,
    },
    explainability: mergedExplainability,
    flags: mergedFlags,
    engine_results: {
      tropical: tropicalResult,
      enneagram: enneagramResult,
      human_design: humanDesignResult,
    },
    weights: branchWeights,
    metadata: {
      generated_at: new Date().toISOString(),
      runtime_ms: runtimeMs,
      inputs_used: {
        tropical: !!tropicalResult,
        enneagram: !!enneagramResult,
        human_design: !!humanDesignResult,
      },
      branch_stack: branchWeights,
    },
  };
}

function normalizeWeights(
  baseWeights: Record<EngineBranch, number>,
  available: EngineBranch[],
): Record<EngineBranch, number> {
  const totalAvailable = available.reduce((sum, b) => sum + (baseWeights[b] ?? 0), 0);
  if (totalAvailable === 0) {
    const even = 1 / Math.max(available.length, 1);
    return { tropical: even, enneagram: even, human_design: even };
  }

  const normalized: Record<EngineBranch, number> = {
    tropical: 0, enneagram: 0, human_design: 0,
  };
  for (const branch of available) {
    normalized[branch] = (baseWeights[branch] ?? 0) / totalAvailable;
  }
  return normalized;
}

function blendSubscores(
  tropical: TropicalEngineOutput | undefined,
  enneagram: EnneagramEngineOutput | undefined,
  humanDesign: HumanDesignEngineOutput | undefined,
  weights: Record<EngineBranch, number>,
): Omit<CompatibilityScores, "overall"> {
  const categories: SubscoreCategory[] = [
    "emotional_safety", "attraction_desire", "communication_flow",
    "long_term_stability", "growth_potential",
  ];

  const result: Record<string, number> = {};

  for (const cat of categories) {
    let weightedSum = 0;
    let totalWeight = 0;

    if (tropical && weights.tropical > 0) {
      weightedSum += tropical.scores[cat] * weights.tropical;
      totalWeight += weights.tropical;
    }
    if (enneagram && weights.enneagram > 0) {
      weightedSum += enneagram.scores[cat] * weights.enneagram;
      totalWeight += weights.enneagram;
    }
    if (humanDesign && weights.human_design > 0) {
      weightedSum += humanDesign.scores[cat] * weights.human_design;
      totalWeight += weights.human_design;
    }

    result[cat] = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 50;
  }

  return result as Omit<CompatibilityScores, "overall">;
}

function computeSynthesizedConfidence(
  tropical: TropicalEngineOutput | undefined,
  enneagram: EnneagramEngineOutput | undefined,
  humanDesign: HumanDesignEngineOutput | undefined,
  weights: Record<EngineBranch, number>,
): number {
  let weightedSum = 0;
  let totalWeight = 0;

  if (tropical && weights.tropical > 0) {
    weightedSum += tropical.confidence.score * weights.tropical;
    totalWeight += weights.tropical;
  }
  if (enneagram && weights.enneagram > 0) {
    weightedSum += enneagram.confidence.score * weights.enneagram;
    totalWeight += weights.enneagram;
  }
  if (humanDesign && weights.human_design > 0) {
    weightedSum += humanDesign.confidence.score * weights.human_design;
    totalWeight += weights.human_design;
  }

  let base = totalWeight > 0 ? weightedSum / totalWeight : 0;

  const enginesAvailable = [tropical, enneagram, humanDesign].filter(Boolean).length;
  if (enginesAvailable === 1) base *= 0.7;
  else if (enginesAvailable === 2) base *= 0.85;

  return Math.round(Math.max(0, Math.min(100, base)));
}

function mergeFlags(
  tropical: TropicalEngineOutput | undefined,
  enneagram: EnneagramEngineOutput | undefined,
  humanDesign: HumanDesignEngineOutput | undefined,
): SafetyFlag[] {
  const flags: SafetyFlag[] = [];
  const seenCodes = new Set<string>();

  const addFlags = (engineFlags: SafetyFlag[]) => {
    for (const flag of engineFlags) {
      if (!seenCodes.has(flag.code)) {
        seenCodes.add(flag.code);
        flags.push(flag);
      }
    }
  };

  if (tropical) addFlags(tropical.flags);
  if (enneagram) addFlags(enneagram.flags);
  if (humanDesign) addFlags(humanDesign.flags);

  return flags.slice(0, 10);
}

function mergeExplainability(
  tropical: TropicalEngineOutput | undefined,
  enneagram: EnneagramEngineOutput | undefined,
  humanDesign: HumanDesignEngineOutput | undefined,
  weights: Record<EngineBranch, number>,
) {
  const strengths: ExplainItem[] = [];
  const challenges: ExplainItem[] = [];
  const suggestions: SuggestionItem[] = [];
  const topFactors: FactorItem[] = [];

  const engines: Array<{ result: any; weight: number }> = [];
  if (tropical) engines.push({ result: tropical, weight: weights.tropical });
  if (enneagram) engines.push({ result: enneagram, weight: weights.enneagram });
  if (humanDesign) engines.push({ result: humanDesign, weight: weights.human_design });

  engines.sort((a, b) => b.weight - a.weight);

  const seenCategories = new Set<string>();
  for (const { result } of engines) {
    for (const s of result.explainability.strengths) {
      if (!seenCategories.has(`s-${s.category}`) && strengths.length < 5) {
        seenCategories.add(`s-${s.category}`);
        strengths.push(s);
      }
    }
  }

  seenCategories.clear();
  for (const { result } of engines) {
    for (const c of result.explainability.challenges) {
      if (!seenCategories.has(`c-${c.category}`) && challenges.length < 5) {
        seenCategories.add(`c-${c.category}`);
        challenges.push(c);
      }
    }
  }

  seenCategories.clear();
  for (const { result } of engines) {
    for (const s of result.explainability.suggestions) {
      if (!seenCategories.has(`sg-${s.category}`) && suggestions.length < 5) {
        seenCategories.add(`sg-${s.category}`);
        suggestions.push(s);
      }
    }
  }

  const allFactors: Array<FactorItem & { engineWeight: number }> = [];
  for (const { result, weight } of engines) {
    for (const f of result.explainability.top_factors) {
      allFactors.push({ ...f, engineWeight: weight });
    }
  }
  allFactors.sort((a, b) => Math.abs(b.impact * b.engineWeight) - Math.abs(a.impact * a.engineWeight));
  topFactors.push(...allFactors.slice(0, 20).map(({ engineWeight, ...f }) => f));

  return { strengths, challenges, suggestions, top_factors: topFactors };
}

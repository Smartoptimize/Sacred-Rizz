export type SubscoreCategory =
  | "emotional_safety"
  | "attraction_desire"
  | "communication_flow"
  | "long_term_stability"
  | "growth_potential";

export type ConfidenceLevel = "low" | "medium" | "high";
export type FlagSeverity = "info" | "caution";
export type EngineBranch = "tropical" | "enneagram" | "human_design";

export interface CompatibilityScores {
  overall: number;
  emotional_safety: number;
  attraction_desire: number;
  communication_flow: number;
  long_term_stability: number;
  growth_potential: number;
}

export interface ExplainItem {
  category: SubscoreCategory;
  label: string;
  detail: string;
}

export interface SuggestionItem {
  category: SubscoreCategory;
  prompt: string;
  why_it_helps: string;
}

export interface FactorItem<T extends string = string> {
  type: T;
  label: string;
  impact: number;
  category: SubscoreCategory;
  details?: Record<string, unknown>;
}

export interface Explainability<T extends string = string> {
  strengths: ExplainItem[];
  challenges: ExplainItem[];
  suggestions: SuggestionItem[];
  top_factors: FactorItem<T>[];
}

export interface ConfidencePenalty<C extends string = string> {
  code: C;
  points: number;
  message: string;
}

export interface BranchWeight {
  branch: EngineBranch;
  version: string;
  weight: number;
}

export interface SafetyFlag<C extends string = string> {
  code: C;
  severity: FlagSeverity;
  message: string;
}

export interface BaseConfidence<P extends string = string> {
  score: number;
  level: ConfidenceLevel;
  penalties: ConfidencePenalty<P>[];
}

export interface BaseEngineMetadata<I = Record<string, boolean>> {
  generated_at: string;
  runtime_ms: number;
  inputs_used: I;
  branch_stack?: BranchWeight[];
}

export type TropicalPlacePrecision = "high" | "medium" | "low";
export type TropicalMoonCertainty = "certain" | "uncertain";

export type TropicalPenaltyCode =
  | "TIME_UNKNOWN"
  | "TIME_ESTIMATED"
  | "PLACE_APPROXIMATE"
  | "MOON_UNCERTAIN";

export type TropicalFlagCode =
  | "VENUS_MARS_VOLATILE"
  | "MOON_SQUARE_MOON"
  | "SUN_OPPOSITION_SUN"
  | "SATURN_HEAVY"
  | "EXTREME_POLARITY_GAP"
  | "LOW_CONFIDENCE_INPUTS";

export type TropicalFactorType =
  | "sun_moon"
  | "venus_mars"
  | "mercury_aspect"
  | "moon_moon"
  | "house_overlay"
  | "element_balance"
  | "modality_balance"
  | "polarity"
  | "saturn_aspect"
  | "outer_planet";

export interface TropicalInputsUsed {
  time_known: boolean;
  place_precision: boolean;
  moon_calculated: boolean;
  houses_calculated: boolean;
  aspects_calculated: boolean;
}

export interface TropicalChartProfile {
  sun_sign: string;
  moon_sign: string | null;
  rising_sign: string | null;
  venus_sign: string;
  mars_sign: string;
  mercury_sign: string;
  jupiter_sign: string;
  saturn_sign: string;
  dominant_element: string | null;
  dominant_modality: string | null;
  houses?: Record<number, string>;
  aspects?: TropicalAspect[];
}

export interface TropicalAspect {
  planet_a: string;
  planet_b: string;
  aspect_type: "conjunction" | "opposition" | "trine" | "square" | "sextile";
  orb: number;
  strength: number;
}

export interface TropicalConfidenceInputs {
  time_known: boolean;
  place_precision: TropicalPlacePrecision;
  moon_certainty: TropicalMoonCertainty;
}

export interface TropicalConfidence extends BaseConfidence<TropicalPenaltyCode> {
  inputs: TropicalConfidenceInputs;
}

export interface TropicalEngineOutput {
  schema_version: "1.0.0";
  engine: { branch: "tropical"; version: string };
  pair: { user_a_id: string; user_b_id: string };
  inputs: { user_a: TropicalChartProfile; user_b: TropicalChartProfile };
  scores: CompatibilityScores;
  confidence: TropicalConfidence;
  explainability: Explainability<TropicalFactorType>;
  flags: SafetyFlag<TropicalFlagCode>[];
  metadata: BaseEngineMetadata<TropicalInputsUsed>;
}

export type EnneagramTypingMethod =
  | "self_report"
  | "assessment"
  | "coach_verified"
  | "unknown";

export type EnneagramPenaltyCode =
  | "TYPE_UNKNOWN_A"
  | "TYPE_UNKNOWN_B"
  | "LOW_CERTAINTY"
  | "MISSING_WING"
  | "MISSING_INSTINCTS";

export type EnneagramFlagCode =
  | "PURSUER_WITHDRAWER_RISK"
  | "CONFLICT_ESCALATION_RISK"
  | "SHAME_SPIRAL_RISK"
  | "CONTROL_REACTIVITY_RISK"
  | "LOW_CONFIDENCE_INPUTS";

export type EnneagramFactorType =
  | "core_pairing"
  | "wing_interaction"
  | "instinct_stack"
  | "growth_line"
  | "stress_line"
  | "health_level"
  | "center_balance";

export type InstinctVariant = "sp" | "sx" | "so";

export type EnneagramWing =
  | "1w9" | "1w2" | "2w1" | "2w3" | "3w2" | "3w4"
  | "4w3" | "4w5" | "5w4" | "5w6" | "6w5" | "6w7"
  | "7w6" | "7w8" | "8w7" | "8w9" | "9w8" | "9w1";

export interface EnneagramProfile {
  core_type: number;
  wing: EnneagramWing | null;
  instinct_stack: [InstinctVariant, InstinctVariant, InstinctVariant] | null;
  average_health_level: number | null;
  typing_method: EnneagramTypingMethod;
  certainty: number;
}

export interface EnneagramInputsUsed {
  core_type: boolean;
  wing: boolean;
  instincts: boolean;
  levels: boolean;
}

export interface EnneagramConfidence extends BaseConfidence<EnneagramPenaltyCode> {
  inputs: {
    typing_method: EnneagramTypingMethod;
    certainty_a: number;
    certainty_b: number;
  };
}

export interface EnneagramEngineOutput {
  schema_version: "1.0.0";
  engine: { branch: "enneagram"; version: string };
  pair: { user_a_id: string; user_b_id: string };
  inputs: { user_a: EnneagramProfile; user_b: EnneagramProfile };
  scores: CompatibilityScores;
  confidence: EnneagramConfidence;
  explainability: Explainability<EnneagramFactorType>;
  flags: SafetyFlag<EnneagramFlagCode>[];
  metadata: BaseEngineMetadata<EnneagramInputsUsed>;
}

export type HumanDesignType =
  | "generator"
  | "manifesting_generator"
  | "manifestor"
  | "projector"
  | "reflector";

export type HumanDesignStrategy =
  | "wait_to_respond"
  | "wait_to_respond_then_inform"
  | "inform_before_acting"
  | "wait_for_recognition_and_invitation"
  | "wait_a_lunar_cycle";

export type HumanDesignAuthority =
  | "emotional"
  | "sacral"
  | "splenic"
  | "ego"
  | "self_projected"
  | "mental"
  | "lunar";

export type HumanDesignCenter =
  | "head"
  | "ajna"
  | "throat"
  | "g_identity"
  | "ego_heart"
  | "emotional_solar_plexus"
  | "sacral"
  | "spleen"
  | "root";

export type HumanDesignPenaltyCode =
  | "MISSING_CENTERS"
  | "MISSING_CHANNELS"
  | "TYPE_UNVERIFIED"
  | "LOW_CONFIDENCE_INPUTS";

export type HumanDesignFlagCode =
  | "PROJECTOR_NOT_RECOGNIZED_RISK"
  | "EMOTIONAL_AUTHORITY_RUSH_RISK"
  | "GENERATOR_INITIATING_BURNOUT_RISK"
  | "MANIFESTOR_CONSTRAINED_RISK"
  | "EXCESS_COMPROMISE_CHANNELS_RISK"
  | "INTENSE_ELECTROMAGNETIC_LOW_SAFETY"
  | "LOW_CONFIDENCE_INPUTS";

export type HumanDesignFactorType =
  | "type_pairing"
  | "strategy"
  | "authority"
  | "centers"
  | "channel_match"
  | "electromagnetic"
  | "dominance"
  | "compromise"
  | "definition"
  | "profile";

export interface HumanDesignCenterState {
  defined: boolean;
}

export interface HumanDesignProfile {
  type: HumanDesignType;
  strategy: HumanDesignStrategy;
  authority: HumanDesignAuthority;
  centers: Record<HumanDesignCenter, HumanDesignCenterState>;
  channels_gates?: {
    channels: number[];
    gates: number[];
  };
  profile?: string;
  definition?: string;
}

export interface HumanDesignInputsUsed {
  type: boolean;
  strategy: boolean;
  authority: boolean;
  centers: boolean;
  channels_gates: boolean;
  composite: boolean;
}

export interface HumanDesignConfidence extends BaseConfidence<HumanDesignPenaltyCode> {
  inputs: {
    type: boolean;
    strategy: boolean;
    authority: boolean;
    centers: boolean;
    channels_gates: boolean;
    composite: boolean;
  };
}

export interface HumanDesignEngineOutput {
  schema_version: "1.0.0";
  engine: { branch: "human_design"; version: string };
  pair: { user_a_id: string; user_b_id: string };
  inputs: { user_a: HumanDesignProfile; user_b: HumanDesignProfile };
  scores: CompatibilityScores;
  confidence: HumanDesignConfidence;
  explainability: Explainability<HumanDesignFactorType>;
  flags: SafetyFlag<HumanDesignFlagCode>[];
  metadata: BaseEngineMetadata<HumanDesignInputsUsed>;
}

export type AnyEngineOutput = TropicalEngineOutput | EnneagramEngineOutput | HumanDesignEngineOutput;

export interface SynthesizedOutput {
  schema_version: "1.0.0";
  pair: { user_a_id: string; user_b_id: string };
  scores: CompatibilityScores;
  confidence: {
    score: number;
    level: ConfidenceLevel;
    engines_available: EngineBranch[];
    engines_missing: EngineBranch[];
  };
  explainability: Explainability;
  flags: SafetyFlag[];
  engine_results: {
    tropical?: TropicalEngineOutput;
    enneagram?: EnneagramEngineOutput;
    human_design?: HumanDesignEngineOutput;
  };
  weights: BranchWeight[];
  metadata: BaseEngineMetadata<Record<string, boolean>>;
}

export const DEFAULT_ENGINE_WEIGHTS: Record<EngineBranch, number> = {
  tropical: 0.45,
  enneagram: 0.30,
  human_design: 0.25,
};

export const SUBSCORE_CATEGORIES: SubscoreCategory[] = [
  "emotional_safety",
  "attraction_desire",
  "communication_flow",
  "long_term_stability",
  "growth_potential",
];

export const SUBSCORE_LABELS: Record<SubscoreCategory, string> = {
  emotional_safety: "Emotional Safety",
  attraction_desire: "Attraction & Desire",
  communication_flow: "Communication Flow",
  long_term_stability: "Long-Term Stability",
  growth_potential: "Growth Potential",
};

export function normalizeScore(raw: number, k = 0.9, m = 0): number {
  const normalized = 100 / (1 + Math.exp(-k * (raw - m)));
  return Math.round(Math.max(0, Math.min(100, normalized)));
}

export function computeOverall(scores: Omit<CompatibilityScores, "overall">, weights?: Partial<Record<SubscoreCategory, number>>): number {
  const w = {
    emotional_safety: 0.25,
    attraction_desire: 0.20,
    communication_flow: 0.20,
    long_term_stability: 0.20,
    growth_potential: 0.15,
    ...weights,
  };
  const total =
    scores.emotional_safety * w.emotional_safety +
    scores.attraction_desire * w.attraction_desire +
    scores.communication_flow * w.communication_flow +
    scores.long_term_stability * w.long_term_stability +
    scores.growth_potential * w.growth_potential;
  return Math.round(total);
}

export function determineConfidenceLevel(score: number): ConfidenceLevel {
  if (score >= 70) return "high";
  if (score >= 40) return "medium";
  return "low";
}

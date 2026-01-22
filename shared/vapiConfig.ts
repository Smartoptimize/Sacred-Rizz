export const SAPHIRA_ASSISTANTS = {
  onboarding: {
    id: "651bd411-e656-4dc8-b6cb-9a45dbf8c553",
    name: "Saphira Onboarding",
    stage: 1,
    purpose: "Welcome new users, establish trust, identify training goals",
  },
  personality: {
    id: "9e07f2a7-c7fe-4cb5-a033-82c93f810862",
    name: "Saphira Personality",
    stage: 2,
    purpose: "Discover social profile, communication style, strengths",
  },
  speedDatePractice: {
    id: "f0ddaeac-ce7d-4a02-9122-ac18c2105a23",
    name: "Saphira Speed Date (Practice)",
    stage: 3,
    purpose: "AI speed date practice sessions",
  },
  liveDatePrep: {
    id: "8d65f417-6db4-47cb-ba55-a417d0ac05bc",
    name: "Saphira Live Date Prep",
    stage: 4,
    purpose: "Prepare user before live 1-on-1 speed dates",
  },
  liveDateDebrief: {
    id: "999807e7-2482-45db-8e31-c1b9761a2b5d",
    name: "Saphira Live Date Debrief",
    stage: 4,
    purpose: "Debrief after live speed dates, provide Rizz Score",
  },
  watchPartyPrep: {
    id: "9f2aba94-a453-422d-bf0e-9886a2850bd9",
    name: "Saphira Watch Party Prep",
    stage: 5,
    purpose: "Prepare for online group dynamics (Watch Together)",
  },
  groupEventPrep: {
    id: "e70075e2-e54c-49e2-a34d-7abb2d8868a2",
    name: "Saphira Group Event Prep",
    stage: 7,
    purpose: "Prepare for in-person social events",
  },
  realDatePrep: {
    id: "3545e1dc-6a92-4fe1-93c2-91ace9637923",
    name: "Saphira Real Date Prep",
    stage: 9,
    purpose: "Prepare for actual 1-on-1 dates",
  },
  realDateDebrief: {
    id: "8cb74f6f-05d7-4d78-8066-8184dc9dc28b",
    name: "Saphira Real Date Debrief",
    stage: 10,
    purpose: "Debrief after real dates, integration & follow-up",
  },
} as const;

export const STRUCTURED_OUTPUT_IDS = {
  onboardingProfile: "58ff4ba4-065b-4fc3-9818-da26e76551ea",
  personalityProfile: "fce740f9-4d83-43f1-955d-aa7aece1d3a1",
  rizzScore: "150d9d6a-f8b3-4385-ad4a-22259d7df6fc",
  sessionDebrief: "6abb4e6d-0059-4d0b-8f20-cf13d676f67a",
  prepSession: "928d56d8-f64d-4b31-96ae-1844de71660d",
} as const;

export type SaphiraIntent =
  | "onboarding"
  | "personality"
  | "speed-date-practice"
  | "speed-date-prep"
  | "speed-date-debrief"
  | "watch-party-prep"
  | "group-event-prep"
  | "real-date-prep"
  | "real-date-debrief";

export function getAssistantIdForIntent(intent: SaphiraIntent): string {
  switch (intent) {
    case "onboarding":
      return SAPHIRA_ASSISTANTS.onboarding.id;
    case "personality":
      return SAPHIRA_ASSISTANTS.personality.id;
    case "speed-date-practice":
      return SAPHIRA_ASSISTANTS.speedDatePractice.id;
    case "speed-date-prep":
      return SAPHIRA_ASSISTANTS.liveDatePrep.id;
    case "speed-date-debrief":
      return SAPHIRA_ASSISTANTS.liveDateDebrief.id;
    case "watch-party-prep":
      return SAPHIRA_ASSISTANTS.watchPartyPrep.id;
    case "group-event-prep":
      return SAPHIRA_ASSISTANTS.groupEventPrep.id;
    case "real-date-prep":
      return SAPHIRA_ASSISTANTS.realDatePrep.id;
    case "real-date-debrief":
      return SAPHIRA_ASSISTANTS.realDateDebrief.id;
    default:
      return SAPHIRA_ASSISTANTS.onboarding.id;
  }
}

export function getAssistantForUserState(user: {
  onboardingCompleted?: boolean;
  personalityCompleted?: boolean;
  journeyStage?: string;
  watchPrepCompleted?: boolean;
  watchTogetherCompleted?: boolean;
  groupEventPrepCompleted?: boolean;
  groupEventCompleted?: boolean;
  datePrepCompleted?: boolean;
}): string {
  if (!user.onboardingCompleted) {
    return SAPHIRA_ASSISTANTS.onboarding.id;
  }
  if (!user.personalityCompleted) {
    return SAPHIRA_ASSISTANTS.personality.id;
  }
  
  const stage = user.journeyStage;
  if (stage === "watch-prep" || (!user.watchPrepCompleted && user.journeyStage === "speed-dates")) {
    return SAPHIRA_ASSISTANTS.watchPartyPrep.id;
  }
  if (stage === "group-event-prep" || (!user.groupEventPrepCompleted && user.watchTogetherCompleted)) {
    return SAPHIRA_ASSISTANTS.groupEventPrep.id;
  }
  if (stage === "date-prep" || (!user.datePrepCompleted && user.groupEventCompleted)) {
    return SAPHIRA_ASSISTANTS.realDatePrep.id;
  }
  
  return SAPHIRA_ASSISTANTS.speedDatePractice.id;
}

export function getNumericStage(journeyStage?: string): number {
  const stageMap: Record<string, number> = {
    "onboarding": 1,
    "personality": 2,
    "practice": 3,
    "speed-dates": 4,
    "watch-prep": 5,
    "watch-together": 6,
    "group-event-prep": 7,
    "group-event": 8,
    "date-prep": 9,
    "real-date": 10,
  };
  return stageMap[journeyStage || ""] || 1;
}

export function isValidIntent(intent: string): intent is SaphiraIntent {
  const validIntents: SaphiraIntent[] = [
    "onboarding",
    "personality",
    "speed-date-practice",
    "speed-date-prep",
    "speed-date-debrief",
    "watch-party-prep",
    "group-event-prep",
    "real-date-prep",
    "real-date-debrief",
  ];
  return validIntents.includes(intent as SaphiraIntent);
}

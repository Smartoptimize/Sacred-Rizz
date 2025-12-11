export interface QuizQuestion {
  id: number;
  text: string;
  optionA: string;
  optionB: string;
  dimension?: string;
  scoreA?: string;
  scoreB?: string;
}

export const MBTI_QUESTIONS: QuizQuestion[] = [
  { id: 1, text: "At a party, do you:", optionA: "Interact with many, including strangers", optionB: "Interact with a few people you know", dimension: "EI", scoreA: "E", scoreB: "I" },
  { id: 2, text: "Do you tend to be more:", optionA: "Realistic than speculative", optionB: "Speculative than realistic", dimension: "SN", scoreA: "S", scoreB: "N" },
  { id: 3, text: "Is it worse to:", optionA: "Have your head in the clouds", optionB: "Be stuck in a rut", dimension: "SN", scoreA: "S", scoreB: "N" },
  { id: 4, text: "Are you more impressed by:", optionA: "Principles", optionB: "Emotions", dimension: "TF", scoreA: "T", scoreB: "F" },
  { id: 5, text: "Do you prefer to work:", optionA: "To deadlines", optionB: "Just whenever", dimension: "JP", scoreA: "J", scoreB: "P" },
  { id: 6, text: "Do you tend to choose:", optionA: "Rather carefully", optionB: "Somewhat impulsively", dimension: "JP", scoreA: "J", scoreB: "P" },
  { id: 7, text: "At parties, do you:", optionA: "Stay late with increasing energy", optionB: "Leave early with decreased energy", dimension: "EI", scoreA: "E", scoreB: "I" },
  { id: 8, text: "Are you more interested in:", optionA: "What is actual", optionB: "What is possible", dimension: "SN", scoreA: "S", scoreB: "N" },
  { id: 9, text: "In making decisions, do you feel more comfortable with:", optionA: "Standards", optionB: "Feelings", dimension: "TF", scoreA: "T", scoreB: "F" },
  { id: 10, text: "Do you prefer things to be:", optionA: "Decided and settled", optionB: "Open-ended and flexible", dimension: "JP", scoreA: "J", scoreB: "P" },
  { id: 11, text: "Would you rather be considered:", optionA: "A practical person", optionB: "An ingenious person", dimension: "SN", scoreA: "S", scoreB: "N" },
  { id: 12, text: "In relationships, do you value more:", optionA: "Logic and fairness", optionB: "Harmony and forgiveness", dimension: "TF", scoreA: "T", scoreB: "F" },
  { id: 13, text: "Are you more:", optionA: "Punctual and organized", optionB: "Leisurely and spontaneous", dimension: "JP", scoreA: "J", scoreB: "P" },
  { id: 14, text: "After being with people, do you feel:", optionA: "Energized", optionB: "Drained", dimension: "EI", scoreA: "E", scoreB: "I" },
  { id: 15, text: "Do you prefer teachers who:", optionA: "Explain things in a straightforward way", optionB: "Use lots of analogies and theories", dimension: "SN", scoreA: "S", scoreB: "N" },
  { id: 16, text: "When dealing with people, do you rely more on:", optionA: "Logic and reasoning", optionB: "Empathy and compassion", dimension: "TF", scoreA: "T", scoreB: "F" },
  { id: 17, text: "Do you prefer:", optionA: "Having things planned ahead", optionB: "Going with the flow", dimension: "JP", scoreA: "J", scoreB: "P" },
  { id: 18, text: "In a group, do you:", optionA: "Often take the lead in conversations", optionB: "Prefer to listen and observe", dimension: "EI", scoreA: "E", scoreB: "I" },
  { id: 19, text: "Are you more attracted to:", optionA: "Practical, hands-on activities", optionB: "Theoretical concepts and ideas", dimension: "SN", scoreA: "S", scoreB: "N" },
  { id: 20, text: "Which is more important to you:", optionA: "Being truthful and direct", optionB: "Being tactful and considerate", dimension: "TF", scoreA: "T", scoreB: "F" },
];

export const ENNEAGRAM_QUESTIONS: QuizQuestion[] = [
  { id: 1, text: "I often feel I need to be perfect and avoid making mistakes", optionA: "Strongly agree", optionB: "Disagree", dimension: "1" },
  { id: 2, text: "I have high standards for myself and others", optionA: "Strongly agree", optionB: "Disagree", dimension: "1" },
  { id: 3, text: "I feel it's important to do the right thing, even when it's difficult", optionA: "Strongly agree", optionB: "Disagree", dimension: "1" },
  { id: 4, text: "I enjoy helping others and often put their needs before my own", optionA: "Strongly agree", optionB: "Disagree", dimension: "2" },
  { id: 5, text: "I feel most valued when I'm being useful to someone", optionA: "Strongly agree", optionB: "Disagree", dimension: "2" },
  { id: 6, text: "I'm naturally attuned to what others need", optionA: "Strongly agree", optionB: "Disagree", dimension: "2" },
  { id: 7, text: "Success and achievement are very important to me", optionA: "Strongly agree", optionB: "Disagree", dimension: "3" },
  { id: 8, text: "I adapt my image to fit different situations", optionA: "Strongly agree", optionB: "Disagree", dimension: "3" },
  { id: 9, text: "I'm driven to be the best at what I do", optionA: "Strongly agree", optionB: "Disagree", dimension: "3" },
  { id: 10, text: "I often feel different or unique compared to others", optionA: "Strongly agree", optionB: "Disagree", dimension: "4" },
  { id: 11, text: "I'm deeply moved by art, beauty, and emotional experiences", optionA: "Strongly agree", optionB: "Disagree", dimension: "4" },
  { id: 12, text: "I tend to focus on what's missing rather than what I have", optionA: "Strongly agree", optionB: "Disagree", dimension: "4" },
  { id: 13, text: "I need time alone to recharge and process my thoughts", optionA: "Strongly agree", optionB: "Disagree", dimension: "5" },
  { id: 14, text: "I prefer observing to participating in social situations", optionA: "Strongly agree", optionB: "Disagree", dimension: "5" },
  { id: 15, text: "I value knowledge and understanding deeply", optionA: "Strongly agree", optionB: "Disagree", dimension: "5" },
  { id: 16, text: "I often worry about what could go wrong", optionA: "Strongly agree", optionB: "Disagree", dimension: "6" },
  { id: 17, text: "Loyalty and trust are extremely important to me", optionA: "Strongly agree", optionB: "Disagree", dimension: "6" },
  { id: 18, text: "I tend to question authority and doubt intentions", optionA: "Strongly agree", optionB: "Disagree", dimension: "6" },
  { id: 19, text: "I'm always looking for new and exciting experiences", optionA: "Strongly agree", optionB: "Disagree", dimension: "7" },
  { id: 20, text: "I prefer to focus on possibilities rather than limitations", optionA: "Strongly agree", optionB: "Disagree", dimension: "7" },
  { id: 21, text: "I avoid pain and negative emotions when possible", optionA: "Strongly agree", optionB: "Disagree", dimension: "7" },
  { id: 22, text: "I like being in control and making decisions", optionA: "Strongly agree", optionB: "Disagree", dimension: "8" },
  { id: 23, text: "I'm protective of people I care about", optionA: "Strongly agree", optionB: "Disagree", dimension: "8" },
  { id: 24, text: "I prefer directness and dislike manipulation", optionA: "Strongly agree", optionB: "Disagree", dimension: "8" },
  { id: 25, text: "I tend to go along with others to avoid conflict", optionA: "Strongly agree", optionB: "Disagree", dimension: "9" },
  { id: 26, text: "Inner peace and harmony are very important to me", optionA: "Strongly agree", optionB: "Disagree", dimension: "9" },
  { id: 27, text: "I sometimes have trouble knowing what I really want", optionA: "Strongly agree", optionB: "Disagree", dimension: "9" },
];

export const LOVE_LANGUAGE_QUESTIONS: QuizQuestion[] = [
  { id: 1, text: "What makes you feel most loved?", optionA: "Hearing 'I love you' and sincere compliments", optionB: "A long hug or holding hands", scoreA: "words", scoreB: "touch" },
  { id: 2, text: "Which means more to you?", optionA: "Your partner helps with chores without being asked", optionB: "A thoughtful gift that shows they were thinking of you", scoreA: "acts", scoreB: "gifts" },
  { id: 3, text: "You feel most connected when:", optionA: "You spend uninterrupted time together", optionB: "Your partner expresses appreciation verbally", scoreA: "time", scoreB: "words" },
  { id: 4, text: "What makes a perfect evening?", optionA: "Cuddling on the couch together", optionB: "A surprise gift that shows thoughtfulness", scoreA: "touch", scoreB: "gifts" },
  { id: 5, text: "You feel loved when your partner:", optionA: "Takes care of something you've been putting off", optionB: "Plans a special date just for the two of you", scoreA: "acts", scoreB: "time" },
  { id: 6, text: "What means more to you?", optionA: "Receiving a heartfelt letter or note", optionB: "Physical affection like kisses and back rubs", scoreA: "words", scoreB: "touch" },
  { id: 7, text: "You prefer:", optionA: "Receiving a gift that required effort to find", optionB: "Having your partner's full attention", scoreA: "gifts", scoreB: "time" },
  { id: 8, text: "What makes you feel appreciated?", optionA: "When your partner does your errands", optionB: "When they give you a meaningful present", scoreA: "acts", scoreB: "gifts" },
  { id: 9, text: "You feel most valued when:", optionA: "Your partner compliments your appearance", optionB: "You go on a weekend trip together", scoreA: "words", scoreB: "time" },
  { id: 10, text: "Which is more meaningful?", optionA: "Sitting close together", optionB: "Your partner cooking your favorite meal", scoreA: "touch", scoreB: "acts" },
  { id: 11, text: "You feel closest when:", optionA: "Your partner tells you why they love you", optionB: "They surprise you with something special", scoreA: "words", scoreB: "gifts" },
  { id: 12, text: "What matters more to you?", optionA: "Having uninterrupted conversation", optionB: "Physical closeness and intimacy", scoreA: "time", scoreB: "touch" },
  { id: 13, text: "You appreciate when your partner:", optionA: "Handles tasks so you can relax", optionB: "Holds your hand in public", scoreA: "acts", scoreB: "touch" },
  { id: 14, text: "Which is more special?", optionA: "A gift that took time to pick out", optionB: "Dedicated time for just the two of you", scoreA: "gifts", scoreB: "time" },
  { id: 15, text: "You feel loved when:", optionA: "You receive genuine words of encouragement", optionB: "Your partner does something helpful", scoreA: "words", scoreB: "acts" },
  { id: 16, text: "What makes you feel special?", optionA: "A massage after a long day", optionB: "Receiving a surprise gift", scoreA: "touch", scoreB: "gifts" },
  { id: 17, text: "You prefer:", optionA: "Quality time without distractions", optionB: "Verbal affirmation of your qualities", scoreA: "time", scoreB: "words" },
  { id: 18, text: "What means more?", optionA: "Your partner completing your to-do list", optionB: "A warm embrace", scoreA: "acts", scoreB: "touch" },
  { id: 19, text: "You feel appreciated when:", optionA: "Your partner brings home a gift just because", optionB: "They praise your accomplishments", scoreA: "gifts", scoreB: "words" },
  { id: 20, text: "Which is more meaningful?", optionA: "Uninterrupted time together", optionB: "Your partner helping with a project", scoreA: "time", scoreB: "acts" },
  { id: 21, text: "You feel most loved when:", optionA: "Your partner touches you affectionately", optionB: "They spend quality time with you", scoreA: "touch", scoreB: "time" },
  { id: 22, text: "What makes you feel valued?", optionA: "Receiving verbal appreciation", optionB: "A thoughtful gift", scoreA: "words", scoreB: "gifts" },
  { id: 23, text: "You prefer:", optionA: "Your partner doing something practical for you", optionB: "Focused one-on-one time", scoreA: "acts", scoreB: "time" },
  { id: 24, text: "Which is more special?", optionA: "A kiss when you walk in the door", optionB: "Words of encouragement", scoreA: "touch", scoreB: "words" },
  { id: 25, text: "You feel closest when:", optionA: "Your partner gives you a meaningful gift", optionB: "They take care of something for you", scoreA: "gifts", scoreB: "acts" },
  { id: 26, text: "What makes you feel connected?", optionA: "A day spent together", optionB: "Physical affection", scoreA: "time", scoreB: "touch" },
  { id: 27, text: "You feel loved when:", optionA: "Your partner compliments you sincerely", optionB: "They take on your responsibilities", scoreA: "words", scoreB: "acts" },
  { id: 28, text: "Which matters more?", optionA: "Receiving a gift that shows understanding", optionB: "Physical closeness", scoreA: "gifts", scoreB: "touch" },
  { id: 29, text: "You prefer:", optionA: "Spending time doing activities together", optionB: "Hearing how much you mean to your partner", scoreA: "time", scoreB: "words" },
  { id: 30, text: "What makes you happiest?", optionA: "Your partner helping without being asked", optionB: "Receiving an unexpected gift", scoreA: "acts", scoreB: "gifts" },
];

export function calculateMBTI(responses: Record<number, 'A' | 'B'>): string {
  const scores: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  
  MBTI_QUESTIONS.forEach(q => {
    const answer = responses[q.id];
    if (answer && q.scoreA && q.scoreB) {
      if (answer === 'A') scores[q.scoreA]++;
      else scores[q.scoreB]++;
    }
  });
  
  return (
    (scores.E >= scores.I ? 'E' : 'I') +
    (scores.S >= scores.N ? 'S' : 'N') +
    (scores.T >= scores.F ? 'T' : 'F') +
    (scores.J >= scores.P ? 'J' : 'P')
  );
}

export function calculateEnneagram(responses: Record<number, 'A' | 'B'>): { type: string; name: string } {
  const scores: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0, "6": 0, "7": 0, "8": 0, "9": 0 };
  
  ENNEAGRAM_QUESTIONS.forEach(q => {
    const answer = responses[q.id];
    if (answer === 'A' && q.dimension) {
      scores[q.dimension]++;
    }
  });
  
  let maxScore = 0;
  let maxType = "1";
  Object.entries(scores).forEach(([type, score]) => {
    if (score > maxScore) {
      maxScore = score;
      maxType = type;
    }
  });
  
  const names: Record<string, string> = {
    "1": "The Reformer",
    "2": "The Helper", 
    "3": "The Achiever",
    "4": "The Individualist",
    "5": "The Investigator",
    "6": "The Loyalist",
    "7": "The Enthusiast",
    "8": "The Challenger",
    "9": "The Peacemaker"
  };
  
  return { type: maxType, name: names[maxType] };
}

export function calculateLoveLanguage(responses: Record<number, 'A' | 'B'>): { type: string; name: string } {
  const scores: Record<string, number> = { words: 0, acts: 0, gifts: 0, time: 0, touch: 0 };
  
  LOVE_LANGUAGE_QUESTIONS.forEach(q => {
    const answer = responses[q.id];
    if (answer && q.scoreA && q.scoreB) {
      if (answer === 'A') scores[q.scoreA]++;
      else scores[q.scoreB]++;
    }
  });
  
  let maxScore = 0;
  let maxType = "words";
  Object.entries(scores).forEach(([type, score]) => {
    if (score > maxScore) {
      maxScore = score;
      maxType = type;
    }
  });
  
  const names: Record<string, string> = {
    words: "Words of Affirmation",
    acts: "Acts of Service",
    gifts: "Receiving Gifts",
    time: "Quality Time",
    touch: "Physical Touch"
  };
  
  return { type: maxType, name: names[maxType] };
}

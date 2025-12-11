import { prisma } from "../db";

export const Achievements = {
  FIRST_RIZZ: {
    code: "FIRST_RIZZ",
    title: "First Spark",
    description: "Completed your first Sacred Rizz session.",
    icon: "🔥"
  },
  HOT_SPRINGS: {
    code: "HOT_SPRINGS",
    title: "Sacred Initiation",
    description: "Unlocked the Hot Springs Experience.",
    icon: "♨️"
  },
  LEVEL_5: {
    code: "LEVEL_5",
    title: "Ascending Flame",
    description: "Reached Level 5.",
    icon: "💗"
  }
};

export async function grantAchievement(userId: number, achievementCode: keyof typeof Achievements) {
  const a = Achievements[achievementCode];
  if (!a) return;

  const savedAchievement = await prisma.achievement.upsert({
    where: { code: achievementCode },
    update: {},
    create: {
      code: achievementCode,
      title: a.title,
      description: a.description,
      icon: a.icon
    }
  });

  const existing = await prisma.userAchievement.findUnique({
    where: { userId_achievementId: { userId, achievementId: savedAchievement.id } }
  });

  if (existing) return;

  await prisma.userAchievement.create({
    data: {
      userId,
      achievementId: savedAchievement.id
    }
  });
}

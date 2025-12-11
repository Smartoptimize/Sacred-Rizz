import {
  users,
  rizzScores,
  achievements,
  userAchievements,
  follows,
  challenges,
  clubs,
  clubMembers,
  activities,
  reactions,
  comments,
  muses,
  userSettings,
  textConversations,
  textMessages,
  dateEvaluations,
  dateEvalMessages,
  referrals,
  type User,
  type UpsertUser,
  type RizzScore,
  type InsertRizzScore,
  type Achievement,
  type Follow,
  type Challenge,
  type InsertChallenge,
  type Club,
  type InsertClub,
  type ClubMember,
  type Activity,
  type InsertActivity,
  type Reaction,
  type InsertReaction,
  type Comment,
  type InsertComment,
  type Muse,
  type UserSettings,
  type TextConversation,
  type InsertTextConversation,
  type TextMessage,
  type InsertTextMessage,
  type DateEvaluation,
  type InsertDateEvaluation,
  type DateEvalMessage,
  type InsertDateEvalMessage,
  type Referral,
  type InsertReferral,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql, gte, count, avg } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  
  createScore(data: InsertRizzScore): Promise<RizzScore>;
  getScoresByUser(userId: string, limit?: number): Promise<RizzScore[]>;
  getPublicScores(limit?: number): Promise<(RizzScore & { user: User })[]>;
  getScore(id: number): Promise<RizzScore | undefined>;
  
  getLeaderboard(period: 'all' | 'weekly' | 'daily', limit?: number): Promise<User[]>;
  
  getAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<(Achievement & { unlockedAt: Date })[]>;
  unlockAchievement(userId: string, achievementCode: string): Promise<void>;
  
  followUser(followerId: string, followingId: string): Promise<void>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  getFollowers(userId: string): Promise<User[]>;
  getFollowing(userId: string): Promise<User[]>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  
  createChallenge(data: InsertChallenge): Promise<Challenge>;
  getChallengesForUser(userId: string): Promise<Challenge[]>;
  updateChallenge(id: number, data: Partial<Challenge>): Promise<Challenge | undefined>;
  
  createClub(data: InsertClub): Promise<Club>;
  getClubs(): Promise<Club[]>;
  getClub(id: number): Promise<Club | undefined>;
  joinClub(userId: string, clubId: number): Promise<void>;
  leaveClub(userId: string, clubId: number): Promise<void>;
  getClubMembers(clubId: number): Promise<User[]>;
  getUserClubs(userId: string): Promise<Club[]>;
  
  createActivity(data: InsertActivity): Promise<Activity>;
  getFeed(userId: string, limit?: number): Promise<(Activity & { user: User })[]>;
  getGlobalFeed(limit?: number): Promise<(Activity & { user: User })[]>;
  
  addReaction(data: InsertReaction): Promise<Reaction>;
  removeReaction(userId: string, scoreId: number): Promise<void>;
  getScoreReactions(scoreId: number): Promise<Reaction[]>;
  
  addComment(data: InsertComment): Promise<Comment>;
  getScoreComments(scoreId: number): Promise<(Comment & { user: User })[]>;
  
  getMuses(): Promise<Muse[]>;
  getMuse(code: string): Promise<Muse | undefined>;
  
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  upsertUserSettings(userId: string, data: Partial<UserSettings>): Promise<UserSettings>;
  
  getTextConversations(userId: string): Promise<TextConversation[]>;
  createTextConversation(data: InsertTextConversation): Promise<TextConversation>;
  getTextConversation(id: number): Promise<TextConversation | undefined>;
  getTextMessages(conversationId: number): Promise<TextMessage[]>;
  createTextMessage(data: InsertTextMessage): Promise<TextMessage>;
  
  getDateEvaluations(userId: string): Promise<DateEvaluation[]>;
  createDateEvaluation(data: InsertDateEvaluation): Promise<DateEvaluation>;
  getDateEvaluation(id: number): Promise<DateEvaluation | undefined>;
  getDateEvalMessages(evaluationId: number): Promise<DateEvalMessage[]>;
  createDateEvalMessage(data: InsertDateEvalMessage): Promise<DateEvalMessage>;
  
  getReferrals(userId: string): Promise<Referral[]>;
  createReferral(data: InsertReferral): Promise<Referral>;
  getUserByReferralCode(code: string): Promise<User | undefined>;
  generateReferralCode(userId: string): Promise<string>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createScore(data: InsertRizzScore): Promise<RizzScore> {
    const [score] = await db.insert(rizzScores).values(data).returning();
    
    await db.update(users)
      .set({
        totalSessions: sql`${users.totalSessions} + 1`,
        highestScore: sql`GREATEST(${users.highestScore}, ${data.score})`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, data.userId));
    
    return score;
  }

  async getScoresByUser(userId: string, limit = 50): Promise<RizzScore[]> {
    return db.select()
      .from(rizzScores)
      .where(eq(rizzScores.userId, userId))
      .orderBy(desc(rizzScores.createdAt))
      .limit(limit);
  }

  async getPublicScores(limit = 50): Promise<(RizzScore & { user: User })[]> {
    const result = await db.select()
      .from(rizzScores)
      .innerJoin(users, eq(rizzScores.userId, users.id))
      .where(eq(rizzScores.isPublic, true))
      .orderBy(desc(rizzScores.createdAt))
      .limit(limit);
    
    return result.map(r => ({ ...r.rizz_scores, user: r.users }));
  }

  async getScore(id: number): Promise<RizzScore | undefined> {
    const [score] = await db.select().from(rizzScores).where(eq(rizzScores.id, id));
    return score;
  }

  async getLeaderboard(period: 'all' | 'weekly' | 'daily', limit = 100): Promise<User[]> {
    let dateFilter = undefined;
    const now = new Date();
    
    if (period === 'weekly') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      dateFilter = gte(rizzScores.createdAt, weekAgo);
    } else if (period === 'daily') {
      const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      dateFilter = gte(rizzScores.createdAt, dayAgo);
    }

    if (period === 'all') {
      return db.select()
        .from(users)
        .orderBy(desc(users.highestScore))
        .limit(limit);
    }

    const result = await db
      .select({
        userId: rizzScores.userId,
        avgScore: avg(rizzScores.score),
      })
      .from(rizzScores)
      .where(dateFilter)
      .groupBy(rizzScores.userId)
      .orderBy(desc(avg(rizzScores.score)))
      .limit(limit);

    const userIds = result.map(r => r.userId);
    if (userIds.length === 0) return [];

    const usersResult = await db.select()
      .from(users)
      .where(sql`${users.id} = ANY(${userIds})`);

    return usersResult.sort((a, b) => {
      return userIds.indexOf(a.id) - userIds.indexOf(b.id);
    });
  }

  async getAchievements(): Promise<Achievement[]> {
    return db.select().from(achievements);
  }

  async getUserAchievements(userId: string): Promise<(Achievement & { unlockedAt: Date })[]> {
    const result = await db.select()
      .from(userAchievements)
      .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(eq(userAchievements.userId, userId));
    
    return result.map(r => ({
      ...r.achievements,
      unlockedAt: r.user_achievements.unlockedAt!,
    }));
  }

  async unlockAchievement(userId: string, achievementCode: string): Promise<void> {
    const [achievement] = await db.select()
      .from(achievements)
      .where(eq(achievements.code, achievementCode));
    
    if (!achievement) return;

    await db.insert(userAchievements)
      .values({ userId, achievementId: achievement.id })
      .onConflictDoNothing();

    if (achievement.xpReward) {
      await db.update(users)
        .set({ xp: sql`${users.xp} + ${achievement.xpReward}` })
        .where(eq(users.id, userId));
    }
  }

  async followUser(followerId: string, followingId: string): Promise<void> {
    await db.insert(follows)
      .values({ followerId, followingId })
      .onConflictDoNothing();
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db.delete(follows)
      .where(and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      ));
  }

  async getFollowers(userId: string): Promise<User[]> {
    const result = await db.select()
      .from(follows)
      .innerJoin(users, eq(follows.followerId, users.id))
      .where(eq(follows.followingId, userId));
    
    return result.map(r => r.users);
  }

  async getFollowing(userId: string): Promise<User[]> {
    const result = await db.select()
      .from(follows)
      .innerJoin(users, eq(follows.followingId, users.id))
      .where(eq(follows.followerId, userId));
    
    return result.map(r => r.users);
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [result] = await db.select()
      .from(follows)
      .where(and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId)
      ));
    return !!result;
  }

  async createChallenge(data: InsertChallenge): Promise<Challenge> {
    const [challenge] = await db.insert(challenges).values(data).returning();
    return challenge;
  }

  async getChallengesForUser(userId: string): Promise<Challenge[]> {
    return db.select()
      .from(challenges)
      .where(or(
        eq(challenges.challengerId, userId),
        eq(challenges.challengedId, userId)
      ))
      .orderBy(desc(challenges.createdAt));
  }

  async updateChallenge(id: number, data: Partial<Challenge>): Promise<Challenge | undefined> {
    const [challenge] = await db.update(challenges)
      .set(data)
      .where(eq(challenges.id, id))
      .returning();
    return challenge;
  }

  async createClub(data: InsertClub): Promise<Club> {
    const [club] = await db.insert(clubs).values({ ...data, memberCount: 1 }).returning();
    await db.insert(clubMembers).values({
      clubId: club.id,
      userId: data.ownerId,
      role: 'owner',
    });
    return club;
  }

  async getClubs(): Promise<Club[]> {
    return db.select()
      .from(clubs)
      .where(eq(clubs.isPublic, true))
      .orderBy(desc(clubs.memberCount));
  }

  async getClub(id: number): Promise<Club | undefined> {
    const [club] = await db.select().from(clubs).where(eq(clubs.id, id));
    return club;
  }

  async joinClub(userId: string, clubId: number): Promise<void> {
    await db.insert(clubMembers)
      .values({ userId, clubId, role: 'member' })
      .onConflictDoNothing();
    
    await db.update(clubs)
      .set({ memberCount: sql`${clubs.memberCount} + 1` })
      .where(eq(clubs.id, clubId));
  }

  async leaveClub(userId: string, clubId: number): Promise<void> {
    await db.delete(clubMembers)
      .where(and(
        eq(clubMembers.userId, userId),
        eq(clubMembers.clubId, clubId)
      ));
    
    await db.update(clubs)
      .set({ memberCount: sql`GREATEST(${clubs.memberCount} - 1, 0)` })
      .where(eq(clubs.id, clubId));
  }

  async getClubMembers(clubId: number): Promise<User[]> {
    const result = await db.select()
      .from(clubMembers)
      .innerJoin(users, eq(clubMembers.userId, users.id))
      .where(eq(clubMembers.clubId, clubId));
    
    return result.map(r => r.users);
  }

  async getUserClubs(userId: string): Promise<Club[]> {
    const result = await db.select()
      .from(clubMembers)
      .innerJoin(clubs, eq(clubMembers.clubId, clubs.id))
      .where(eq(clubMembers.userId, userId));
    
    return result.map(r => r.clubs);
  }

  async createActivity(data: InsertActivity): Promise<Activity> {
    const [activity] = await db.insert(activities).values(data).returning();
    return activity;
  }

  async getFeed(userId: string, limit = 50): Promise<(Activity & { user: User })[]> {
    const followingList = await this.getFollowing(userId);
    const followingIds = [userId, ...followingList.map(u => u.id)];
    
    const result = await db.select()
      .from(activities)
      .innerJoin(users, eq(activities.userId, users.id))
      .where(sql`${activities.userId} = ANY(${followingIds})`)
      .orderBy(desc(activities.createdAt))
      .limit(limit);
    
    return result.map(r => ({ ...r.activities, user: r.users }));
  }

  async getGlobalFeed(limit = 50): Promise<(Activity & { user: User })[]> {
    const result = await db.select()
      .from(activities)
      .innerJoin(users, eq(activities.userId, users.id))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
    
    return result.map(r => ({ ...r.activities, user: r.users }));
  }

  async addReaction(data: InsertReaction): Promise<Reaction> {
    const [reaction] = await db.insert(reactions).values(data).returning();
    return reaction;
  }

  async removeReaction(userId: string, scoreId: number): Promise<void> {
    await db.delete(reactions)
      .where(and(
        eq(reactions.userId, userId),
        eq(reactions.scoreId, scoreId)
      ));
  }

  async getScoreReactions(scoreId: number): Promise<Reaction[]> {
    return db.select()
      .from(reactions)
      .where(eq(reactions.scoreId, scoreId));
  }

  async addComment(data: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(comments).values(data).returning();
    return comment;
  }

  async getScoreComments(scoreId: number): Promise<(Comment & { user: User })[]> {
    const result = await db.select()
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.scoreId, scoreId))
      .orderBy(desc(comments.createdAt));
    
    return result.map(r => ({ ...r.comments, user: r.users }));
  }

  async getMuses(): Promise<Muse[]> {
    return db.select()
      .from(muses)
      .where(eq(muses.isActive, true));
  }

  async getMuse(code: string): Promise<Muse | undefined> {
    const [muse] = await db.select()
      .from(muses)
      .where(eq(muses.code, code));
    return muse;
  }

  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    const [settings] = await db.select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId));
    return settings;
  }

  async upsertUserSettings(userId: string, data: Partial<UserSettings>): Promise<UserSettings> {
    const [settings] = await db
      .insert(userSettings)
      .values({ userId, ...data })
      .onConflictDoUpdate({
        target: userSettings.userId,
        set: { ...data, updatedAt: new Date() },
      })
      .returning();
    return settings;
  }

  async getTextConversations(userId: string): Promise<TextConversation[]> {
    return db.select()
      .from(textConversations)
      .where(eq(textConversations.userId, userId))
      .orderBy(desc(textConversations.updatedAt));
  }

  async createTextConversation(data: InsertTextConversation): Promise<TextConversation> {
    const [conversation] = await db.insert(textConversations).values(data).returning();
    return conversation;
  }

  async getTextConversation(id: number): Promise<TextConversation | undefined> {
    const [conversation] = await db.select()
      .from(textConversations)
      .where(eq(textConversations.id, id));
    return conversation;
  }

  async getTextMessages(conversationId: number): Promise<TextMessage[]> {
    return db.select()
      .from(textMessages)
      .where(eq(textMessages.conversationId, conversationId))
      .orderBy(textMessages.createdAt);
  }

  async createTextMessage(data: InsertTextMessage): Promise<TextMessage> {
    const [message] = await db.insert(textMessages).values(data).returning();
    return message;
  }

  async getDateEvaluations(userId: string): Promise<DateEvaluation[]> {
    return db.select()
      .from(dateEvaluations)
      .where(eq(dateEvaluations.userId, userId))
      .orderBy(desc(dateEvaluations.createdAt));
  }

  async createDateEvaluation(data: InsertDateEvaluation): Promise<DateEvaluation> {
    const [evaluation] = await db.insert(dateEvaluations).values(data).returning();
    return evaluation;
  }

  async getDateEvaluation(id: number): Promise<DateEvaluation | undefined> {
    const [evaluation] = await db.select()
      .from(dateEvaluations)
      .where(eq(dateEvaluations.id, id));
    return evaluation;
  }

  async getDateEvalMessages(evaluationId: number): Promise<DateEvalMessage[]> {
    return db.select()
      .from(dateEvalMessages)
      .where(eq(dateEvalMessages.evaluationId, evaluationId))
      .orderBy(dateEvalMessages.createdAt);
  }

  async createDateEvalMessage(data: InsertDateEvalMessage): Promise<DateEvalMessage> {
    const [message] = await db.insert(dateEvalMessages).values(data).returning();
    return message;
  }

  async getReferrals(userId: string): Promise<Referral[]> {
    return db.select()
      .from(referrals)
      .where(eq(referrals.referrerId, userId))
      .orderBy(desc(referrals.createdAt));
  }

  async createReferral(data: InsertReferral): Promise<Referral> {
    const [referral] = await db.insert(referrals).values(data).returning();
    return referral;
  }

  async getUserByReferralCode(code: string): Promise<User | undefined> {
    const [user] = await db.select()
      .from(users)
      .where(eq(users.referralCode, code));
    return user;
  }

  async generateReferralCode(userId: string): Promise<string> {
    const code = `SR${userId.slice(-4).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    await db.update(users)
      .set({ referralCode: code })
      .where(eq(users.id, userId));
    return code;
  }
}

export const storage = new DatabaseStorage();

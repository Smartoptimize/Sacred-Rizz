import {
  users,
  rizzScores,
  achievements,
  userAchievements,
  follows,
  challenges,
  clubs,
  clubMembers,
  clubMessages,
  clubEvents,
  dmThreads,
  dmMessages,
  activities,
  reactions,
  comments,
  muses,
  userSettings,
  textConversations,
  textMessages,
  dateEvaluations,
  dateEvalMessages,
  saphiraCoachSessions,
  saphiraCoachMessages,
  referrals,
  coaches,
  coachClients,
  coachPackages,
  coachSessions,
  clientMilestones,
  clientAssignments,
  coachPlaybooks,
  coachAnalytics,
  userBirthData,
  userAstroProfiles,
  userHumanDesign,
  userPersonalityDimensions,
  userCompatibilityScores,
  cosmicEvents,
  userEventPreferences,
  userEventRsvps,
  eventAttendeeMatches,
  notifications,
  rizzDuels,
  duelRounds,
  duelSpectators,
  duelVotes,
  weeklyChallenges,
  weeklyChallengeParticipants,
  rizzMoments,
  mentorProfiles,
  mentorships,
  powerUps,
  userPowerUps,
  userInventory,
  auras,
  userAuras,
  speedDatePreferences,
  speedDateSessions,
  speedDateFeedback,
  speedDateConnections,
  speedDatePrompts,
  speedDateEvents,
  speedDateEventRegistrations,
  speedDateEventMatches,
  speedDateSpectators,
  speedDateBoosts,
  speedDateStats,
  tarotReadings,
  dailyCards,
  palmReadings,
  iChingReadings,
  loveCardReadings,
  astrocartographyReports,
  alternateHoroscopes,
  dailyCosmicGuidance,
  biorhythmReadings,
  luckIndicators,
  crystals,
  userCrystals,
  affirmations,
  userAffirmations,
  rituals,
  userRituals,
  archetypes,
  userArchetypes,
  moonEvents,
  retrogrades,
  cosmicAchievements,
  userCosmicAchievements,
  courseLevels,
  courseLessons,
  userCourseProgress,
  coursePracticeScores,
  watchRooms,
  watchRoomParticipants,
  watchRoomReactions,
  watchRoomPolls,
  watchRoomPollVotes,
  userEnneagramProfiles,
  compatibilityResults,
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
  type ClubMessage,
  type InsertClubMessage,
  type ClubEvent,
  type InsertClubEvent,
  type DmThread,
  type InsertDmThread,
  type DmMessage,
  type InsertDmMessage,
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
  type SaphiraCoachSession,
  type InsertSaphiraCoachSession,
  type SaphiraCoachMessage,
  type InsertSaphiraCoachMessage,
  type Referral,
  type InsertReferral,
  type Coach,
  type InsertCoach,
  type CoachClient,
  type InsertCoachClient,
  type CoachPackage,
  type InsertCoachPackage,
  type CoachSession,
  type InsertCoachSession,
  type ClientMilestone,
  type InsertClientMilestone,
  type ClientAssignment,
  type InsertClientAssignment,
  type CoachPlaybook,
  type InsertCoachPlaybook,
  type CoachAnalytics,
  type InsertCoachAnalytics,
  type UserBirthData,
  type InsertUserBirthData,
  type UserAstroProfile,
  type InsertUserAstroProfile,
  type UserHumanDesign,
  type InsertUserHumanDesign,
  type UserPersonalityDimension,
  type InsertUserPersonalityDimension,
  type UserCompatibilityScore,
  type InsertUserCompatibilityScore,
  type CosmicEvent,
  type InsertCosmicEvent,
  type UserEventPreferences,
  type InsertUserEventPreferences,
  type UserEventRsvp,
  type InsertUserEventRsvp,
  type EventAttendeeMatch,
  type InsertEventAttendeeMatch,
  type Notification,
  type InsertNotification,
  type WeeklyChallenge,
  type InsertWeeklyChallenge,
  type WeeklyChallengeParticipant,
  type InsertWeeklyChallengeParticipant,
  type RizzMoment,
  type InsertRizzMoment,
  type MentorProfile,
  type InsertMentorProfile,
  type Mentorship,
  type InsertMentorship,
  type PowerUp,
  type InsertPowerUp,
  type UserInventory,
  type InsertUserInventory,
  type Aura,
  type InsertAura,
  type UserAura,
  type InsertUserAura,
  type TarotReading,
  type InsertTarotReading,
  type DailyCard,
  type InsertDailyCard,
  type PalmReading,
  type InsertPalmReading,
  type IChingReading,
  type InsertIChingReading,
  type LoveCardReading,
  type InsertLoveCardReading,
  type AstrocartographyReport,
  type InsertAstrocartographyReport,
  type AlternateHoroscope,
  type InsertAlternateHoroscope,
  type DailyCosmicGuidance,
  type InsertDailyCosmicGuidance,
  type BiorhythmReading,
  type InsertBiorhythmReading,
  type LuckIndicator,
  type InsertLuckIndicator,
  type Crystal,
  type InsertCrystal,
  type UserCrystal,
  type InsertUserCrystal,
  type Affirmation,
  type InsertAffirmation,
  type UserAffirmation,
  type InsertUserAffirmation,
  type Ritual,
  type InsertRitual,
  type UserRitual,
  type InsertUserRitual,
  type Archetype,
  type InsertArchetype,
  type UserArchetype,
  type InsertUserArchetype,
  type MoonEvent,
  type InsertMoonEvent,
  type Retrograde,
  type InsertRetrograde,
  type CosmicAchievement,
  type InsertCosmicAchievement,
  type UserCosmicAchievement,
  type InsertUserCosmicAchievement,
  type CourseLevel,
  type InsertCourseLevel,
  type CourseLesson,
  type InsertCourseLesson,
  type UserCourseProgress,
  type InsertUserCourseProgress,
  type CoursePracticeScore,
  type InsertCoursePracticeScore,
  type WatchRoom,
  type InsertWatchRoom,
  type WatchRoomParticipant,
  type InsertWatchRoomParticipant,
  type WatchRoomReaction,
  type InsertWatchRoomReaction,
  type WatchRoomPoll,
  type InsertWatchRoomPoll,
  type WatchRoomPollVote,
  type InsertWatchRoomPollVote,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql, gte, count, avg, inArray } from "drizzle-orm";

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
  getClubMessages(clubId: number): Promise<(ClubMessage & { user: User })[]>;
  createClubMessage(data: InsertClubMessage): Promise<ClubMessage>;
  getClubEvents(clubId: number): Promise<ClubEvent[]>;
  createClubEvent(data: InsertClubEvent): Promise<ClubEvent>;
  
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
  
  // Coach Portal Methods
  getCoachByUserId(userId: string): Promise<Coach | undefined>;
  getCoach(id: number): Promise<Coach | undefined>;
  createCoach(data: InsertCoach): Promise<Coach>;
  updateCoach(id: number, data: Partial<Coach>): Promise<Coach | undefined>;
  
  getCoachClients(coachId: number): Promise<(CoachClient & { clientUser: User | null })[]>;
  getCoachClient(id: number): Promise<CoachClient | undefined>;
  createCoachClient(data: InsertCoachClient): Promise<CoachClient>;
  updateCoachClient(id: number, data: Partial<CoachClient>): Promise<CoachClient | undefined>;
  getCoachClientByToken(token: string): Promise<CoachClient | undefined>;
  
  getCoachPackages(coachId: number): Promise<CoachPackage[]>;
  createCoachPackage(data: InsertCoachPackage): Promise<CoachPackage>;
  updateCoachPackage(id: number, data: Partial<CoachPackage>): Promise<CoachPackage | undefined>;
  
  getCoachSessions(coachId: number): Promise<CoachSession[]>;
  getClientSessions(clientId: number): Promise<CoachSession[]>;
  createCoachSession(data: InsertCoachSession): Promise<CoachSession>;
  updateCoachSession(id: number, data: Partial<CoachSession>): Promise<CoachSession | undefined>;
  
  getClientMilestones(clientId: number): Promise<ClientMilestone[]>;
  createClientMilestone(data: InsertClientMilestone): Promise<ClientMilestone>;
  updateClientMilestone(id: number, data: Partial<ClientMilestone>): Promise<ClientMilestone | undefined>;
  
  getClientAssignments(clientId: number): Promise<ClientAssignment[]>;
  createClientAssignment(data: InsertClientAssignment): Promise<ClientAssignment>;
  updateClientAssignment(id: number, data: Partial<ClientAssignment>): Promise<ClientAssignment | undefined>;
  
  getCoachPlaybooks(coachId: number): Promise<CoachPlaybook[]>;
  createCoachPlaybook(data: InsertCoachPlaybook): Promise<CoachPlaybook>;
  updateCoachPlaybook(id: number, data: Partial<CoachPlaybook>): Promise<CoachPlaybook | undefined>;
  
  getCoachAnalytics(coachId: number): Promise<CoachAnalytics[]>;
  createCoachAnalytics(data: InsertCoachAnalytics): Promise<CoachAnalytics>;
  
  // Personality & Compatibility Methods
  getUserBirthData(userId: string): Promise<UserBirthData | undefined>;
  upsertUserBirthData(userId: string, data: Partial<InsertUserBirthData>): Promise<UserBirthData>;
  
  getUserAstroProfile(userId: string): Promise<UserAstroProfile | undefined>;
  upsertUserAstroProfile(userId: string, data: Partial<InsertUserAstroProfile>): Promise<UserAstroProfile>;
  
  getUserHumanDesign(userId: string): Promise<UserHumanDesign | undefined>;
  upsertUserHumanDesign(userId: string, data: Partial<InsertUserHumanDesign>): Promise<UserHumanDesign>;
  
  getUserPersonalityDimensions(userId: string): Promise<UserPersonalityDimension[]>;
  upsertUserPersonalityDimension(userId: string, framework: string, data: Partial<InsertUserPersonalityDimension>): Promise<UserPersonalityDimension>;
  
  getCompatibilityScore(userAId: string, userBId: string): Promise<UserCompatibilityScore | undefined>;
  upsertCompatibilityScore(data: InsertUserCompatibilityScore): Promise<UserCompatibilityScore>;
  getTopCompatibleUsers(userId: string, limit?: number): Promise<(UserCompatibilityScore & { user: User })[]>;
  getUsersWithCompleteProfiles(excludeUserId: string, limit?: number): Promise<User[]>;

  getUserEnneagramProfile(userId: string): Promise<any | undefined>;
  upsertUserEnneagramProfile(userId: string, data: any): Promise<any>;
  getCompatibilityResult(userAId: string, userBId: string): Promise<any | undefined>;
  saveCompatibilityResult(data: any): Promise<any>;
  
  // Cosmic Events Methods
  getEvents(city?: string, category?: string, limit?: number): Promise<CosmicEvent[]>;
  getEvent(id: number): Promise<CosmicEvent | undefined>;
  getEventByExternalId(externalId: string): Promise<CosmicEvent | undefined>;
  createEvent(data: InsertCosmicEvent): Promise<CosmicEvent>;
  
  getUserEventPreferences(userId: string): Promise<UserEventPreferences | undefined>;
  upsertUserEventPreferences(userId: string, data: Partial<InsertUserEventPreferences>): Promise<UserEventPreferences>;
  
  getUserEventRsvps(userId: string): Promise<(UserEventRsvp & { event: CosmicEvent })[]>;
  getEventRsvps(eventId: number): Promise<(UserEventRsvp & { user: User })[]>;
  createEventRsvp(data: InsertUserEventRsvp): Promise<UserEventRsvp>;
  deleteEventRsvp(userId: string, eventId: number): Promise<void>;
  hasUserRsvped(userId: string, eventId: number): Promise<boolean>;
  
  getEventAttendeeMatches(eventId: number, userId: string): Promise<(EventAttendeeMatch & { user: User })[]>;
  createEventAttendeeMatch(data: InsertEventAttendeeMatch): Promise<EventAttendeeMatch>;
  getVisibleAttendeesForEvent(eventId: number, forUserId: string): Promise<User[]>;
  
  // User Discovery Methods
  getTrendingUsers(limit?: number): Promise<User[]>;
  getSuggestedUsers(userId: string, limit?: number): Promise<(User & { suggestion: { reason: string } })[]>;
  
  // Direct Message Methods
  getDmThreads(userId: string): Promise<(DmThread & { otherUser: User; lastMessage?: string; lastMessageAt?: Date; unreadCount: number })[]>;
  getOrCreateDmThread(userId1: string, userId2: string): Promise<DmThread>;
  getDmMessages(threadId: number): Promise<(DmMessage & { sender: User })[]>;
  createDmMessage(data: InsertDmMessage): Promise<DmMessage>;
  markDmMessagesRead(threadId: number, userId: string): Promise<void>;
  
  // Notification Methods
  getNotifications(userId: string, limit?: number): Promise<(Notification & { actor?: User })[]>;
  createNotification(data: InsertNotification): Promise<Notification>;
  markNotificationRead(notificationId: number): Promise<void>;
  markAllNotificationsRead(userId: string): Promise<void>;
  
  // Watch Together Methods
  createWatchRoom(data: InsertWatchRoom): Promise<WatchRoom>;
  getWatchRoom(id: number): Promise<WatchRoom | undefined>;
  getWatchRoomByCode(roomCode: string): Promise<WatchRoom | undefined>;
  updateWatchRoom(id: number, data: Partial<WatchRoom>): Promise<WatchRoom | undefined>;
  getUserActiveWatchRoom(userId: string): Promise<WatchRoom | undefined>;
  
  addWatchRoomParticipant(data: InsertWatchRoomParticipant): Promise<WatchRoomParticipant>;
  getWatchRoomParticipants(roomId: number): Promise<(WatchRoomParticipant & { user: User })[]>;
  updateWatchRoomParticipant(id: number, data: Partial<WatchRoomParticipant>): Promise<WatchRoomParticipant | undefined>;
  
  createWatchRoomReaction(data: InsertWatchRoomReaction): Promise<WatchRoomReaction>;
  getWatchRoomReactions(roomId: number, limit?: number): Promise<(WatchRoomReaction & { user: User })[]>;
  
  createWatchRoomPoll(data: InsertWatchRoomPoll): Promise<WatchRoomPoll>;
  getWatchRoomPolls(roomId: number): Promise<WatchRoomPoll[]>;
  updateWatchRoomPoll(id: number, data: Partial<WatchRoomPoll>): Promise<WatchRoomPoll | undefined>;
  
  createWatchRoomPollVote(data: InsertWatchRoomPollVote): Promise<WatchRoomPollVote>;
  getWatchRoomPollVotes(pollId: number): Promise<(WatchRoomPollVote & { user: User })[]>;
  hasUserVotedOnPoll(pollId: number, userId: string): Promise<boolean>;
  
  // Watch Together Events Methods
  getPublicWatchEvents(limit?: number): Promise<(WatchRoom & { host: User })[]>;
  getUpcomingWatchEvents(userId: string, limit?: number): Promise<(WatchRoom & { host: User })[]>;
  rsvpToWatchEvent(roomId: number, userId: string): Promise<WatchRoomParticipant>;
  cancelWatchEventRsvp(roomId: number, userId: string): Promise<void>;
  hasUserRsvpedToWatchEvent(roomId: number, userId: string): Promise<boolean>;
  isRoomParticipant(roomId: number, userId: string): Promise<boolean>;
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
      .where(inArray(users.id, userIds));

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

  async getClubMessages(clubId: number): Promise<(ClubMessage & { user: User })[]> {
    const result = await db.select()
      .from(clubMessages)
      .innerJoin(users, eq(clubMessages.userId, users.id))
      .where(eq(clubMessages.clubId, clubId))
      .orderBy(desc(clubMessages.createdAt))
      .limit(100);
    
    return result.map(r => ({ ...r.club_messages, user: r.users })).reverse();
  }

  async createClubMessage(data: InsertClubMessage): Promise<ClubMessage> {
    const [message] = await db.insert(clubMessages).values(data).returning();
    return message;
  }

  async getClubEvents(clubId: number): Promise<ClubEvent[]> {
    return db.select()
      .from(clubEvents)
      .where(eq(clubEvents.clubId, clubId))
      .orderBy(desc(clubEvents.startTime));
  }

  async createClubEvent(data: InsertClubEvent): Promise<ClubEvent> {
    const [event] = await db.insert(clubEvents).values(data).returning();
    return event;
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

  // ==========================================
  // COACH PORTAL METHODS
  // ==========================================

  async getCoachByUserId(userId: string): Promise<Coach | undefined> {
    const [coach] = await db.select()
      .from(coaches)
      .where(eq(coaches.userId, userId));
    return coach;
  }

  async getCoach(id: number): Promise<Coach | undefined> {
    const [coach] = await db.select()
      .from(coaches)
      .where(eq(coaches.id, id));
    return coach;
  }

  async createCoach(data: InsertCoach): Promise<Coach> {
    const [coach] = await db.insert(coaches).values(data).returning();
    return coach;
  }

  async updateCoach(id: number, data: Partial<Coach>): Promise<Coach | undefined> {
    const [coach] = await db.update(coaches)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(coaches.id, id))
      .returning();
    return coach;
  }

  async getCoachClients(coachId: number): Promise<(CoachClient & { clientUser: User | null })[]> {
    const results = await db.select({
      client: coachClients,
      user: users,
    })
      .from(coachClients)
      .leftJoin(users, eq(coachClients.clientUserId, users.id))
      .where(eq(coachClients.coachId, coachId))
      .orderBy(desc(coachClients.createdAt));
    
    return results.map(r => ({
      ...r.client,
      clientUser: r.user,
    }));
  }

  async getCoachClient(id: number): Promise<CoachClient | undefined> {
    const [client] = await db.select()
      .from(coachClients)
      .where(eq(coachClients.id, id));
    return client;
  }

  async createCoachClient(data: InsertCoachClient): Promise<CoachClient> {
    const [client] = await db.insert(coachClients).values(data).returning();
    return client;
  }

  async updateCoachClient(id: number, data: Partial<CoachClient>): Promise<CoachClient | undefined> {
    const [client] = await db.update(coachClients)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(coachClients.id, id))
      .returning();
    return client;
  }

  async getCoachClientByToken(token: string): Promise<CoachClient | undefined> {
    const [client] = await db.select()
      .from(coachClients)
      .where(eq(coachClients.inviteToken, token));
    return client;
  }

  async getCoachPackages(coachId: number): Promise<CoachPackage[]> {
    return db.select()
      .from(coachPackages)
      .where(eq(coachPackages.coachId, coachId))
      .orderBy(coachPackages.price);
  }

  async createCoachPackage(data: InsertCoachPackage): Promise<CoachPackage> {
    const [pkg] = await db.insert(coachPackages).values(data).returning();
    return pkg;
  }

  async updateCoachPackage(id: number, data: Partial<CoachPackage>): Promise<CoachPackage | undefined> {
    const [pkg] = await db.update(coachPackages)
      .set(data)
      .where(eq(coachPackages.id, id))
      .returning();
    return pkg;
  }

  async getCoachSessions(coachId: number): Promise<CoachSession[]> {
    return db.select()
      .from(coachSessions)
      .where(eq(coachSessions.coachId, coachId))
      .orderBy(desc(coachSessions.scheduledAt));
  }

  async getClientSessions(clientId: number): Promise<CoachSession[]> {
    return db.select()
      .from(coachSessions)
      .where(eq(coachSessions.clientId, clientId))
      .orderBy(desc(coachSessions.scheduledAt));
  }

  async createCoachSession(data: InsertCoachSession): Promise<CoachSession> {
    const [session] = await db.insert(coachSessions).values(data).returning();
    return session;
  }

  async updateCoachSession(id: number, data: Partial<CoachSession>): Promise<CoachSession | undefined> {
    const [session] = await db.update(coachSessions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(coachSessions.id, id))
      .returning();
    return session;
  }

  async getClientMilestones(clientId: number): Promise<ClientMilestone[]> {
    return db.select()
      .from(clientMilestones)
      .where(eq(clientMilestones.clientId, clientId))
      .orderBy(clientMilestones.dueDate);
  }

  async createClientMilestone(data: InsertClientMilestone): Promise<ClientMilestone> {
    const [milestone] = await db.insert(clientMilestones).values(data).returning();
    return milestone;
  }

  async updateClientMilestone(id: number, data: Partial<ClientMilestone>): Promise<ClientMilestone | undefined> {
    const [milestone] = await db.update(clientMilestones)
      .set(data)
      .where(eq(clientMilestones.id, id))
      .returning();
    return milestone;
  }

  async getClientAssignments(clientId: number): Promise<ClientAssignment[]> {
    return db.select()
      .from(clientAssignments)
      .where(eq(clientAssignments.clientId, clientId))
      .orderBy(clientAssignments.dueDate);
  }

  async createClientAssignment(data: InsertClientAssignment): Promise<ClientAssignment> {
    const [assignment] = await db.insert(clientAssignments).values(data).returning();
    return assignment;
  }

  async updateClientAssignment(id: number, data: Partial<ClientAssignment>): Promise<ClientAssignment | undefined> {
    const [assignment] = await db.update(clientAssignments)
      .set(data)
      .where(eq(clientAssignments.id, id))
      .returning();
    return assignment;
  }

  async getCoachPlaybooks(coachId: number): Promise<CoachPlaybook[]> {
    return db.select()
      .from(coachPlaybooks)
      .where(eq(coachPlaybooks.coachId, coachId))
      .orderBy(desc(coachPlaybooks.usageCount));
  }

  async createCoachPlaybook(data: InsertCoachPlaybook): Promise<CoachPlaybook> {
    const [playbook] = await db.insert(coachPlaybooks).values(data).returning();
    return playbook;
  }

  async updateCoachPlaybook(id: number, data: Partial<CoachPlaybook>): Promise<CoachPlaybook | undefined> {
    const [playbook] = await db.update(coachPlaybooks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(coachPlaybooks.id, id))
      .returning();
    return playbook;
  }

  async getCoachAnalytics(coachId: number): Promise<CoachAnalytics[]> {
    return db.select()
      .from(coachAnalytics)
      .where(eq(coachAnalytics.coachId, coachId))
      .orderBy(desc(coachAnalytics.periodStart));
  }

  async createCoachAnalytics(data: InsertCoachAnalytics): Promise<CoachAnalytics> {
    const [analytics] = await db.insert(coachAnalytics).values(data).returning();
    return analytics;
  }

  // ===== PERSONALITY & COMPATIBILITY METHODS =====
  
  async getUserBirthData(userId: string): Promise<UserBirthData | undefined> {
    const [data] = await db.select().from(userBirthData).where(eq(userBirthData.userId, userId));
    return data;
  }

  async upsertUserBirthData(userId: string, data: Partial<InsertUserBirthData>): Promise<UserBirthData> {
    const [result] = await db
      .insert(userBirthData)
      .values({ ...data, userId })
      .onConflictDoUpdate({
        target: userBirthData.userId,
        set: { ...data, updatedAt: new Date() },
      })
      .returning();
    return result;
  }

  async getUserAstroProfile(userId: string): Promise<UserAstroProfile | undefined> {
    const [profile] = await db.select().from(userAstroProfiles).where(eq(userAstroProfiles.userId, userId));
    return profile;
  }

  async upsertUserAstroProfile(userId: string, data: Partial<InsertUserAstroProfile>): Promise<UserAstroProfile> {
    const [result] = await db
      .insert(userAstroProfiles)
      .values({ ...data, userId, lastCalculatedAt: new Date() })
      .onConflictDoUpdate({
        target: userAstroProfiles.userId,
        set: { ...data, lastCalculatedAt: new Date() },
      })
      .returning();
    return result;
  }

  async getUserHumanDesign(userId: string): Promise<UserHumanDesign | undefined> {
    const [design] = await db.select().from(userHumanDesign).where(eq(userHumanDesign.userId, userId));
    return design;
  }

  async upsertUserHumanDesign(userId: string, data: Partial<InsertUserHumanDesign>): Promise<UserHumanDesign> {
    const [result] = await db
      .insert(userHumanDesign)
      .values({ ...data, userId, lastCalculatedAt: new Date() })
      .onConflictDoUpdate({
        target: userHumanDesign.userId,
        set: { ...data, lastCalculatedAt: new Date() },
      })
      .returning();
    return result;
  }

  async getUserPersonalityDimensions(userId: string): Promise<UserPersonalityDimension[]> {
    return db.select().from(userPersonalityDimensions).where(eq(userPersonalityDimensions.userId, userId));
  }

  async upsertUserPersonalityDimension(userId: string, framework: string, data: Partial<InsertUserPersonalityDimension>): Promise<UserPersonalityDimension> {
    const existing = await db.select()
      .from(userPersonalityDimensions)
      .where(and(eq(userPersonalityDimensions.userId, userId), eq(userPersonalityDimensions.framework, framework)));
    
    if (existing.length > 0) {
      const [result] = await db.update(userPersonalityDimensions)
        .set({ ...data, lastUpdatedAt: new Date() })
        .where(and(eq(userPersonalityDimensions.userId, userId), eq(userPersonalityDimensions.framework, framework)))
        .returning();
      return result;
    } else {
      const [result] = await db.insert(userPersonalityDimensions)
        .values({ ...data, userId, framework })
        .returning();
      return result;
    }
  }

  async getCompatibilityScore(userAId: string, userBId: string): Promise<UserCompatibilityScore | undefined> {
    const [score] = await db.select()
      .from(userCompatibilityScores)
      .where(
        or(
          and(eq(userCompatibilityScores.userAId, userAId), eq(userCompatibilityScores.userBId, userBId)),
          and(eq(userCompatibilityScores.userAId, userBId), eq(userCompatibilityScores.userBId, userAId))
        )
      );
    return score;
  }

  async upsertCompatibilityScore(data: InsertUserCompatibilityScore): Promise<UserCompatibilityScore> {
    const existing = await this.getCompatibilityScore(data.userAId, data.userBId);
    
    if (existing) {
      const [result] = await db.update(userCompatibilityScores)
        .set({ ...data, lastCalculatedAt: new Date() })
        .where(eq(userCompatibilityScores.id, existing.id))
        .returning();
      return result;
    } else {
      const [result] = await db.insert(userCompatibilityScores)
        .values(data)
        .returning();
      return result;
    }
  }

  async getTopCompatibleUsers(userId: string, limit: number = 10): Promise<(UserCompatibilityScore & { user: User })[]> {
    const scores = await db.select()
      .from(userCompatibilityScores)
      .where(or(eq(userCompatibilityScores.userAId, userId), eq(userCompatibilityScores.userBId, userId)))
      .orderBy(desc(userCompatibilityScores.overallScore))
      .limit(limit);
    
    const results: (UserCompatibilityScore & { user: User })[] = [];
    for (const score of scores) {
      const otherUserId = score.userAId === userId ? score.userBId : score.userAId;
      const user = await this.getUser(otherUserId);
      if (user) {
        results.push({ ...score, user });
      }
    }
    return results;
  }

  async getUsersWithCompleteProfiles(excludeUserId: string, limit: number = 50): Promise<User[]> {
    return db.select()
      .from(users)
      .where(and(eq(users.profileComplete, true), sql`${users.id} != ${excludeUserId}`))
      .orderBy(desc(users.lastActive))
      .limit(limit);
  }

  async getUserEnneagramProfile(userId: string): Promise<any | undefined> {
    const [profile] = await db.select().from(userEnneagramProfiles).where(eq(userEnneagramProfiles.userId, userId));
    return profile;
  }

  async upsertUserEnneagramProfile(userId: string, data: any): Promise<any> {
    const [result] = await db
      .insert(userEnneagramProfiles)
      .values({ ...data, userId })
      .onConflictDoUpdate({
        target: userEnneagramProfiles.userId,
        set: { ...data },
      })
      .returning();
    return result;
  }

  async getCompatibilityResult(userAId: string, userBId: string): Promise<any | undefined> {
    const [result] = await db.select()
      .from(compatibilityResults)
      .where(
        or(
          and(eq(compatibilityResults.userAId, userAId), eq(compatibilityResults.userBId, userBId)),
          and(eq(compatibilityResults.userAId, userBId), eq(compatibilityResults.userBId, userAId))
        )
      );
    return result;
  }

  async saveCompatibilityResult(data: any): Promise<any> {
    const existing = await this.getCompatibilityResult(data.userAId, data.userBId);
    if (existing) {
      const [result] = await db.update(compatibilityResults)
        .set({ ...data, lastCalculatedAt: new Date() })
        .where(eq(compatibilityResults.id, existing.id))
        .returning();
      return result;
    }
    const [result] = await db.insert(compatibilityResults)
      .values(data)
      .returning();
    return result;
  }

  // ===== COSMIC EVENTS METHODS =====
  
  async getEvents(city?: string, category?: string, limit: number = 50): Promise<CosmicEvent[]> {
    let query = db.select().from(cosmicEvents);
    
    const conditions = [];
    if (city) conditions.push(eq(cosmicEvents.city, city));
    if (category) conditions.push(eq(cosmicEvents.category, category));
    
    if (conditions.length > 0) {
      return db.select().from(cosmicEvents)
        .where(and(...conditions))
        .orderBy(cosmicEvents.startDate)
        .limit(limit);
    }
    
    return db.select().from(cosmicEvents)
      .orderBy(cosmicEvents.startDate)
      .limit(limit);
  }

  async getEvent(id: number): Promise<CosmicEvent | undefined> {
    const [event] = await db.select().from(cosmicEvents).where(eq(cosmicEvents.id, id));
    return event;
  }

  async getEventByExternalId(externalId: string): Promise<CosmicEvent | undefined> {
    const [event] = await db.select().from(cosmicEvents).where(eq(cosmicEvents.externalId, externalId));
    return event;
  }

  async createEvent(data: InsertCosmicEvent): Promise<CosmicEvent> {
    const [event] = await db.insert(cosmicEvents).values(data).returning();
    return event;
  }

  async getUserEventPreferences(userId: string): Promise<UserEventPreferences | undefined> {
    const [prefs] = await db.select().from(userEventPreferences).where(eq(userEventPreferences.userId, userId));
    return prefs;
  }

  async upsertUserEventPreferences(userId: string, data: Partial<InsertUserEventPreferences>): Promise<UserEventPreferences> {
    const [result] = await db
      .insert(userEventPreferences)
      .values({ ...data, userId })
      .onConflictDoUpdate({
        target: userEventPreferences.userId,
        set: { ...data, updatedAt: new Date() },
      })
      .returning();
    return result;
  }

  async getUserEventRsvps(userId: string): Promise<(UserEventRsvp & { event: CosmicEvent })[]> {
    const rsvps = await db.select().from(userEventRsvps).where(eq(userEventRsvps.userId, userId));
    const results: (UserEventRsvp & { event: CosmicEvent })[] = [];
    
    for (const rsvp of rsvps) {
      const event = await this.getEvent(rsvp.eventId);
      if (event) {
        results.push({ ...rsvp, event });
      }
    }
    return results;
  }

  async getEventRsvps(eventId: number): Promise<(UserEventRsvp & { user: User })[]> {
    const rsvps = await db.select().from(userEventRsvps).where(eq(userEventRsvps.eventId, eventId));
    const results: (UserEventRsvp & { user: User })[] = [];
    
    for (const rsvp of rsvps) {
      const user = await this.getUser(rsvp.userId);
      if (user) {
        results.push({ ...rsvp, user });
      }
    }
    return results;
  }

  async createEventRsvp(data: InsertUserEventRsvp): Promise<UserEventRsvp> {
    const [rsvp] = await db.insert(userEventRsvps).values(data).returning();
    return rsvp;
  }

  async deleteEventRsvp(userId: string, eventId: number): Promise<void> {
    await db.delete(userEventRsvps)
      .where(and(eq(userEventRsvps.userId, userId), eq(userEventRsvps.eventId, eventId)));
  }

  async hasUserRsvped(userId: string, eventId: number): Promise<boolean> {
    const [rsvp] = await db.select()
      .from(userEventRsvps)
      .where(and(eq(userEventRsvps.userId, userId), eq(userEventRsvps.eventId, eventId)));
    return !!rsvp;
  }

  async getEventAttendeeMatches(eventId: number, userId: string): Promise<(EventAttendeeMatch & { user: User })[]> {
    const matches = await db.select()
      .from(eventAttendeeMatches)
      .where(
        and(
          eq(eventAttendeeMatches.eventId, eventId),
          or(eq(eventAttendeeMatches.userAId, userId), eq(eventAttendeeMatches.userBId, userId)),
          eq(eventAttendeeMatches.bothVisible, true)
        )
      )
      .orderBy(desc(eventAttendeeMatches.compatibilityScore));
    
    const results: (EventAttendeeMatch & { user: User })[] = [];
    for (const match of matches) {
      const otherUserId = match.userAId === userId ? match.userBId : match.userAId;
      const user = await this.getUser(otherUserId);
      if (user) {
        results.push({ ...match, user });
      }
    }
    return results;
  }

  async createEventAttendeeMatch(data: InsertEventAttendeeMatch): Promise<EventAttendeeMatch> {
    const [match] = await db.insert(eventAttendeeMatches).values(data).returning();
    return match;
  }

  async getVisibleAttendeesForEvent(eventId: number, forUserId: string): Promise<User[]> {
    const rsvps = await this.getEventRsvps(eventId);
    const visibleUsers: User[] = [];
    
    for (const rsvp of rsvps) {
      if (rsvp.userId === forUserId) continue;
      
      const prefs = await this.getUserEventPreferences(rsvp.userId);
      if (prefs?.shareEventInterest) {
        visibleUsers.push(rsvp.user);
      }
    }
    return visibleUsers;
  }

  async getTrendingUsers(limit: number = 20): Promise<User[]> {
    // Get users with high activity - sorted by recent activity, level, and scores
    const trendingUsers = await db.select()
      .from(users)
      .where(gte(users.level, 1))
      .orderBy(desc(users.level), desc(users.totalXp), desc(users.highestScore))
      .limit(limit);
    
    return trendingUsers;
  }

  async getSuggestedUsers(userId: string, limit: number = 20): Promise<(User & { suggestion: { reason: string } })[]> {
    // Get user's current following to exclude
    const followingList = await this.getFollowing(userId);
    const followingIds = new Set(followingList.map(f => f.id));
    
    // Get user for context
    const currentUser = await this.getUser(userId);
    if (!currentUser) return [];

    const suggestions: (User & { suggestion: { reason: string } })[] = [];

    // Get users at similar level
    const similarLevel = await db.select()
      .from(users)
      .where(
        and(
          gte(users.level, Math.max(1, (currentUser.level || 1) - 5)),
          sql`${users.level} <= ${(currentUser.level || 1) + 5}`,
          sql`${users.id} != ${userId}`
        )
      )
      .orderBy(desc(users.totalXp))
      .limit(10);
    
    for (const u of similarLevel) {
      if (!followingIds.has(u.id) && suggestions.length < limit) {
        suggestions.push({ ...u, suggestion: { reason: "similar_level" } });
      }
    }

    // Get trending users not already in suggestions
    const suggestedIds = new Set(suggestions.map(s => s.id));
    const trending = await db.select()
      .from(users)
      .where(sql`${users.id} != ${userId}`)
      .orderBy(desc(users.level), desc(users.highestScore))
      .limit(20);
    
    for (const u of trending) {
      if (!followingIds.has(u.id) && !suggestedIds.has(u.id) && suggestions.length < limit) {
        suggestions.push({ ...u, suggestion: { reason: "trending" } });
      }
    }

    // Get new members
    const newMembers = await db.select()
      .from(users)
      .where(sql`${users.id} != ${userId}`)
      .orderBy(desc(users.createdAt))
      .limit(10);
    
    for (const u of newMembers) {
      if (!followingIds.has(u.id) && !suggestedIds.has(u.id) && suggestions.length < limit) {
        suggestions.push({ ...u, suggestion: { reason: "new_member" } });
      }
    }

    return suggestions.slice(0, limit);
  }

  // Direct Message Methods
  async getDmThreads(userId: string): Promise<(DmThread & { otherUser: User; lastMessage?: string; lastMessageAt?: Date; unreadCount: number })[]> {
    const threads = await db.select()
      .from(dmThreads)
      .where(or(
        eq(dmThreads.participant1Id, userId),
        eq(dmThreads.participant2Id, userId)
      ))
      .orderBy(desc(dmThreads.lastMessageAt));
    
    const results: (DmThread & { otherUser: User; lastMessage?: string; lastMessageAt?: Date; unreadCount: number })[] = [];
    
    for (const thread of threads) {
      const otherUserId = thread.participant1Id === userId ? thread.participant2Id : thread.participant1Id;
      const otherUser = await this.getUser(otherUserId);
      if (!otherUser) continue;
      
      // Get last message
      const lastMsg = await db.select()
        .from(dmMessages)
        .where(eq(dmMessages.threadId, thread.id))
        .orderBy(desc(dmMessages.createdAt))
        .limit(1);
      
      // Count unread messages
      const unreadResult = await db.select({ count: count() })
        .from(dmMessages)
        .where(and(
          eq(dmMessages.threadId, thread.id),
          sql`${dmMessages.senderId} != ${userId}`,
          eq(dmMessages.isRead, false)
        ));
      
      results.push({
        ...thread,
        otherUser,
        lastMessage: lastMsg[0]?.content,
        lastMessageAt: lastMsg[0]?.createdAt ?? undefined,
        unreadCount: unreadResult[0]?.count || 0,
      });
    }
    
    return results;
  }

  async getOrCreateDmThread(userId1: string, userId2: string): Promise<DmThread> {
    // Check for existing thread
    const existing = await db.select()
      .from(dmThreads)
      .where(or(
        and(eq(dmThreads.participant1Id, userId1), eq(dmThreads.participant2Id, userId2)),
        and(eq(dmThreads.participant1Id, userId2), eq(dmThreads.participant2Id, userId1))
      ))
      .limit(1);
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    // Create new thread
    const [thread] = await db.insert(dmThreads)
      .values({
        participant1Id: userId1,
        participant2Id: userId2,
      })
      .returning();
    
    return thread;
  }

  async getDmMessages(threadId: number): Promise<(DmMessage & { sender: User })[]> {
    const messages = await db.select()
      .from(dmMessages)
      .where(eq(dmMessages.threadId, threadId))
      .orderBy(dmMessages.createdAt);
    
    const results: (DmMessage & { sender: User })[] = [];
    for (const msg of messages) {
      const sender = await this.getUser(msg.senderId);
      if (sender) {
        results.push({ ...msg, sender });
      }
    }
    return results;
  }

  async createDmMessage(data: InsertDmMessage): Promise<DmMessage> {
    const [message] = await db.insert(dmMessages).values(data).returning();
    
    // Update thread's lastMessageAt
    await db.update(dmThreads)
      .set({ lastMessageAt: new Date() })
      .where(eq(dmThreads.id, data.threadId));
    
    return message;
  }

  async markDmMessagesRead(threadId: number, userId: string): Promise<void> {
    await db.update(dmMessages)
      .set({ isRead: true })
      .where(and(
        eq(dmMessages.threadId, threadId),
        sql`${dmMessages.senderId} != ${userId}`
      ));
  }

  async getNotifications(userId: string, limit: number = 50): Promise<(Notification & { actor?: User })[]> {
    const notifs = await db.select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
    
    const results: (Notification & { actor?: User })[] = [];
    for (const n of notifs) {
      let actor: User | undefined;
      if (n.actorId) {
        actor = await this.getUser(n.actorId);
      }
      results.push({ ...n, actor });
    }
    return results;
  }

  async createNotification(data: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(data).returning();
    return notification;
  }

  async markNotificationRead(notificationId: number): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId));
  }

  async markAllNotificationsRead(userId: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  }

  // ============================================
  // RIZZ BATTLES / DUEL METHODS
  // ============================================

  async getActiveDuels(): Promise<any[]> {
    const duels = await db.select()
      .from(rizzDuels)
      .where(or(
        eq(rizzDuels.status, "active"),
        eq(rizzDuels.status, "matched"),
        eq(rizzDuels.status, "countdown")
      ))
      .orderBy(desc(rizzDuels.createdAt))
      .limit(20);
    
    const results: any[] = [];
    for (const duel of duels) {
      const player1 = await this.getUser(duel.player1Id);
      const player2 = duel.player2Id ? await this.getUser(duel.player2Id) : null;
      results.push({ ...duel, player1, player2 });
    }
    return results;
  }

  async getUserDuels(userId: string): Promise<any[]> {
    const duels = await db.select()
      .from(rizzDuels)
      .where(or(
        eq(rizzDuels.player1Id, userId),
        eq(rizzDuels.player2Id, userId)
      ))
      .orderBy(desc(rizzDuels.createdAt))
      .limit(20);
    
    const results: any[] = [];
    for (const duel of duels) {
      const player1 = await this.getUser(duel.player1Id);
      const player2 = duel.player2Id ? await this.getUser(duel.player2Id) : null;
      results.push({ ...duel, player1, player2 });
    }
    return results;
  }

  async getDuelStats(userId: string): Promise<{ totalDuels: number; wins: number; losses: number; winRate: number; currentStreak: number }> {
    const allDuels = await db.select()
      .from(rizzDuels)
      .where(and(
        eq(rizzDuels.status, "completed"),
        or(eq(rizzDuels.player1Id, userId), eq(rizzDuels.player2Id, userId))
      ));
    
    const wins = allDuels.filter(d => d.winnerId === userId).length;
    const losses = allDuels.length - wins;
    const winRate = allDuels.length > 0 ? Math.round((wins / allDuels.length) * 100) : 0;
    
    return {
      totalDuels: allDuels.length,
      wins,
      losses,
      winRate,
      currentStreak: 0,
    };
  }

  async getDuelLeaderboard(): Promise<any[]> {
    const duels = await db.select()
      .from(rizzDuels)
      .where(eq(rizzDuels.status, "completed"));
    
    const winCounts: Record<string, number> = {};
    for (const duel of duels) {
      if (duel.winnerId) {
        winCounts[duel.winnerId] = (winCounts[duel.winnerId] || 0) + 1;
      }
    }
    
    const sortedUsers = Object.entries(winCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    
    const results: any[] = [];
    for (const [usrId, wins] of sortedUsers) {
      const usr = await this.getUser(usrId);
      if (usr) {
        results.push({ ...usr, duelWins: wins });
      }
    }
    return results;
  }

  async findWaitingDuel(matchType: string, stakes: number, excludeUserId: string): Promise<any | null> {
    const waiting = await db.select()
      .from(rizzDuels)
      .where(and(
        eq(rizzDuels.status, "waiting"),
        eq(rizzDuels.matchType, matchType),
        eq(rizzDuels.stakes, stakes),
        sql`${rizzDuels.player1Id} != ${excludeUserId}`
      ))
      .orderBy(rizzDuels.createdAt)
      .limit(1);
    
    return waiting.length > 0 ? waiting[0] : null;
  }

  async createDuel(data: { player1Id: string; matchType: string; stakes: number }): Promise<any> {
    const [duel] = await db.insert(rizzDuels)
      .values({
        player1Id: data.player1Id,
        matchType: data.matchType,
        stakes: data.stakes,
        status: "waiting",
      })
      .returning();
    return duel;
  }

  async matchDuel(duelId: number, player2Id: string): Promise<any> {
    const [duel] = await db.update(rizzDuels)
      .set({
        player2Id,
        status: "matched",
      })
      .where(eq(rizzDuels.id, duelId))
      .returning();
    return duel;
  }

  async cancelDuelSearch(userId: string): Promise<void> {
    await db.update(rizzDuels)
      .set({ status: "cancelled" })
      .where(and(
        eq(rizzDuels.player1Id, userId),
        eq(rizzDuels.status, "waiting")
      ));
  }

  async setDuelReady(duelId: number, userId: string): Promise<any> {
    const [existing] = await db.select().from(rizzDuels).where(eq(rizzDuels.id, duelId));
    if (!existing) throw new Error("Duel not found");
    
    const updates: any = {};
    if (existing.player1Id === userId) {
      updates.player1Ready = true;
    } else if (existing.player2Id === userId) {
      updates.player2Ready = true;
    }
    
    const [duel] = await db.update(rizzDuels)
      .set(updates)
      .where(eq(rizzDuels.id, duelId))
      .returning();
    return duel;
  }

  async startDuel(duelId: number): Promise<any> {
    const [duel] = await db.update(rizzDuels)
      .set({
        status: "active",
        currentRound: 1,
        matchStartedAt: new Date(),
      })
      .where(eq(rizzDuels.id, duelId))
      .returning();
    
    await db.insert(duelRounds).values({
      duelId,
      roundNumber: 1,
      prompt: "Introduce yourself to someone you find attractive at a coffee shop.",
      status: "active",
      startedAt: new Date(),
    });
    
    return duel;
  }

  async submitDuelResponse(duelId: number, usrId: string, response: string, roundNumber: number): Promise<any> {
    const [duel] = await db.select().from(rizzDuels).where(eq(rizzDuels.id, duelId));
    if (!duel) throw new Error("Duel not found");
    
    const [round] = await db.select()
      .from(duelRounds)
      .where(and(eq(duelRounds.duelId, duelId), eq(duelRounds.roundNumber, roundNumber)));
    
    if (!round) throw new Error("Round not found");
    
    const updates: any = {};
    if (duel.player1Id === usrId) {
      updates.player1Response = response;
    } else if (duel.player2Id === usrId) {
      updates.player2Response = response;
    }
    
    const [updatedRound] = await db.update(duelRounds)
      .set(updates)
      .where(eq(duelRounds.id, round.id))
      .returning();
    
    return updatedRound;
  }

  async scoreDuelRound(roundId: number, player1Score: number, player2Score: number): Promise<void> {
    const [round] = await db.select().from(duelRounds).where(eq(duelRounds.id, roundId));
    if (!round) return;
    
    const [duel] = await db.select().from(rizzDuels).where(eq(rizzDuels.id, round.duelId));
    const winnerId = player1Score > player2Score ? duel?.player1Id : player1Score < player2Score ? duel?.player2Id : null;
    
    await db.update(duelRounds)
      .set({
        player1Score,
        player2Score,
        winnerId,
        status: "completed",
        completedAt: new Date(),
      })
      .where(eq(duelRounds.id, roundId));
  }

  async addSpectator(duelId: number, userId: string): Promise<void> {
    await db.insert(duelSpectators).values({ duelId, userId });
    
    const count = await db.select({ count: sql`count(*)` })
      .from(duelSpectators)
      .where(eq(duelSpectators.duelId, duelId));
    
    await db.update(rizzDuels)
      .set({ spectatorCount: Number(count[0]?.count || 0) })
      .where(eq(rizzDuels.id, duelId));
  }

  async voteDuel(duelId: number, voterId: string, votedForId: string, roundNumber?: number): Promise<void> {
    await db.insert(duelVotes).values({
      duelId,
      voterId,
      votedForId,
      roundNumber,
    });
    
    const [duel] = await db.select().from(rizzDuels).where(eq(rizzDuels.id, duelId));
    if (!duel) return;
    
    const votes = await db.select().from(duelVotes).where(eq(duelVotes.duelId, duelId));
    const p1Votes = votes.filter(v => v.votedForId === duel.player1Id).length;
    const p2Votes = votes.filter(v => v.votedForId === duel.player2Id).length;
    
    await db.update(rizzDuels)
      .set({ votesPlayer1: p1Votes, votesPlayer2: p2Votes })
      .where(eq(rizzDuels.id, duelId));
  }

  // =================== WEEKLY CHALLENGES ===================
  
  async getWeeklyChallenges(status?: string): Promise<WeeklyChallenge[]> {
    if (status) {
      return db.select().from(weeklyChallenges).where(eq(weeklyChallenges.status, status)).orderBy(desc(weeklyChallenges.startDate));
    }
    return db.select().from(weeklyChallenges).orderBy(desc(weeklyChallenges.startDate));
  }

  async getActiveWeeklyChallenge(): Promise<WeeklyChallenge | undefined> {
    const [challenge] = await db.select().from(weeklyChallenges)
      .where(eq(weeklyChallenges.status, 'active'))
      .limit(1);
    return challenge;
  }

  async getWeeklyChallenge(id: number): Promise<WeeklyChallenge | undefined> {
    const [challenge] = await db.select().from(weeklyChallenges).where(eq(weeklyChallenges.id, id));
    return challenge;
  }

  async createWeeklyChallenge(data: InsertWeeklyChallenge): Promise<WeeklyChallenge> {
    const [challenge] = await db.insert(weeklyChallenges).values(data).returning();
    return challenge;
  }

  async joinWeeklyChallenge(challengeId: number, userId: string): Promise<WeeklyChallengeParticipant> {
    const existing = await db.select().from(weeklyChallengeParticipants)
      .where(and(
        eq(weeklyChallengeParticipants.challengeId, challengeId),
        eq(weeklyChallengeParticipants.userId, userId)
      ));
    if (existing.length > 0) return existing[0];
    
    const [participant] = await db.insert(weeklyChallengeParticipants)
      .values({ challengeId, userId })
      .returning();
    return participant;
  }

  async getWeeklyChallengeLeaderboard(challengeId: number, limit = 50): Promise<(WeeklyChallengeParticipant & { user: User })[]> {
    const participants = await db.select()
      .from(weeklyChallengeParticipants)
      .where(eq(weeklyChallengeParticipants.challengeId, challengeId))
      .orderBy(desc(weeklyChallengeParticipants.progress))
      .limit(limit);
    
    const results: (WeeklyChallengeParticipant & { user: User })[] = [];
    for (const p of participants) {
      const user = await this.getUser(p.userId);
      if (user) results.push({ ...p, user });
    }
    return results;
  }

  async updateChallengeProgress(challengeId: number, userId: string, progress: number): Promise<void> {
    await db.update(weeklyChallengeParticipants)
      .set({ progress })
      .where(and(
        eq(weeklyChallengeParticipants.challengeId, challengeId),
        eq(weeklyChallengeParticipants.userId, userId)
      ));
  }

  async getUserChallengeParticipation(userId: string): Promise<(WeeklyChallengeParticipant & { challenge: WeeklyChallenge })[]> {
    const participations = await db.select().from(weeklyChallengeParticipants)
      .where(eq(weeklyChallengeParticipants.userId, userId));
    
    const results: (WeeklyChallengeParticipant & { challenge: WeeklyChallenge })[] = [];
    for (const p of participations) {
      const challenge = await this.getWeeklyChallenge(p.challengeId);
      if (challenge) results.push({ ...p, challenge });
    }
    return results;
  }

  // =================== RIZZ MOMENTS ===================
  
  async createRizzMoment(data: InsertRizzMoment): Promise<RizzMoment> {
    const [moment] = await db.insert(rizzMoments).values(data).returning();
    return moment;
  }

  async getRizzMoments(limit = 50): Promise<(RizzMoment & { user: User })[]> {
    const moments = await db.select().from(rizzMoments)
      .where(eq(rizzMoments.isPublic, true))
      .orderBy(desc(rizzMoments.createdAt))
      .limit(limit);
    
    const results: (RizzMoment & { user: User })[] = [];
    for (const m of moments) {
      const user = await this.getUser(m.userId);
      if (user) results.push({ ...m, user });
    }
    return results;
  }

  async getUserMoments(userId: string): Promise<RizzMoment[]> {
    return db.select().from(rizzMoments)
      .where(eq(rizzMoments.userId, userId))
      .orderBy(desc(rizzMoments.createdAt));
  }

  async incrementMomentViews(momentId: number): Promise<void> {
    await db.update(rizzMoments)
      .set({ viewCount: sql`${rizzMoments.viewCount} + 1` })
      .where(eq(rizzMoments.id, momentId));
  }

  async incrementMomentShares(momentId: number): Promise<void> {
    await db.update(rizzMoments)
      .set({ shareCount: sql`${rizzMoments.shareCount} + 1` })
      .where(eq(rizzMoments.id, momentId));
  }

  // =================== MENTORSHIP ===================
  
  async getMentorProfiles(limit = 50): Promise<(MentorProfile & { user: User })[]> {
    const profiles = await db.select().from(mentorProfiles)
      .where(eq(mentorProfiles.isAcceptingMentees, true))
      .orderBy(desc(mentorProfiles.rating))
      .limit(limit);
    
    const results: (MentorProfile & { user: User })[] = [];
    for (const p of profiles) {
      const user = await this.getUser(p.userId);
      if (user) results.push({ ...p, user });
    }
    return results;
  }

  async getMentorProfile(userId: string): Promise<MentorProfile | undefined> {
    const [profile] = await db.select().from(mentorProfiles)
      .where(eq(mentorProfiles.userId, userId));
    return profile;
  }

  async createMentorProfile(data: InsertMentorProfile): Promise<MentorProfile> {
    const [profile] = await db.insert(mentorProfiles).values(data).returning();
    return profile;
  }

  async updateMentorProfile(userId: string, data: Partial<MentorProfile>): Promise<MentorProfile | undefined> {
    const [profile] = await db.update(mentorProfiles)
      .set(data)
      .where(eq(mentorProfiles.userId, userId))
      .returning();
    return profile;
  }

  async createMentorship(data: InsertMentorship): Promise<Mentorship> {
    const [mentorship] = await db.insert(mentorships).values(data).returning();
    return mentorship;
  }

  async getUserMentorships(userId: string): Promise<Mentorship[]> {
    return db.select().from(mentorships)
      .where(eq(mentorships.menteeId, userId))
      .orderBy(desc(mentorships.createdAt));
  }

  async getMentorMentees(mentorProfileId: number): Promise<(Mentorship & { mentee: User })[]> {
    const matches = await db.select().from(mentorships)
      .where(eq(mentorships.mentorId, mentorProfileId));
    
    const results: (Mentorship & { mentee: User })[] = [];
    for (const m of matches) {
      const mentee = await this.getUser(m.menteeId);
      if (mentee) results.push({ ...m, mentee });
    }
    return results;
  }

  // =================== POWER-UPS & AURAS ===================

  async getPowerUps(): Promise<PowerUp[]> {
    return db.select().from(powerUps).orderBy(powerUps.name);
  }

  async getPowerUp(id: number): Promise<PowerUp | undefined> {
    const [powerUp] = await db.select().from(powerUps).where(eq(powerUps.id, id));
    return powerUp;
  }

  async getUserPowerUps(userId: string): Promise<any[]> {
    const items = await db.select()
      .from(userPowerUps)
      .where(eq(userPowerUps.userId, userId));
    
    const results = [];
    for (const item of items) {
      const powerUp = await this.getPowerUp(item.powerUpId);
      if (powerUp) results.push({ ...item, powerUp });
    }
    return results;
  }

  async purchasePowerUp(userId: string, powerUpId: number): Promise<void> {
    const powerUp = await this.getPowerUp(powerUpId);
    if (!powerUp) throw new Error("Power-up not found");
    
    const user = await this.getUser(userId);
    if (!user) throw new Error("User not found");
    if ((user.ap || 0) < (powerUp.apCost || 0)) throw new Error("Insufficient AP");
    
    await db.update(users)
      .set({ ap: sql`${users.ap} - ${powerUp.apCost || 0}` })
      .where(eq(users.id, userId));
    
    const existing = await db.select().from(userInventory)
      .where(and(eq(userInventory.userId, userId), eq(userInventory.itemCode, powerUp.code), eq(userInventory.itemType, "power_up")));
    
    if (existing.length > 0) {
      await db.update(userInventory)
        .set({ quantity: sql`${userInventory.quantity} + 1` })
        .where(eq(userInventory.id, existing[0].id));
    } else {
      await db.insert(userInventory).values({ userId, itemType: "power_up", itemCode: powerUp.code, quantity: 1 });
    }
  }

  async usePowerUp(userId: string, powerUpId: number): Promise<void> {
    const powerUp = await this.getPowerUp(powerUpId);
    if (!powerUp) throw new Error("Power-up not found");

    const existing = await db.select().from(userInventory)
      .where(and(eq(userInventory.userId, userId), eq(userInventory.itemCode, powerUp.code), eq(userInventory.itemType, "power_up")));
    
    if (existing.length === 0 || (existing[0].quantity || 0) < 1) {
      throw new Error("You don't have this power-up");
    }
    
    await db.update(userInventory)
      .set({ 
        quantity: sql`${userInventory.quantity} - 1`,
      })
      .where(eq(userInventory.id, existing[0].id));
  }

  async getAuras(): Promise<Aura[]> {
    return db.select().from(auras).orderBy(auras.name);
  }

  async getAura(id: number): Promise<Aura | undefined> {
    const [aura] = await db.select().from(auras).where(eq(auras.id, id));
    return aura;
  }

  async getUserAuras(userId: string): Promise<(UserAura & { aura: Aura })[]> {
    const items = await db.select()
      .from(userAuras)
      .where(eq(userAuras.userId, userId));
    
    const results: (UserAura & { aura: Aura })[] = [];
    for (const item of items) {
      const aura = await this.getAura(item.auraId);
      if (aura) results.push({ ...item, aura });
    }
    return results;
  }

  async getUserActiveAura(userId: string): Promise<(UserAura & { aura: Aura }) | undefined> {
    const [item] = await db.select()
      .from(userAuras)
      .where(and(eq(userAuras.userId, userId), eq(userAuras.isEquipped, true)));
    
    if (!item) return undefined;
    const aura = await this.getAura(item.auraId);
    if (!aura) return undefined;
    return { ...item, aura };
  }

  async purchaseAura(userId: string, auraId: number): Promise<void> {
    const aura = await this.getAura(auraId);
    if (!aura) throw new Error("Aura not found");
    
    const user = await this.getUser(userId);
    if (!user) throw new Error("User not found");
    if ((user.ap || 0) < (aura.apCost || 0)) throw new Error("Insufficient AP");
    
    const existing = await db.select().from(userAuras)
      .where(and(eq(userAuras.userId, userId), eq(userAuras.auraId, auraId)));
    if (existing.length > 0) throw new Error("You already own this aura");
    
    await db.update(users)
      .set({ ap: sql`${users.ap} - ${aura.apCost || 0}` })
      .where(eq(users.id, userId));
    
    await db.insert(userAuras).values({ userId, auraId, isEquipped: false });
  }

  async equipAura(userId: string, auraId: number): Promise<void> {
    await db.update(userAuras)
      .set({ isEquipped: false })
      .where(eq(userAuras.userId, userId));
    
    await db.update(userAuras)
      .set({ isEquipped: true })
      .where(and(eq(userAuras.userId, userId), eq(userAuras.auraId, auraId)));
    
    const aura = await this.getAura(auraId);
    if (aura) {
      await db.update(users)
        .set({ equippedAura: aura.name })
        .where(eq(users.id, userId));
    }
  }

  async unequipAura(userId: string): Promise<void> {
    await db.update(userAuras)
      .set({ isEquipped: false })
      .where(eq(userAuras.userId, userId));
    
    await db.update(users)
      .set({ equippedAura: null })
      .where(eq(users.id, userId));
  }

  // ============================================
  // LIVE SPEED DATING METHODS
  // ============================================

  async getSpeedDatePreferences(userId: string): Promise<any | null> {
    const [prefs] = await db.select().from(speedDatePreferences).where(eq(speedDatePreferences.userId, userId));
    return prefs || null;
  }

  async upsertSpeedDatePreferences(userId: string, data: any): Promise<any> {
    const existing = await this.getSpeedDatePreferences(userId);
    if (existing) {
      const [updated] = await db.update(speedDatePreferences)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(speedDatePreferences.userId, userId))
        .returning();
      return updated;
    }
    const [created] = await db.insert(speedDatePreferences)
      .values({ userId, ...data })
      .returning();
    return created;
  }

  async getSpeedDateStats(userId: string): Promise<any | null> {
    const [stats] = await db.select().from(speedDateStats).where(eq(speedDateStats.userId, userId));
    return stats || null;
  }

  async findWaitingSpeedDateSession(userId: string): Promise<any | null> {
    const [session] = await db.select()
      .from(speedDateSessions)
      .where(and(
        eq(speedDateSessions.user1Id, userId),
        eq(speedDateSessions.status, "waiting")
      ));
    return session || null;
  }

  async findMatchableSpeedDateSession(excludeUserId: string): Promise<any | null> {
    const [session] = await db.select()
      .from(speedDateSessions)
      .where(and(
        eq(speedDateSessions.status, "waiting"),
        eq(speedDateSessions.sessionType, "live"),
        sql`${speedDateSessions.user1Id} != ${excludeUserId}`
      ))
      .orderBy(speedDateSessions.createdAt)
      .limit(1);
    return session || null;
  }

  async getAllWaitingSpeedDateUsers(excludeUserId: string): Promise<string[]> {
    const sessions = await db.select({ userId: speedDateSessions.user1Id })
      .from(speedDateSessions)
      .where(and(
        eq(speedDateSessions.status, "waiting"),
        eq(speedDateSessions.sessionType, "live"),
        sql`${speedDateSessions.user1Id} != ${excludeUserId}`
      ));
    return sessions.map(s => s.userId);
  }

  async createSpeedDateSession(data: any): Promise<any> {
    const [session] = await db.insert(speedDateSessions)
      .values(data)
      .returning();
    return session;
  }

  async matchSpeedDateSession(sessionId: number, user2Id: string, compatibilityScore?: number): Promise<any> {
    const [session] = await db.update(speedDateSessions)
      .set({ 
        user2Id, 
        status: "matched", 
        matchedAt: new Date(),
        ...(compatibilityScore !== undefined && { compatibilityScore })
      })
      .where(eq(speedDateSessions.id, sessionId))
      .returning();
    return session;
  }

  async cancelSpeedDateSession(userId: string): Promise<void> {
    await db.update(speedDateSessions)
      .set({ status: "cancelled" })
      .where(and(
        eq(speedDateSessions.user1Id, userId),
        eq(speedDateSessions.status, "waiting")
      ));
  }

  async getSpeedDateSession(sessionId: number): Promise<any | null> {
    const [session] = await db.select().from(speedDateSessions).where(eq(speedDateSessions.id, sessionId));
    if (!session) return null;
    const user1 = await this.getUser(session.user1Id);
    const user2 = session.user2Id ? await this.getUser(session.user2Id) : null;
    return { ...session, user1, user2 };
  }

  async startSpeedDateSession(sessionId: number): Promise<any> {
    const [session] = await db.update(speedDateSessions)
      .set({ status: "live", startedAt: new Date() })
      .where(eq(speedDateSessions.id, sessionId))
      .returning();
    return session;
  }

  async endSpeedDateSession(sessionId: number): Promise<any> {
    const [session] = await db.update(speedDateSessions)
      .set({ status: "feedback", endedAt: new Date() })
      .where(eq(speedDateSessions.id, sessionId))
      .returning();
    
    // Award live exposure XP through the xpEconomy system
    // Uses awardLiveExposureXp which applies proper caps and level calculations
    if (session && session.sessionType === "live") {
      const { awardLiveExposureXp } = await import("./engine/xpEconomy");
      
      if (session.user1Id) {
        await awardLiveExposureXp(session.user1Id, "speed_date_participation");
      }
      
      if (session.user2Id) {
        await awardLiveExposureXp(session.user2Id, "speed_date_participation");
      }
    }
    
    return session;
  }

  async heartSpeedDateSession(sessionId: number, userId: string, hearted: boolean): Promise<any> {
    const [session] = await db.select().from(speedDateSessions).where(eq(speedDateSessions.id, sessionId));
    if (!session) throw new Error("Session not found");

    const updates: any = {};
    if (session.user1Id === userId) {
      updates.user1Hearted = hearted;
    } else if (session.user2Id === userId) {
      updates.user2Hearted = hearted;
    }

    const [updated] = await db.update(speedDateSessions)
      .set(updates)
      .where(eq(speedDateSessions.id, sessionId))
      .returning();

    if (updated.user1Hearted && updated.user2Hearted && !updated.mutualMatch) {
      await db.update(speedDateSessions)
        .set({ mutualMatch: true })
        .where(eq(speedDateSessions.id, sessionId));

      await db.insert(speedDateConnections).values({
        sessionId,
        user1Id: updated.user1Id,
        user2Id: updated.user2Id!,
        status: "connected",
      });
    }

    return updated;
  }

  async createSpeedDateFeedback(data: any): Promise<any> {
    const [feedback] = await db.insert(speedDateFeedback).values(data).returning();
    return feedback;
  }

  async getSpeedDatePrompts(category?: string, limit: number = 5): Promise<any[]> {
    if (category) {
      return db.select().from(speedDatePrompts)
        .where(eq(speedDatePrompts.category, category))
        .limit(limit);
    }
    return db.select().from(speedDatePrompts).limit(limit);
  }

  async getRandomSpeedDatePrompt(category?: string, excludeIds: number[] = []): Promise<any | null> {
    let query = db.select().from(speedDatePrompts);
    if (category) {
      query = query.where(eq(speedDatePrompts.category, category)) as any;
    }
    const prompts = await query;
    const filtered = prompts.filter(p => !excludeIds.includes(p.id));
    if (filtered.length === 0) return null;
    return filtered[Math.floor(Math.random() * filtered.length)];
  }

  async getUserSpeedDateConnections(userId: string): Promise<any[]> {
    const connections = await db.select()
      .from(speedDateConnections)
      .where(or(
        eq(speedDateConnections.user1Id, userId),
        eq(speedDateConnections.user2Id, userId)
      ))
      .orderBy(desc(speedDateConnections.createdAt));

    const results: any[] = [];
    for (const conn of connections) {
      const otherUserId = conn.user1Id === userId ? conn.user2Id : conn.user1Id;
      const otherUser = await this.getUser(otherUserId);
      results.push({ ...conn, otherUser });
    }
    return results;
  }

  async getUserSpeedDateHistory(userId: string, limit: number = 20): Promise<any[]> {
    const sessions = await db.select()
      .from(speedDateSessions)
      .where(or(
        eq(speedDateSessions.user1Id, userId),
        eq(speedDateSessions.user2Id, userId)
      ))
      .orderBy(desc(speedDateSessions.createdAt))
      .limit(limit);

    const results: any[] = [];
    for (const session of sessions) {
      const otherUserId = session.user1Id === userId ? session.user2Id : session.user1Id;
      const otherUser = otherUserId ? await this.getUser(otherUserId) : null;
      results.push({ ...session, otherUser });
    }
    return results;
  }

  async getSpeedDateEvents(status: string = "upcoming"): Promise<any[]> {
    return db.select()
      .from(speedDateEvents)
      .where(eq(speedDateEvents.status, status))
      .orderBy(speedDateEvents.startTime);
  }

  async getSpeedDateEvent(eventId: number): Promise<any | null> {
    const [event] = await db.select().from(speedDateEvents).where(eq(speedDateEvents.id, eventId));
    if (!event) return null;
    const host = event.hostId ? await this.getUser(event.hostId) : null;
    return { ...event, host };
  }

  async registerForSpeedDateEvent(eventId: number, userId: string, data: any): Promise<any> {
    const checkInCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const [reg] = await db.insert(speedDateEventRegistrations)
      .values({ eventId, userId, checkInCode, ...data })
      .returning();
    
    await db.update(speedDateEvents)
      .set({ currentParticipants: sql`${speedDateEvents.currentParticipants} + 1` })
      .where(eq(speedDateEvents.id, eventId));
    
    return reg;
  }

  async checkInToSpeedDateEvent(eventId: number, userId: string, code: string): Promise<any> {
    const [reg] = await db.select()
      .from(speedDateEventRegistrations)
      .where(and(
        eq(speedDateEventRegistrations.eventId, eventId),
        eq(speedDateEventRegistrations.userId, userId)
      ));

    if (!reg) throw new Error("Registration not found");
    if (reg.checkInCode !== code) throw new Error("Invalid check-in code");

    const [updated] = await db.update(speedDateEventRegistrations)
      .set({ status: "checked_in", checkedInAt: new Date() })
      .where(eq(speedDateEventRegistrations.id, reg.id))
      .returning();

    return updated;
  }

  async getUserSpeedDateBoosts(userId: string): Promise<any[]> {
    return db.select()
      .from(speedDateBoosts)
      .where(and(
        eq(speedDateBoosts.userId, userId),
        or(
          sql`${speedDateBoosts.expiresAt} IS NULL`,
          sql`${speedDateBoosts.expiresAt} > NOW()`
        )
      ));
  }

  async useSpeedDateBoost(userId: string, boostType: string, sessionId?: number): Promise<any> {
    const [boost] = await db.select()
      .from(speedDateBoosts)
      .where(and(
        eq(speedDateBoosts.userId, userId),
        eq(speedDateBoosts.boostType, boostType),
        sql`${speedDateBoosts.quantity} > 0`
      ));

    if (!boost) throw new Error("No boost available");

    if ((boost.quantity ?? 0) > 1) {
      await db.update(speedDateBoosts)
        .set({ quantity: sql`${speedDateBoosts.quantity} - 1` })
        .where(eq(speedDateBoosts.id, boost.id));
    } else {
      await db.delete(speedDateBoosts).where(eq(speedDateBoosts.id, boost.id));
    }

    if (boostType === "extend_time" && sessionId) {
      await db.update(speedDateSessions)
        .set({ extendedDuration: sql`${speedDateSessions.extendedDuration} + 120` })
        .where(eq(speedDateSessions.id, sessionId));
    }

    return { success: true, boostType };
  }

  async getSpeedDateLeaderboard(): Promise<any[]> {
    const stats = await db.select()
      .from(speedDateStats)
      .orderBy(desc(speedDateStats.totalConnections))
      .limit(20);

    const results: any[] = [];
    for (const stat of stats) {
      const user = await this.getUser(stat.userId);
      if (user) results.push({ ...stat, user });
    }
    return results;
  }

  async getSpeedDateSuccessStories(): Promise<any[]> {
    const connections = await db.select()
      .from(speedDateConnections)
      .where(and(
        eq(speedDateConnections.isSuccessStory, true),
        eq(speedDateConnections.successStoryApproved, true)
      ))
      .orderBy(desc(speedDateConnections.createdAt))
      .limit(10);

    const results: any[] = [];
    for (const conn of connections) {
      const user1 = await this.getUser(conn.user1Id);
      const user2 = await this.getUser(conn.user2Id);
      results.push({ ...conn, user1, user2 });
    }
    return results;
  }

  // ==========================================
  // COSMIC & DIVINATION METHODS
  // ==========================================

  // Tarot Readings
  async createTarotReading(data: InsertTarotReading): Promise<TarotReading> {
    const [reading] = await db.insert(tarotReadings).values(data).returning();
    return reading;
  }

  async getTarotReadings(userId: string, limit: number = 20): Promise<TarotReading[]> {
    return db.select()
      .from(tarotReadings)
      .where(eq(tarotReadings.userId, userId))
      .orderBy(desc(tarotReadings.createdAt))
      .limit(limit);
  }

  async getTarotReading(id: number): Promise<TarotReading | undefined> {
    const [reading] = await db.select().from(tarotReadings).where(eq(tarotReadings.id, id));
    return reading;
  }

  async saveTarotReading(id: number): Promise<TarotReading | undefined> {
    const [reading] = await db.update(tarotReadings)
      .set({ isSaved: true })
      .where(eq(tarotReadings.id, id))
      .returning();
    return reading;
  }

  // Daily Card of the Day
  async createDailyCard(data: InsertDailyCard): Promise<DailyCard> {
    const [card] = await db.insert(dailyCards).values(data).returning();
    return card;
  }

  async getTodaysDailyCard(userId: string): Promise<DailyCard | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [card] = await db.select()
      .from(dailyCards)
      .where(and(
        eq(dailyCards.userId, userId),
        gte(dailyCards.drawnAt, today),
        sql`${dailyCards.drawnAt} < ${tomorrow}`
      ));
    return card;
  }

  async getDailyCardHistory(userId: string, limit: number = 30): Promise<DailyCard[]> {
    return db.select()
      .from(dailyCards)
      .where(eq(dailyCards.userId, userId))
      .orderBy(desc(dailyCards.drawnAt))
      .limit(limit);
  }

  // Palm Readings
  async createPalmReading(data: InsertPalmReading): Promise<PalmReading> {
    const [reading] = await db.insert(palmReadings).values(data).returning();
    return reading;
  }

  async getPalmReadings(userId: string): Promise<PalmReading[]> {
    return db.select()
      .from(palmReadings)
      .where(eq(palmReadings.userId, userId))
      .orderBy(desc(palmReadings.createdAt));
  }

  async getPalmReading(id: number): Promise<PalmReading | undefined> {
    const [reading] = await db.select().from(palmReadings).where(eq(palmReadings.id, id));
    return reading;
  }

  // I Ching Readings
  async createIChingReading(data: InsertIChingReading): Promise<IChingReading> {
    const [reading] = await db.insert(iChingReadings).values(data).returning();
    return reading;
  }

  async getIChingReadings(userId: string, limit: number = 20): Promise<IChingReading[]> {
    return db.select()
      .from(iChingReadings)
      .where(eq(iChingReadings.userId, userId))
      .orderBy(desc(iChingReadings.createdAt))
      .limit(limit);
  }

  async getIChingReading(id: number): Promise<IChingReading | undefined> {
    const [reading] = await db.select().from(iChingReadings).where(eq(iChingReadings.id, id));
    return reading;
  }

  // Love Card Readings
  async createLoveCardReading(data: InsertLoveCardReading): Promise<LoveCardReading> {
    const [reading] = await db.insert(loveCardReadings).values(data).returning();
    return reading;
  }

  async getLoveCardReadings(userId: string, limit: number = 20): Promise<LoveCardReading[]> {
    return db.select()
      .from(loveCardReadings)
      .where(eq(loveCardReadings.userId, userId))
      .orderBy(desc(loveCardReadings.createdAt))
      .limit(limit);
  }

  async getLoveCardReading(id: number): Promise<LoveCardReading | undefined> {
    const [reading] = await db.select().from(loveCardReadings).where(eq(loveCardReadings.id, id));
    return reading;
  }

  // Astrocartography Reports
  async createAstrocartographyReport(data: InsertAstrocartographyReport): Promise<AstrocartographyReport> {
    const [report] = await db.insert(astrocartographyReports).values(data).returning();
    return report;
  }

  async getAstrocartographyReport(userId: string): Promise<AstrocartographyReport | undefined> {
    const [report] = await db.select()
      .from(astrocartographyReports)
      .where(eq(astrocartographyReports.userId, userId))
      .orderBy(desc(astrocartographyReports.generatedAt))
      .limit(1);
    return report;
  }

  // Alternate Horoscopes (Multi-tradition)
  async upsertAlternateHoroscope(userId: string, tradition: string, data: Partial<InsertAlternateHoroscope>): Promise<AlternateHoroscope> {
    const existing = await db.select()
      .from(alternateHoroscopes)
      .where(and(
        eq(alternateHoroscopes.userId, userId),
        eq(alternateHoroscopes.tradition, tradition)
      ));

    if (existing.length > 0) {
      const [updated] = await db.update(alternateHoroscopes)
        .set({ ...data, calculatedAt: new Date() })
        .where(eq(alternateHoroscopes.id, existing[0].id))
        .returning();
      return updated;
    }

    const [created] = await db.insert(alternateHoroscopes)
      .values({ userId, tradition, sign: data.sign || '', ...data })
      .returning();
    return created;
  }

  async getAlternateHoroscopes(userId: string): Promise<AlternateHoroscope[]> {
    return db.select()
      .from(alternateHoroscopes)
      .where(eq(alternateHoroscopes.userId, userId));
  }

  async getAlternateHoroscope(userId: string, tradition: string): Promise<AlternateHoroscope | undefined> {
    const [horoscope] = await db.select()
      .from(alternateHoroscopes)
      .where(and(
        eq(alternateHoroscopes.userId, userId),
        eq(alternateHoroscopes.tradition, tradition)
      ));
    return horoscope;
  }

  // Daily Cosmic Guidance
  async createDailyCosmicGuidance(data: InsertDailyCosmicGuidance): Promise<DailyCosmicGuidance> {
    const [guidance] = await db.insert(dailyCosmicGuidance).values(data).returning();
    return guidance;
  }

  async getTodaysDailyCosmicGuidance(userId: string): Promise<DailyCosmicGuidance | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [guidance] = await db.select()
      .from(dailyCosmicGuidance)
      .where(and(
        eq(dailyCosmicGuidance.userId, userId),
        gte(dailyCosmicGuidance.date, today),
        sql`${dailyCosmicGuidance.date} < ${tomorrow}`
      ));
    return guidance;
  }

  async markDailyCosmicGuidanceViewed(id: number): Promise<void> {
    await db.update(dailyCosmicGuidance)
      .set({ viewed: true })
      .where(eq(dailyCosmicGuidance.id, id));
  }

  // Biorhythm Readings
  async createBiorhythmReading(data: InsertBiorhythmReading): Promise<BiorhythmReading> {
    const [reading] = await db.insert(biorhythmReadings).values(data).returning();
    return reading;
  }

  async getTodaysBiorhythm(userId: string): Promise<BiorhythmReading | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [reading] = await db.select()
      .from(biorhythmReadings)
      .where(and(
        eq(biorhythmReadings.userId, userId),
        gte(biorhythmReadings.date, today),
        sql`${biorhythmReadings.date} < ${tomorrow}`
      ));
    return reading;
  }

  async getBiorhythmHistory(userId: string, days: number = 30): Promise<BiorhythmReading[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return db.select()
      .from(biorhythmReadings)
      .where(and(
        eq(biorhythmReadings.userId, userId),
        gte(biorhythmReadings.date, startDate)
      ))
      .orderBy(biorhythmReadings.date);
  }

  // Luck Indicators
  async createLuckIndicator(data: InsertLuckIndicator): Promise<LuckIndicator> {
    const [indicator] = await db.insert(luckIndicators).values(data).returning();
    return indicator;
  }

  async getTodaysLuckIndicator(userId: string): Promise<LuckIndicator | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [indicator] = await db.select()
      .from(luckIndicators)
      .where(and(
        eq(luckIndicators.userId, userId),
        gte(luckIndicators.date, today),
        sql`${luckIndicators.date} < ${tomorrow}`
      ));
    return indicator;
  }

  // Crystals
  async getCrystals(): Promise<Crystal[]> {
    return db.select().from(crystals);
  }

  async getCrystal(id: number): Promise<Crystal | undefined> {
    const [crystal] = await db.select().from(crystals).where(eq(crystals.id, id));
    return crystal;
  }

  async createCrystal(data: InsertCrystal): Promise<Crystal> {
    const [crystal] = await db.insert(crystals).values(data).returning();
    return crystal;
  }

  async getUserCrystals(userId: string): Promise<(UserCrystal & { crystal: Crystal })[]> {
    const result = await db.select()
      .from(userCrystals)
      .innerJoin(crystals, eq(userCrystals.crystalId, crystals.id))
      .where(eq(userCrystals.userId, userId));
    
    return result.map(r => ({ ...r.user_crystals, crystal: r.crystals }));
  }

  async addUserCrystal(data: InsertUserCrystal): Promise<UserCrystal> {
    const [userCrystal] = await db.insert(userCrystals).values(data).returning();
    return userCrystal;
  }

  async removeUserCrystal(userId: string, crystalId: number): Promise<void> {
    await db.delete(userCrystals)
      .where(and(
        eq(userCrystals.userId, userId),
        eq(userCrystals.crystalId, crystalId)
      ));
  }

  // Affirmations
  async getAffirmations(category?: string): Promise<Affirmation[]> {
    if (category) {
      return db.select().from(affirmations).where(eq(affirmations.category, category));
    }
    return db.select().from(affirmations);
  }

  async getAffirmation(id: number): Promise<Affirmation | undefined> {
    const [affirmation] = await db.select().from(affirmations).where(eq(affirmations.id, id));
    return affirmation;
  }

  async createAffirmation(data: InsertAffirmation): Promise<Affirmation> {
    const [affirmation] = await db.insert(affirmations).values(data).returning();
    return affirmation;
  }

  async getUserAffirmations(userId: string): Promise<(UserAffirmation & { affirmation: Affirmation })[]> {
    const result = await db.select()
      .from(userAffirmations)
      .innerJoin(affirmations, eq(userAffirmations.affirmationId, affirmations.id))
      .where(eq(userAffirmations.userId, userId));
    
    return result.map(r => ({ ...r.user_affirmations, affirmation: r.affirmations }));
  }

  async saveUserAffirmation(data: InsertUserAffirmation): Promise<UserAffirmation> {
    const [userAffirmation] = await db.insert(userAffirmations).values(data).returning();
    return userAffirmation;
  }

  async useUserAffirmation(userId: string, affirmationId: number): Promise<void> {
    await db.update(userAffirmations)
      .set({ 
        timesUsed: sql`${userAffirmations.timesUsed} + 1`,
        lastUsedAt: new Date()
      })
      .where(and(
        eq(userAffirmations.userId, userId),
        eq(userAffirmations.affirmationId, affirmationId)
      ));
  }

  async removeUserAffirmation(userId: string, affirmationId: number): Promise<void> {
    await db.delete(userAffirmations)
      .where(and(
        eq(userAffirmations.userId, userId),
        eq(userAffirmations.affirmationId, affirmationId)
      ));
  }

  // Rituals
  async getRituals(category?: string): Promise<Ritual[]> {
    if (category) {
      return db.select().from(rituals).where(eq(rituals.category, category));
    }
    return db.select().from(rituals);
  }

  async getRitual(id: number): Promise<Ritual | undefined> {
    const [ritual] = await db.select().from(rituals).where(eq(rituals.id, id));
    return ritual;
  }

  async createRitual(data: InsertRitual): Promise<Ritual> {
    const [ritual] = await db.insert(rituals).values(data).returning();
    return ritual;
  }

  async getUserRituals(userId: string): Promise<(UserRitual & { ritual: Ritual })[]> {
    const result = await db.select()
      .from(userRituals)
      .innerJoin(rituals, eq(userRituals.ritualId, rituals.id))
      .where(eq(userRituals.userId, userId))
      .orderBy(desc(userRituals.completedAt));
    
    return result.map(r => ({ ...r.user_rituals, ritual: r.rituals }));
  }

  async completeRitual(data: InsertUserRitual): Promise<UserRitual> {
    const [userRitual] = await db.insert(userRituals).values(data).returning();
    return userRitual;
  }

  // Archetypes
  async getArchetypes(): Promise<Archetype[]> {
    return db.select().from(archetypes);
  }

  async getArchetype(id: number): Promise<Archetype | undefined> {
    const [archetype] = await db.select().from(archetypes).where(eq(archetypes.id, id));
    return archetype;
  }

  async createArchetype(data: InsertArchetype): Promise<Archetype> {
    const [archetype] = await db.insert(archetypes).values(data).returning();
    return archetype;
  }

  async getUserArchetypes(userId: string): Promise<(UserArchetype & { archetype: Archetype })[]> {
    const result = await db.select()
      .from(userArchetypes)
      .innerJoin(archetypes, eq(userArchetypes.archetypeId, archetypes.id))
      .where(eq(userArchetypes.userId, userId));
    
    return result.map(r => ({ ...r.user_archetypes, archetype: r.archetypes }));
  }

  async addUserArchetype(data: InsertUserArchetype): Promise<UserArchetype> {
    const [userArchetype] = await db.insert(userArchetypes).values(data).returning();
    return userArchetype;
  }

  async updateUserArchetype(userId: string, archetypeId: number, data: Partial<InsertUserArchetype>): Promise<UserArchetype | undefined> {
    const [updated] = await db.update(userArchetypes)
      .set(data)
      .where(and(
        eq(userArchetypes.userId, userId),
        eq(userArchetypes.archetypeId, archetypeId)
      ))
      .returning();
    return updated;
  }

  // Moon Events
  async getMoonEvents(limit: number = 30): Promise<MoonEvent[]> {
    return db.select()
      .from(moonEvents)
      .orderBy(moonEvents.date)
      .limit(limit);
  }

  async getUpcomingMoonEvents(days: number = 30): Promise<MoonEvent[]> {
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + days);
    
    return db.select()
      .from(moonEvents)
      .where(and(
        gte(moonEvents.date, now),
        sql`${moonEvents.date} <= ${future}`
      ))
      .orderBy(moonEvents.date);
  }

  async createMoonEvent(data: InsertMoonEvent): Promise<MoonEvent> {
    const [event] = await db.insert(moonEvents).values(data).returning();
    return event;
  }

  // Retrogrades
  async getRetrogrades(): Promise<Retrograde[]> {
    return db.select().from(retrogrades).orderBy(retrogrades.startDate);
  }

  async getActiveRetrogrades(): Promise<Retrograde[]> {
    const now = new Date();
    return db.select()
      .from(retrogrades)
      .where(and(
        sql`${retrogrades.startDate} <= ${now}`,
        sql`${retrogrades.endDate} >= ${now}`
      ));
  }

  async createRetrograde(data: InsertRetrograde): Promise<Retrograde> {
    const [retrograde] = await db.insert(retrogrades).values(data).returning();
    return retrograde;
  }

  // Cosmic Achievements
  async getCosmicAchievements(category?: string): Promise<CosmicAchievement[]> {
    if (category) {
      return db.select().from(cosmicAchievements).where(eq(cosmicAchievements.category, category));
    }
    return db.select().from(cosmicAchievements);
  }

  async getUserCosmicAchievements(userId: string): Promise<(UserCosmicAchievement & { achievement: CosmicAchievement })[]> {
    const result = await db.select()
      .from(userCosmicAchievements)
      .innerJoin(cosmicAchievements, eq(userCosmicAchievements.achievementId, cosmicAchievements.id))
      .where(eq(userCosmicAchievements.userId, userId));
    
    return result.map(r => ({ ...r.user_cosmic_achievements, achievement: r.cosmic_achievements }));
  }

  async updateCosmicAchievementProgress(userId: string, achievementCode: string, progress: number): Promise<void> {
    const [achievement] = await db.select()
      .from(cosmicAchievements)
      .where(eq(cosmicAchievements.code, achievementCode));
    
    if (!achievement) return;

    const existing = await db.select()
      .from(userCosmicAchievements)
      .where(and(
        eq(userCosmicAchievements.userId, userId),
        eq(userCosmicAchievements.achievementId, achievement.id)
      ));

    if (existing.length > 0) {
      const newProgress = (existing[0].progress || 0) + progress;
      const isUnlocked = newProgress >= (achievement.threshold || 1);
      
      await db.update(userCosmicAchievements)
        .set({ 
          progress: newProgress,
          unlockedAt: isUnlocked && !existing[0].unlockedAt ? new Date() : existing[0].unlockedAt
        })
        .where(eq(userCosmicAchievements.id, existing[0].id));
      
      if (isUnlocked && !existing[0].unlockedAt) {
        await db.update(users)
          .set({ 
            xp: sql`${users.xp} + ${achievement.xpReward || 0}`,
            ap: sql`${users.ap} + ${achievement.apReward || 0}`
          })
          .where(eq(users.id, userId));
      }
    } else {
      const isUnlocked = progress >= (achievement.threshold || 1);
      await db.insert(userCosmicAchievements)
        .values({
          userId,
          achievementId: achievement.id,
          progress,
          unlockedAt: isUnlocked ? new Date() : null
        });
      
      if (isUnlocked) {
        await db.update(users)
          .set({ 
            xp: sql`${users.xp} + ${achievement.xpReward || 0}`,
            ap: sql`${users.ap} + ${achievement.apReward || 0}`
          })
          .where(eq(users.id, userId));
      }
    }
  }

  async createCosmicAchievement(data: InsertCosmicAchievement): Promise<CosmicAchievement> {
    const [achievement] = await db.insert(cosmicAchievements).values(data).returning();
    return achievement;
  }

  // ================== SACRED RIZZ COURSE ==================

  async getCourseLevels(): Promise<CourseLevel[]> {
    return db.select().from(courseLevels).orderBy(courseLevels.levelNumber);
  }

  async getCourseLevel(levelNumber: number): Promise<CourseLevel | undefined> {
    const [level] = await db.select().from(courseLevels).where(eq(courseLevels.levelNumber, levelNumber));
    return level;
  }

  async getCourseLessons(levelId: number): Promise<CourseLesson[]> {
    return db.select().from(courseLessons).where(eq(courseLessons.levelId, levelId)).orderBy(courseLessons.lessonNumber);
  }

  async getUserCourseProgress(userId: string): Promise<UserCourseProgress[]> {
    return db.select().from(userCourseProgress).where(eq(userCourseProgress.userId, userId));
  }

  async getUserLevelProgress(userId: string, levelId: number): Promise<UserCourseProgress | undefined> {
    const [progress] = await db.select().from(userCourseProgress)
      .where(and(eq(userCourseProgress.userId, userId), eq(userCourseProgress.levelId, levelId)));
    return progress;
  }

  async initializeUserCourseProgress(userId: string): Promise<void> {
    const levels = await this.getCourseLevels();
    const existing = await this.getUserCourseProgress(userId);
    
    for (const level of levels) {
      const hasProgress = existing.some(p => p.levelId === level.id);
      if (!hasProgress) {
        await db.insert(userCourseProgress).values({
          userId,
          levelId: level.id,
          status: level.levelNumber === 1 ? 'unlocked' : 'locked',
          unlockedAt: level.levelNumber === 1 ? new Date() : null,
        });
      }
    }
  }

  async updateUserCourseProgress(userId: string, levelId: number, data: Partial<UserCourseProgress>): Promise<UserCourseProgress | undefined> {
    const [updated] = await db.update(userCourseProgress)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(userCourseProgress.userId, userId), eq(userCourseProgress.levelId, levelId)))
      .returning();
    return updated;
  }

  async unlockNextLevel(userId: string, currentLevelNumber: number): Promise<void> {
    const nextLevel = await this.getCourseLevel(currentLevelNumber + 1);
    if (nextLevel) {
      const existing = await this.getUserLevelProgress(userId, nextLevel.id);
      if (existing && existing.status === 'locked') {
        await this.updateUserCourseProgress(userId, nextLevel.id, {
          status: 'unlocked',
          unlockedAt: new Date(),
        });
      }
    }
  }

  async saveCoursePracticeScore(data: InsertCoursePracticeScore): Promise<CoursePracticeScore> {
    const [score] = await db.insert(coursePracticeScores).values(data).returning();
    return score;
  }

  async getCoursePracticeScores(userId: string, levelId: number): Promise<CoursePracticeScore[]> {
    return db.select().from(coursePracticeScores)
      .where(and(eq(coursePracticeScores.userId, userId), eq(coursePracticeScores.levelId, levelId)))
      .orderBy(desc(coursePracticeScores.createdAt));
  }

  async createCourseLevel(data: InsertCourseLevel): Promise<CourseLevel> {
    const [level] = await db.insert(courseLevels).values(data).returning();
    return level;
  }

  async createCourseLesson(data: InsertCourseLesson): Promise<CourseLesson> {
    const [lesson] = await db.insert(courseLessons).values(data).returning();
    return lesson;
  }

  // ================== WATCH TOGETHER ==================

  async createWatchRoom(data: InsertWatchRoom): Promise<WatchRoom> {
    const [room] = await db.insert(watchRooms).values(data).returning();
    return room;
  }

  async getWatchRoom(id: number): Promise<WatchRoom | undefined> {
    const [room] = await db.select().from(watchRooms).where(eq(watchRooms.id, id));
    return room;
  }

  async getWatchRoomByCode(roomCode: string): Promise<WatchRoom | undefined> {
    const [room] = await db.select().from(watchRooms).where(eq(watchRooms.roomCode, roomCode));
    return room;
  }

  async updateWatchRoom(id: number, data: Partial<WatchRoom>): Promise<WatchRoom | undefined> {
    const [room] = await db.update(watchRooms).set(data).where(eq(watchRooms.id, id)).returning();
    return room;
  }

  async getUserActiveWatchRoom(userId: string): Promise<WatchRoom | undefined> {
    const [room] = await db.select().from(watchRooms)
      .where(and(
        eq(watchRooms.hostId, userId),
        or(eq(watchRooms.status, 'waiting'), eq(watchRooms.status, 'active'))
      ));
    return room;
  }

  async addWatchRoomParticipant(data: InsertWatchRoomParticipant): Promise<WatchRoomParticipant> {
    const [participant] = await db.insert(watchRoomParticipants).values(data).returning();
    return participant;
  }

  async getWatchRoomParticipants(roomId: number): Promise<(WatchRoomParticipant & { user: User })[]> {
    const participants = await db.select().from(watchRoomParticipants)
      .where(eq(watchRoomParticipants.roomId, roomId));
    
    const result: (WatchRoomParticipant & { user: User })[] = [];
    for (const p of participants) {
      const user = await this.getUser(p.userId);
      if (user) {
        result.push({ ...p, user });
      }
    }
    return result;
  }

  async updateWatchRoomParticipant(id: number, data: Partial<WatchRoomParticipant>): Promise<WatchRoomParticipant | undefined> {
    const [participant] = await db.update(watchRoomParticipants)
      .set(data)
      .where(eq(watchRoomParticipants.id, id))
      .returning();
    return participant;
  }

  async createWatchRoomReaction(data: InsertWatchRoomReaction): Promise<WatchRoomReaction> {
    const [reaction] = await db.insert(watchRoomReactions).values(data).returning();
    
    // Update total reactions count
    await db.update(watchRooms)
      .set({ totalReactions: sql`${watchRooms.totalReactions} + 1` })
      .where(eq(watchRooms.id, data.roomId));
    
    // Update participant reaction count
    await db.update(watchRoomParticipants)
      .set({ reactionCount: sql`${watchRoomParticipants.reactionCount} + 1` })
      .where(and(
        eq(watchRoomParticipants.roomId, data.roomId),
        eq(watchRoomParticipants.userId, data.userId)
      ));
    
    return reaction;
  }

  async getWatchRoomReactions(roomId: number, limit = 50): Promise<(WatchRoomReaction & { user: User })[]> {
    const reactions = await db.select().from(watchRoomReactions)
      .where(eq(watchRoomReactions.roomId, roomId))
      .orderBy(desc(watchRoomReactions.createdAt))
      .limit(limit);
    
    const result: (WatchRoomReaction & { user: User })[] = [];
    for (const r of reactions) {
      const user = await this.getUser(r.userId);
      if (user) {
        result.push({ ...r, user });
      }
    }
    return result;
  }

  async createWatchRoomPoll(data: InsertWatchRoomPoll): Promise<WatchRoomPoll> {
    const [poll] = await db.insert(watchRoomPolls).values(data).returning();
    
    // Update polls created count
    await db.update(watchRooms)
      .set({ pollsCreated: sql`${watchRooms.pollsCreated} + 1` })
      .where(eq(watchRooms.id, data.roomId));
    
    return poll;
  }

  async getWatchRoomPolls(roomId: number): Promise<WatchRoomPoll[]> {
    return db.select().from(watchRoomPolls)
      .where(eq(watchRoomPolls.roomId, roomId))
      .orderBy(desc(watchRoomPolls.createdAt));
  }

  async updateWatchRoomPoll(id: number, data: Partial<WatchRoomPoll>): Promise<WatchRoomPoll | undefined> {
    const [poll] = await db.update(watchRoomPolls)
      .set(data)
      .where(eq(watchRoomPolls.id, id))
      .returning();
    return poll;
  }

  async createWatchRoomPollVote(data: InsertWatchRoomPollVote): Promise<WatchRoomPollVote> {
    const [vote] = await db.insert(watchRoomPollVotes).values(data).returning();
    
    // Get poll and update participant poll vote count
    const [poll] = await db.select().from(watchRoomPolls).where(eq(watchRoomPolls.id, data.pollId));
    if (poll) {
      await db.update(watchRoomParticipants)
        .set({ pollVotes: sql`${watchRoomParticipants.pollVotes} + 1` })
        .where(and(
          eq(watchRoomParticipants.roomId, poll.roomId),
          eq(watchRoomParticipants.userId, data.userId)
        ));
    }
    
    return vote;
  }

  async getWatchRoomPollVotes(pollId: number): Promise<(WatchRoomPollVote & { user: User })[]> {
    const votes = await db.select().from(watchRoomPollVotes)
      .where(eq(watchRoomPollVotes.pollId, pollId));
    
    const result: (WatchRoomPollVote & { user: User })[] = [];
    for (const v of votes) {
      const user = await this.getUser(v.userId);
      if (user) {
        result.push({ ...v, user });
      }
    }
    return result;
  }

  async hasUserVotedOnPoll(pollId: number, userId: string): Promise<boolean> {
    const [vote] = await db.select().from(watchRoomPollVotes)
      .where(and(eq(watchRoomPollVotes.pollId, pollId), eq(watchRoomPollVotes.userId, userId)));
    return !!vote;
  }
  
  // Watch Together Events Methods
  async getPublicWatchEvents(limit = 20): Promise<(WatchRoom & { host: User })[]> {
    const rooms = await db.select().from(watchRooms)
      .where(and(
        eq(watchRooms.isEvent, true),
        eq(watchRooms.visibility, "public"),
        eq(watchRooms.status, "waiting")
      ))
      .orderBy(watchRooms.scheduledAt)
      .limit(limit);
    
    const result: (WatchRoom & { host: User })[] = [];
    for (const room of rooms) {
      const host = await this.getUser(room.hostId);
      if (host) {
        result.push({ ...room, host });
      }
    }
    return result;
  }
  
  async getUpcomingWatchEvents(userId: string, limit = 10): Promise<(WatchRoom & { host: User })[]> {
    // Get rooms where user has RSVPed
    const participations = await db.select().from(watchRoomParticipants)
      .where(and(
        eq(watchRoomParticipants.userId, userId),
        eq(watchRoomParticipants.rsvpStatus, "confirmed")
      ));
    
    if (participations.length === 0) return [];
    
    const roomIds = participations.map(p => p.roomId);
    const rooms = await db.select().from(watchRooms)
      .where(and(
        inArray(watchRooms.id, roomIds),
        eq(watchRooms.isEvent, true),
        eq(watchRooms.status, "waiting")
      ))
      .orderBy(watchRooms.scheduledAt)
      .limit(limit);
    
    const result: (WatchRoom & { host: User })[] = [];
    for (const room of rooms) {
      const host = await this.getUser(room.hostId);
      if (host) {
        result.push({ ...room, host });
      }
    }
    return result;
  }
  
  async rsvpToWatchEvent(roomId: number, userId: string): Promise<WatchRoomParticipant> {
    // Check if already RSVPed
    const existing = await db.select().from(watchRoomParticipants)
      .where(and(
        eq(watchRoomParticipants.roomId, roomId),
        eq(watchRoomParticipants.userId, userId)
      ));
    
    if (existing.length > 0) {
      // Update RSVP status
      const [updated] = await db.update(watchRoomParticipants)
        .set({ rsvpStatus: "confirmed" })
        .where(eq(watchRoomParticipants.id, existing[0].id))
        .returning();
      
      await db.update(watchRooms)
        .set({ rsvpCount: sql`${watchRooms.rsvpCount} + 1` })
        .where(eq(watchRooms.id, roomId));
      
      return updated;
    }
    
    // Create new participation
    const [participant] = await db.insert(watchRoomParticipants)
      .values({
        roomId,
        userId,
        role: "guest",
        rsvpStatus: "confirmed",
      })
      .returning();
    
    await db.update(watchRooms)
      .set({ rsvpCount: sql`${watchRooms.rsvpCount} + 1` })
      .where(eq(watchRooms.id, roomId));
    
    return participant;
  }
  
  async cancelWatchEventRsvp(roomId: number, userId: string): Promise<void> {
    await db.update(watchRoomParticipants)
      .set({ rsvpStatus: "cancelled" })
      .where(and(
        eq(watchRoomParticipants.roomId, roomId),
        eq(watchRoomParticipants.userId, userId)
      ));
    
    await db.update(watchRooms)
      .set({ rsvpCount: sql`GREATEST(${watchRooms.rsvpCount} - 1, 0)` })
      .where(eq(watchRooms.id, roomId));
  }
  
  async hasUserRsvpedToWatchEvent(roomId: number, userId: string): Promise<boolean> {
    const [participant] = await db.select().from(watchRoomParticipants)
      .where(and(
        eq(watchRoomParticipants.roomId, roomId),
        eq(watchRoomParticipants.userId, userId),
        eq(watchRoomParticipants.rsvpStatus, "confirmed")
      ));
    return !!participant;
  }
  
  async isRoomParticipant(roomId: number, userId: string): Promise<boolean> {
    const [participant] = await db.select().from(watchRoomParticipants)
      .where(and(
        eq(watchRoomParticipants.roomId, roomId),
        eq(watchRoomParticipants.userId, userId)
      ));
    return !!participant;
  }
  
  // ==================== SAPHIRA COACH CHAT ====================
  
  async getSaphiraCoachSessions(userId: string): Promise<SaphiraCoachSession[]> {
    return db.select().from(saphiraCoachSessions)
      .where(and(
        eq(saphiraCoachSessions.userId, userId),
        eq(saphiraCoachSessions.isActive, true)
      ))
      .orderBy(desc(saphiraCoachSessions.lastActiveAt));
  }
  
  async getSaphiraCoachSession(sessionId: number): Promise<SaphiraCoachSession | undefined> {
    const [session] = await db.select().from(saphiraCoachSessions)
      .where(eq(saphiraCoachSessions.id, sessionId));
    return session;
  }
  
  async createSaphiraCoachSession(data: InsertSaphiraCoachSession): Promise<SaphiraCoachSession> {
    const [session] = await db.insert(saphiraCoachSessions)
      .values(data)
      .returning();
    return session;
  }
  
  async updateSaphiraCoachSession(sessionId: number, data: Partial<InsertSaphiraCoachSession>): Promise<SaphiraCoachSession> {
    const [session] = await db.update(saphiraCoachSessions)
      .set({ ...data, lastActiveAt: new Date() })
      .where(eq(saphiraCoachSessions.id, sessionId))
      .returning();
    return session;
  }
  
  async getSaphiraCoachMessages(sessionId: number): Promise<SaphiraCoachMessage[]> {
    return db.select().from(saphiraCoachMessages)
      .where(eq(saphiraCoachMessages.sessionId, sessionId))
      .orderBy(saphiraCoachMessages.createdAt);
  }
  
  async createSaphiraCoachMessage(data: InsertSaphiraCoachMessage): Promise<SaphiraCoachMessage> {
    const [message] = await db.insert(saphiraCoachMessages)
      .values(data)
      .returning();
    
    // Update session last active time
    await db.update(saphiraCoachSessions)
      .set({ lastActiveAt: new Date() })
      .where(eq(saphiraCoachSessions.id, data.sessionId));
    
    return message;
  }
  
  async updateSaphiraSessionLadder(sessionId: number, ladderRung: number, phase?: number): Promise<void> {
    const updateData: Partial<typeof saphiraCoachSessions.$inferInsert> = {
      currentLadderRung: ladderRung,
      lastActiveAt: new Date(),
    };
    if (phase !== undefined) {
      updateData.currentPhase = phase;
    }
    await db.update(saphiraCoachSessions)
      .set(updateData)
      .where(eq(saphiraCoachSessions.id, sessionId));
  }
  
  async deleteSaphiraCoachSession(sessionId: number): Promise<void> {
    await db.delete(saphiraCoachMessages).where(eq(saphiraCoachMessages.sessionId, sessionId));
    await db.delete(saphiraCoachSessions).where(eq(saphiraCoachSessions.id, sessionId));
  }
}

export const storage = new DatabaseStorage();

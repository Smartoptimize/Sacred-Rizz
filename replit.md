# Sacred Rizz

## Overview

Sacred Rizz is a gamified social platform where users train their "rizz" (charisma/charm) by practicing voice conversations with an AI muse named Saphira. The application combines voice-based AI interactions with social gaming elements including leaderboards, achievements, clubs, challenges, and a social feed.

The core experience involves users speaking with Saphira, receiving scores based on confidence, warmth, playfulness, courage, and presence, then competing and socializing with other users through various gamification mechanics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: Zustand for local state, TanStack Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion
- **Build Tool**: Vite

The frontend follows a page-based architecture with shared components. Key pages include Home, RizzScore (practice sessions), Leaderboard, Feed, Clubs, Challenges, and Profile. The ShellLayout component provides consistent navigation across authenticated routes.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Authentication**: Replit OpenID Connect (OIDC) with Passport.js
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple
- **Real-time**: WebSocket support for live updates

The backend uses a modular route structure with separate route files for different features. There's also an "engine" system with specialized modules for game mechanics (XP, achievements, streaks, challenges, scoring).

### Data Storage
- **Primary Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` - contains all table definitions
- **Key Tables**: users, rizzScores, achievements, userAchievements, follows, challenges, clubs, clubMembers, activities, reactions, comments, muses, sessions, textConversations, textMessages, dateEvaluations, dateEvalMessages, referrals, coaches, coachClients, coachPackages, coachSessions, clientMilestones, clientAssignments, coachPlaybooks, coachAnalytics, courseLevels, courseLessons, userCourseProgress, coursePracticeScores

The schema supports a full social gaming platform with user profiles, gamification stats (level, XP, AP, streak), social features (follows, clubs, activities), the core rizz scoring system, and a comprehensive B2B coach portal.

### Dating Coach Portal (B2B Feature)
The coach portal enables professional dating coaches to manage their practice through Sacred Rizz:

**Database Tables:**
- `coaches`: Coach profiles with business info, tier, stats, and verification status
- `coachClients`: Coach-client relationships with invite tokens, progress tracking, and stages
- `coachPackages`: Customizable coaching packages with pricing and feature flags
- `coachSessions`: Session scheduling with Saphira AI integration and score tracking
- `clientMilestones`: Goal tracking with XP/AP rewards on completion
- `clientAssignments`: Homework tasks with Saphira mission support
- `coachPlaybooks`: Reusable AI prompt templates for training scenarios
- `coachAnalytics`: Periodic snapshots of coaching performance metrics

**Key Features:**
- Client invitation via unique tokens and links
- Session orchestration with Saphira AI practice scenarios
- Milestone and assignment systems tied to gamification rewards
- Dashboard with KPIs, recent clients, and upcoming sessions
- Playbook library for standardized training scenarios

**API Routes:** All under `/api/coach/*` with authentication required

### Speed Date Video Platform
Live video speed dating with intelligent personality-based matching:

**Compatibility Matching Engine** (`server/engine/compatibilityMatcher.ts`):
- **MBTI Compatibility**: Scores personality type pairings (e.g., INFJ-ENFP high compatibility)
- **Enneagram Growth Pairs**: Matches types that support each other's growth
- **Love Language Reciprocity**: Scores matching or complementary love languages
- **Zodiac Sun Sign**: Element-based compatibility (fire-air, earth-water)
- **Moon Sign Alignment**: Emotional wavelength matching
- **Elemental Chemistry**: Dominant element compatibility scoring

**Weighted Scoring Formula:**
- Overall = (Astro × 40%) + (Personality × 60%)
- Astro Score = Sun (40%) + Moon (35%) + Element (25%)
- Personality Score = MBTI (40%) + Enneagram (30%) + Love Languages (30%)

**WebRTC Video Calling**:
- Real-time peer-to-peer video via WebRTC
- WebSocket signaling for offer/answer/ICE candidate exchange
- Room-based architecture with session codes
- Controls: mute/unmute, camera on/off, end call

**Key Files:**
- `server/engine/compatibilityMatcher.ts`: Matching algorithm
- `client/src/hooks/useWebRTC.ts`: WebRTC React hook
- `client/src/pages/SpeedDates.tsx`: Video speed date UI

**API Routes:** `/api/speed-dates/queue/join`, `/api/speed-dates/compatibility/:userId`

### Authentication Flow
Replit OIDC authentication is used. Users authenticate via Replit's OAuth flow, sessions are stored in PostgreSQL, and the `isAuthenticated` middleware protects API routes. User data is upserted on first login.

### AI Integration
- **Saphira AI (Voice)**: Vapi-powered voice AI with two distinct agents:
  - **Practice Agent** (VAPI_PRACTICE_ASSISTANT_ID): Speed date style practice conversations in Practice Room
  - **Course Agent** (VAPI_ASSISTANT_ID): Rizz scoring agent for the 5-level Course
- **Saphira Muse (Text)**: Comprehensive dating coach for text-based conversations with 5-rung attraction ladder
- **Voice Processing**: Vapi integration with `useVapi(type)` hook where type is "practice" (default) or "course"
- **Scoring Engine**: Analyzes utterances for confidence, warmth, playfulness, courage, and presence metrics

### Saphira Muse System (Text Dating Coach)
Located in `server/engine/saphiraMusePrompt.ts`, this is the master system prompt for text-based dating coaching:

**Five-Rung Attraction Ladder:**
1. Discovery - Initial contact, building rapport
2. Play - Creating curiosity through playful banter
3. Emotional Texture - Meaningful conversations, vulnerability
4. Polarity - Building romantic tension and chemistry
5. Connection - Moving towards meeting in person

**Five-Phase Relationship Arc:**
1. Opening - Curiosity and resonance
2. Spark - Escalation leading to first date
3. Chemistry - First-date presence and connection
4. Deepening - Emotional anchors and sustainable desire
5. Design - Conscious relationship and long-term stability

**Core Functions:**
- Message crafting with intensity options (soft/balanced/bold)
- Sentiment analysis of partner messages
- Polarity calibration based on ladder position
- Behavioral pattern tracking (chasing, fawning, withdrawal)
- Long-arc relationship continuity

### Real-World Connection Skills Course (Premium Feature)
A 5-level progressive course designed to transform how users connect through AI-evaluated voice training:

**Course Levels:**
1. **The Listener** - Deep listening, reflective responses, emotional mirroring
2. **The Flirt** - Playful polarity, push-pull dynamics, confident teasing
3. **The Confidant** - Emotional depth, vulnerability timing, story sharing
4. **The Alchemist** - Resistance handling, sexual polarity, frame control
5. **King/Priestess** - Embodied presence, authentic integration, natural magnetism

**Database Tables:**
- `courseLevels`: Level definitions with skills, criteria, XP rewards, voice practices
- `courseLessons`: Individual lessons per level
- `userCourseProgress`: User's status, highest score, attempts per level
- `coursePracticeScores`: AI-evaluated voice practice scores with embodiment dimensions

**Key Features:**
- Progressive unlocking (pass one level to unlock the next)
- AI scoring on breath, tone, pace, emotional congruence, resistance response
- Real-life challenges after passing each level
- XP rewards upon level completion

**API Routes:** `/api/course/*` - levels, progress, practice scoring, seeding

### Gamification Systems
The engine modules in `server/engine/` handle:
- **XP/Leveling**: Progressive XP requirements per level
- **Achievements**: Unlockable badges for milestones
- **Streaks**: Daily engagement tracking
- **AP (Attraction Points)**: Currency for unlocking features

### XP Economy (MVP Spec Aligned)
Located in `server/engine/xpEconomy.ts`, the XP system follows the ROI-FIRST MVP principle:

**XP = Exposure Weight Hierarchy:**
1. **Foundation** (lowest) - One-time rewards for profile setup: personality forms (+50 XP), cosmic identity (+75 XP), first tarot (+50 XP)
2. **Practice** - AI sessions with daily caps: base session (+30-50 XP), high scores (+25-100 XP bonus)
3. **Live Exposure** (3x practice) - Speed dates (+150 XP), group voice rooms (+100 XP)
4. **Real-World** (5x practice, highest) - Event attendance (+300-500 XP), verified interactions

**Key Rules:**
- Daily XP caps per category prevent grinding
- Foundation rewards are one-time only (tracked in `completedFoundationXp`)
- Daily login gives minimal XP (10-25), emphasizes AP rewards instead
- Oracle/mystical features don't generate grindable XP
- Leaderboards reflect exposure-weighted XP only

**Anti-Gaming Enforcement:**
- Diminishing returns per category per day
- XP caps: Foundation 375, Practice 300, Live 500, Real-World 500
- No XP for passive actions (scrolling, reading)

## External Dependencies

### Third-Party Services
- **OpenAI API**: Powers Saphira's AI responses (GPT-4o-mini)
- **Stripe**: Payment processing for premium subscriptions
- **Vapi**: Voice AI platform for speech-to-text and conversational AI (integration points exist but not fully implemented)
- **Replit OIDC**: Authentication provider

### Database
- **PostgreSQL**: Primary data store (requires DATABASE_URL environment variable)
- **Drizzle ORM**: Database access layer with push-based migrations (`npm run db:push`)

### Key Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption key
- `OPENAI_API_KEY`: For Saphira AI responses (optional, has mock fallback)
- `STRIPE_SECRET`: For payment processing (optional, has mock fallback)
- `STRIPE_WEBHOOK_SECRET`: For Stripe webhooks

### Frontend Libraries
- Chart.js: Data visualization for emotion graphs
- date-fns: Date formatting
- Radix UI: Accessible component primitives (via shadcn/ui)

## SEO Implementation

### Meta Tags & Structured Data
- **Primary Meta Tags**: Title, description, keywords, author, robots directives
- **Open Graph**: Full OG tags for Facebook/social sharing (og:title, og:description, og:image, og:url)
- **Twitter Cards**: summary_large_image cards with all required fields
- **JSON-LD Schemas**: WebApplication, Organization, FAQPage, SoftwareApplication structured data
- **Mobile PWA**: manifest.json, theme-color, apple-mobile-web-app tags

### SEO Files
- `client/public/robots.txt`: Search engine crawl directives with sitemap reference
- `client/public/sitemap.xml`: XML sitemap with all public pages, lastmod dates, priorities
- `client/public/manifest.json`: PWA manifest for app-like experience
- `client/public/.well-known/security.txt`: Security contact information

### Dynamic SEO Hook
- `client/src/hooks/useSEO.ts`: React hook for per-page SEO customization
- Automatically updates document title, meta description, canonical URL, OG/Twitter tags
- Pre-configured SEO settings for all main pages (/, /practice, /leaderboard, /feed, etc.)
- Used in: Home, RizzScore, Leaderboard, Feed, TarotReading, Spiritual, CosmicIdentity, TextMuse

### Performance Optimizations
- Preconnect hints for fonts.googleapis.com, fonts.gstatic.com, api.openai.com
- DNS-prefetch for api.vapi.ai
- Font display swap for better loading performance
- Noscript fallback content for SEO crawlers

## Progressive Web App (PWA)

Sacred Rizz is a fully installable Progressive Web App that works on mobile devices:

**Key Files:**
- `client/public/manifest.json`: App manifest with icons, shortcuts, and display settings
- `client/public/sw.js`: Service worker for offline caching and network fallback
- `client/src/components/InstallPrompt.tsx`: Install prompt component for mobile users

**Features:**
- Installable from browser to home screen (Android/iOS)
- Offline support with cached shell fallback
- App shortcuts for quick access to Practice, Leaderboard, and Course
- Standalone display mode (no browser chrome)
- Service worker caching for static assets
- Network-first strategy for API calls with offline fallback

**Installation Flow:**
1. User visits the site on mobile browser
2. After 3 seconds, install prompt appears (if browser supports)
3. User can install to home screen
4. App launches in standalone mode without browser UI
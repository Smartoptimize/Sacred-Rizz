# Sacred Rizz

## Overview
Sacred Rizz is a gamified social platform designed to help users improve their "rizz" (charisma/charm) through voice conversations with an AI muse, Saphira. The platform integrates AI-powered voice interactions with social gaming elements like leaderboards, achievements, clubs, and challenges. Users receive scores on confidence, warmth, playfulness, courage, and presence, fostering competition and social interaction.

The project also includes a B2B dating coach portal for professionals to manage clients, a speed-dating video platform with personality-based matching, and a premium AI coach chatbot for text-based guidance. The ultimate ambition is to transform how individuals connect in the real world by leveraging AI-driven practice and a supportive community.

## User Journey Structure (Saphira-Guided Linear Journey)

The app serves as a "middle ground" for shy people to build confidence through AI practice before real human interactions. **Saphira guides users through a linear journey with pre-activity coaching at every transition.**

### Stage 1: Meet Saphira (Onboarding)
- **Conversational Onboarding** (`SaphiraOnboarding.tsx`): Natural conversation that builds user profile
- Saphira asks about challenges, goals, dating status, and connection style
- No forms - all profile data collected through chat

### Stage 2: Discover Yourself (Personality)
- **Gamified Personality Assessments** (`JourneyPersonality.tsx`): Interactive games not boring forms
  - **MBTI (Mind Style)**: 4 questions determine personality type
  - **Enneagram (Core Drive)**: Identifies core motivation
  - **Love Language**: How you give and receive love
- **Cosmic Profile Reveal** (`ProfileReveal.tsx`): Dramatic reveal of user's personality constellation
- Social sharing prompts with referral incentives

### Stage 3: Practice Arena (AI Training)
- **Pre-Coaching**: Saphira provides tips before each session (`PreDateCoaching.tsx`)
- **AI Speed Date Practice** (`JourneyPractice.tsx`): Practice with AI, get scored
- **Graduation Gate**: Complete 3 AI sessions to unlock human speed dates
- Voice scoring on: confidence, warmth, playfulness, courage, presence

### Stage 4: Real Speed Dates (Human Matching)
- **Pre-Date Coaching**: Saphira provides match-specific tips before each date
- **Personality Matching Engine** (`server/engine/compatibilityMatcher.ts`):
  - MBTI Compatibility (16 types)
  - Enneagram Growth Pairs
  - Love Language Reciprocity
  - Zodiac/Moon Sign Chemistry
- **Live Video Speed Dates**: WebRTC video calls with matched users
- **Post-Date Flow**: Mutual interest → chat unlock → next steps

### Stage 5: Watch Together Dates
- **Pre-Watch Party Coaching**: Conversation tips for shared viewing
- **Synchronized Viewing** (`WatchTogether.tsx`): Watch videos together with video chat overlay

### Stage 6: Cosmic Events (Real World)
- **Pre-Event Coaching**: Clothes, posture, body language guidance
- **In-Person Events** (`CosmicEvents.tsx`): Event scheduling and discovery
- **Real Date Coaching**: Intensive pre-date and post-date debrief with Saphira

### Premium Features Summary (⭐)
| Feature | Description |
|---------|-------------|
| Saphira Coach Chat | Direct AI dating coach with attraction ladder & relationship phase tracking |
| Rizz Mastery Course | 5-level voice training: Listener → Flirt → Confidant → Alchemist → King/Priestess |
| Date Evaluator | Post-date AI analysis and personalized coaching |
| Unlimited Voice Sessions | No daily caps on AI practice sessions |

### Key Journey Files:
- **Onboarding**: `client/src/pages/SaphiraOnboarding.tsx`
- **Personality**: `client/src/pages/JourneyPersonality.tsx`
- **Profile Reveal**: `client/src/pages/ProfileReveal.tsx`
- **Practice Arena**: `client/src/pages/JourneyPractice.tsx`
- **Journey Hub**: `client/src/pages/JourneyHub.tsx`
- **Pre-Coaching**: `client/src/components/PreDateCoaching.tsx`
- **Human Speed Dates**: `client/src/pages/SpeedDates.tsx`
- **Watch Together**: `client/src/pages/WatchTogether.tsx`
- **Events**: `client/src/pages/CosmicEvents.tsx`

### Journey Tracking Schema Fields (users table):
- `onboardingCompleted`, `journeyStage`, `personalityCompleted`
- `mbtiType`, `enneagramType`, `loveLanguageReceive`, `loveLanguageGive`
- `onboardingChallenge`, `onboardingGoal`, `connectionStyle`

## Design System
- **Color Palette**: Crimson & Bronze "Sacred" aesthetic
  - Primary: Deep Crimson `#8B0000` (dark red, power)
  - Bright Crimson: `#DC143C` (highlights, active states)
  - Bronze: `#CD7F32` (warm accent, borders, text gradients)
  - Bronze Burnished: `#A97142` (muted accent)
  - Bronze Dark: `#8C5E32` (deep accent)
  - Obsidian Background: `#0A0505` (near-black with warm undertone)
  - Card Background: `#120808` (dark with subtle red)
  - Gradients: `from-[#8B0000] to-[#DC143C]` (primary CTAs)
  - Text gradient: White → Bronze `#CD7F32` → Burnished `#A97142`
- **Fonts**: Plus Jakarta Sans (body), Cinzel (display/mystical headings), Material Symbols Outlined (icons)
- **CSS Utilities**: `nebula-bg`, `bronze-frame`, `crimson-glow`, `glass-panel`, `crimson-aura`, `bronze-text-gradient`, `btn-bronze`, `btn-luxury`, `glow-text-crimson`, `card-seductive`, `luxury-card`
- **Effects**: ParticleField (crimson/bronze particles), EmberGlow, AuroraBackground, CursorGlow

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter
- **State Management**: Zustand (local), TanStack Query (server)
- **Styling**: Tailwind CSS with shadcn/ui
- **Animations**: Framer Motion
- **Build Tool**: Vite
- **Structure**: Page-based architecture with shared components, ShellLayout for navigation.

### Backend
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Authentication**: Replit OpenID Connect (OIDC) with Passport.js
- **Session Storage**: PostgreSQL-backed sessions
- **Real-time**: WebSocket support
- **Structure**: Modular routes, "engine" system for game mechanics (XP, achievements, streaks, challenges, scoring).

### Data Storage
- **Primary Database**: PostgreSQL (via Drizzle ORM)
- **Schema**: Comprehensive schema in `shared/schema.ts` covering users, gamification, social features, core rizz scoring, and coach portal data.

### Dating Coach Portal (B2B)
- **Purpose**: Enables dating coaches to manage clients, sessions, and track progress.
- **Features**: Client invitation, AI-powered session orchestration, milestone/assignment tracking, dashboard, playbook library.

### Speed Date Video Platform
- **Matching Engine**: `server/engine/compatibilityMatcher.ts` uses weighted scoring based on MBTI, Enneagram, Love Languages, Zodiac, and Moon signs for personality-based pairing.
- **Video Calling**: WebRTC for real-time peer-to-peer video with WebSocket signaling.

### AI Integration
- **Saphira AI (Voice)**: Vapi-powered for practice (speed date style) and course-specific conversations.
- **Saphira Muse (Text)**: Text-based dating coach with a 5-rung attraction ladder and 5-phase relationship arc (Discovery, Play, Emotional Texture, Polarity, Connection & Opening, Spark, Chemistry, Deepening, Design).
- **Scoring Engine**: Analyzes voice for confidence, warmth, playfulness, courage, and presence.

### Saphira Coach Chat (Premium)
- **Features**: Direct chat with Saphira (GPT-4o-mini), dynamic attraction ladder and relationship phase tracking, conversation history, partner-specific context.

### Real-World Connection Skills Course (Premium)
- **Structure**: 5 progressive levels (The Listener, The Flirt, The Confidant, The Alchemist, King/Priestess) with AI-evaluated voice training.
- **Mechanics**: Progressive unlocking, AI scoring on voice dimensions (breath, tone, pace), real-life challenges, XP rewards.

### Gamification Systems
- **Engine Modules**: `server/engine/` manages XP/leveling, achievements, streaks, and AP (Attraction Points).
- **XP Economy**: Exposure-weighted XP system (Foundation, Practice, Live Exposure, Real-World) with daily caps and anti-gaming measures.

### SEO & PWA
- **SEO**: Comprehensive meta tags (OG, Twitter Cards), JSON-LD schemas, `robots.txt`, `sitemap.xml`, and a `useSEO` React hook for dynamic per-page optimization.
- **PWA**: Installable Progressive Web App with `manifest.json`, `sw.js` (offline caching), and `InstallPrompt.tsx` for mobile install.

## External Dependencies

### Third-Party Services
- **OpenAI API**: Saphira's AI responses.
- **Stripe**: Payment processing for premium features.
- **Vapi**: Voice AI platform.
- **Agora.io**: Real-time video calling for speed dates and watch parties. Server-side token generation via `server/agora-token.ts`, client hook `client/src/hooks/useAgora.ts`. Credentials: `SACREDRIZZ_AGORA_APP_ID`, `SACREDRIZZ_AGORA_APP_CERTIFICATE`.
- **Replit OIDC**: Authentication.

### Database
- **PostgreSQL**: Primary data store.
- **Drizzle ORM**: Database access layer.

### Frontend Libraries
- **Chart.js**: Data visualization.
- **date-fns**: Date formatting.
- **Radix UI**: Accessible component primitives (via shadcn/ui).
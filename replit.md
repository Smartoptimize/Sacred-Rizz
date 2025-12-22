# Sacred Rizz

## Overview
Sacred Rizz is a gamified social platform designed to help users improve their "rizz" (charisma/charm) through voice conversations with an AI muse, Saphira. The platform integrates AI-powered voice interactions with social gaming elements like leaderboards, achievements, clubs, and challenges. Users receive scores on confidence, warmth, playfulness, courage, and presence, fostering competition and social interaction.

The project also includes a B2B dating coach portal for professionals to manage clients, a speed-dating video platform with personality-based matching, and a premium AI coach chatbot for text-based guidance. The ultimate ambition is to transform how individuals connect in the real world by leveraging AI-driven practice and a supportive community.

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
- **Replit OIDC**: Authentication.

### Database
- **PostgreSQL**: Primary data store.
- **Drizzle ORM**: Database access layer.

### Frontend Libraries
- **Chart.js**: Data visualization.
- **date-fns**: Date formatting.
- **Radix UI**: Accessible component primitives (via shadcn/ui).
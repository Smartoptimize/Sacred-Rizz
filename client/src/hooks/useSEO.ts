import { useEffect } from 'react';

interface SEOConfig {
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
  canonicalPath?: string;
  noindex?: boolean;
}

const BASE_TITLE = 'Sacred Rizz';
const BASE_URL = 'https://sacredrizz.replit.app';

const PAGE_SEO: Record<string, SEOConfig> = {
  '/': {
    title: 'AI Dating Coach & Charisma Training',
    description: 'Master your charisma with Saphira, your AI dating coach. Practice voice conversations and unlock your inner confidence.',
    keywords: ['dating coach', 'AI coach', 'charisma training', 'confidence building'],
  },
  '/score': {
    title: 'Practice with Saphira',
    description: 'Have voice conversations with Saphira AI and get real-time feedback on your charisma, confidence, and presence.',
    keywords: ['voice AI', 'conversation practice', 'charisma score', 'dating practice'],
  },
  '/leaderboard': {
    title: 'Rizz Leaderboard',
    description: 'See who has the highest charisma scores. Compete with others and climb the Sacred Rizz leaderboard.',
    keywords: ['leaderboard', 'charisma ranking', 'connection scores', 'competition'],
  },
  '/feed': {
    title: 'Social Feed',
    description: 'See what others are achieving, share your progress, and connect with the Sacred Rizz community.',
    keywords: ['social feed', 'community', 'dating tips', 'achievements'],
  },
  '/challenges': {
    title: 'Challenges',
    description: 'Take on dating and charisma challenges to level up your skills and earn rewards.',
    keywords: ['challenges', 'dating challenges', 'goals', 'rewards'],
  },
  '/weekly-challenges': {
    title: 'Weekly Challenges',
    description: 'New weekly dating and charisma challenges. Complete them to earn XP and climb the ranks.',
    keywords: ['weekly challenges', 'dating goals', 'competition', 'rewards'],
  },
  '/clubs': {
    title: 'Rizz Clubs',
    description: 'Join clubs with like-minded people, share experiences, and improve together.',
    keywords: ['clubs', 'community', 'dating groups', 'social'],
  },
  '/discover': {
    title: 'Discover People',
    description: 'Find and connect with other Sacred Rizz users. Build your network and learn from each other.',
    keywords: ['discover', 'connect', 'network', 'dating community'],
  },
  '/tarot': {
    title: 'Love Tarot Reading',
    description: 'Get mystical guidance for your love life with AI-powered tarot readings.',
    keywords: ['tarot', 'love reading', 'mystical', 'guidance'],
  },
  '/spiritual': {
    title: 'Spiritual Tools',
    description: 'Access crystals, affirmations, rituals, and archetypes to enhance your dating journey.',
    keywords: ['spiritual', 'crystals', 'affirmations', 'rituals', 'archetypes'],
  },
  '/divination': {
    title: 'Divination Hub',
    description: 'Explore tarot, crystal ball, and spiritual guidance tools for your romantic journey.',
    keywords: ['divination', 'mystical', 'crystal ball', 'spiritual guidance'],
  },
  '/cosmic-identity': {
    title: 'Cosmic Identity',
    description: 'Discover your MBTI, Enneagram, and cosmic identity to understand your dating style.',
    keywords: ['MBTI', 'personality test', 'enneagram', 'identity'],
  },
  '/cosmic-events': {
    title: 'Cosmic Events',
    description: 'Astrological events and their impact on your love life. Align your dating with the stars.',
    keywords: ['astrology', 'cosmic events', 'horoscope', 'love timing'],
  },
  '/premium/text-muse': {
    title: 'Text Muse - Dating Text Coach',
    description: 'Get AI-powered help crafting the perfect dating texts and messages.',
    keywords: ['text coach', 'dating messages', 'texting tips', 'message help'],
  },
  '/premium/date-evaluator': {
    title: 'Date Evaluator',
    description: 'Analyze your dates and get AI feedback on what went well and how to improve.',
    keywords: ['date evaluation', 'date feedback', 'dating analysis', 'improvement tips'],
  },
  '/arena': {
    title: 'Rizz Arena',
    description: 'Battle other users in rizz duels. Test your charisma skills in head-to-head competitions.',
    keywords: ['arena', 'competition', 'rizz battle', 'duels'],
  },
  '/moments': {
    title: 'Dating Moments',
    description: 'Share and explore memorable dating moments from the Sacred Rizz community.',
    keywords: ['moments', 'stories', 'dating experiences', 'community'],
  },
  '/mentorship': {
    title: 'Mentorship',
    description: 'Connect with dating mentors or become one. Learn from experienced members.',
    keywords: ['mentorship', 'dating advice', 'coaching', 'guidance'],
  },
  '/course': {
    title: 'Real-World Connection Skills Course',
    description: 'Master authentic connection through 5 progressive levels of AI-evaluated voice training. From deep listening to embodied presence.',
    keywords: ['dating course', 'connection skills', 'voice training', 'charisma mastery', 'AI coaching'],
  },
  '/speed-dates': {
    title: 'Speed Dates',
    description: 'Quick practice sessions to sharpen your dating skills in rapid-fire scenarios.',
    keywords: ['speed dating', 'quick practice', 'dating drills', 'training'],
  },
  '/power-ups': {
    title: 'Power-Ups',
    description: 'Boost your charisma with special power-ups and bonuses.',
    keywords: ['power-ups', 'boosts', 'bonuses', 'enhancements'],
  },
  '/gamification': {
    title: 'Gamification Hub',
    description: 'Track your progress, XP, levels, and achievements in your charisma journey.',
    keywords: ['gamification', 'XP', 'levels', 'achievements'],
  },
  '/profile': {
    title: 'Your Profile',
    description: 'View your stats, achievements, and progress on your charisma journey.',
    keywords: ['profile', 'stats', 'achievements', 'progress'],
    noindex: true,
  },
  '/achievements': {
    title: 'Achievements',
    description: 'View all your unlocked achievements and badges on Sacred Rizz.',
    keywords: ['achievements', 'badges', 'milestones', 'rewards'],
  },
  '/premium': {
    title: 'Premium Features',
    description: 'Unlock exclusive dating tools and features with Sacred Rizz Premium.',
    keywords: ['premium', 'subscription', 'features', 'upgrade'],
  },
  '/settings': {
    title: 'Settings',
    description: 'Manage your Sacred Rizz account settings and preferences.',
    keywords: ['settings', 'account', 'preferences'],
    noindex: true,
  },
  '/messages': {
    title: 'Messages',
    description: 'Your private messages on Sacred Rizz.',
    keywords: ['messages', 'chat', 'communication'],
    noindex: true,
  },
  '/coach': {
    title: 'Coach Portal',
    description: 'Dating coach dashboard for managing clients and sessions.',
    keywords: ['coach', 'coaching', 'dashboard'],
    noindex: true,
  },
};

export function useSEO(path?: string) {
  useEffect(() => {
    const currentPath = path || window.location.pathname;
    const config = PAGE_SEO[currentPath] || {};
    
    const fullTitle = config.title 
      ? `${config.title} | ${BASE_TITLE}` 
      : `${BASE_TITLE} - AI Dating Coach & Charisma Training`;
    document.title = fullTitle;
    
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription && config.description) {
      metaDescription.setAttribute('content', config.description);
    }
    
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', fullTitle);
    
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription && config.description) {
      ogDescription.setAttribute('content', config.description);
    }
    
    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `${BASE_URL}${config.canonicalPath || currentPath}`);
    }
    
    const robots = document.querySelector('meta[name="robots"]');
    if (robots) {
      robots.setAttribute('content', config.noindex 
        ? 'noindex, nofollow' 
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      );
    }
    
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) twitterTitle.setAttribute('content', fullTitle);
    
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescription && config.description) {
      twitterDescription.setAttribute('content', config.description);
    }
    
  }, [path]);
}

export function getStructuredData(type: 'article' | 'faq' | 'breadcrumb', data: any) {
  if (type === 'article') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: data.title,
      description: data.description,
      author: {
        '@type': 'Organization',
        name: 'Sacred Rizz',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Sacred Rizz',
        logo: {
          '@type': 'ImageObject',
          url: `${BASE_URL}/favicon.png`,
        },
      },
      datePublished: data.date || new Date().toISOString(),
    };
  }
  
  if (type === 'breadcrumb') {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: data.items.map((item: any, index: number) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: `${BASE_URL}${item.path}`,
      })),
    };
  }
  
  return null;
}

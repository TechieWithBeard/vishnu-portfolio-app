export interface ProfileData {
  id: string;
  name: string;
  alias: string;
  title: string;
  tagline: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
  availability: {
    status: string;
    target: string;
    note: string;
  };
  skills: Record<string, string[]>;
  updatedAt?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  highlights: string[];
  tech: string[];
  orderIndex: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  role: string;
  tech: string[];
  highlights: string[];
  github: string | null;
  liveDemo: string | null;
  demoType?: 'native-federation' | 'module-federation' | 'iframe';
  featured: boolean;
  category: string;
  orderIndex: number;
}

export interface WritingItem {
  id: string;
  title: string;
  platform: 'medium' | 'dev.to' | 'linkedin' | 'youtube' | 'hashnode' | 'other';
  url: string;
  publishedAt: string;
  summary: string;
  tags: string[];
  thumbnail?: string;
  readTime?: string;
  featured?: boolean;
  orderIndex: number;
}

export interface DemoItem {
  id: string;
  title: string;
  description: string;
  type: 'native-federation' | 'module-federation' | 'iframe' | 'standalone';
  remoteName?: string;
  exposedModule?: string;
  url?: string;
  documentation?: string;
  video?: string;
  status: 'live' | 'planned' | 'wip';
  tech: string[];
  tags: string[];
  sandbox?: string;
  orderIndex: number;
}

export interface SkillCategoryItem {
  id: string;
  category: string;
  categoryLabel: string;
  items: string[];
  orderIndex: number;
}

export interface HealthResponse {
  status: string;
  storageMode: 'supabase' | 'local-store';
  supabaseConfigured: boolean;
  counts: {
    experience: number;
    projects: number;
    writing: number;
    demos: number;
    skillCategories: number;
  };
  timestamp: string;
}

export interface AgentQueryItem {
  id?: string;
  sessionId: string;
  query: string;
  answerPreview?: string;
  selectedTool?: string;
  provider?: string;
  isFreeTier?: boolean;
  createdAt?: string;
}

export interface SiteVisitSummary {
  days: number;
  totalVisits: number;
  uniqueVisitors: number;
  visitsToday: number;
  uniqueToday: number;
  visitsLast7Days: number;
  topPages: Array<{ path: string; count: number }>;
  topReferrers: Array<{ referrerHost: string; count: number }>;
  deviceBreakdown: { desktop: number; mobile: number };
  viewModeBreakdown: { ai: number; classic: number };
  recentVisits: Array<{
    path: string;
    referrerHost: string;
    viewMode: string;
    deviceType: string;
    createdAt: string;
  }>;
}

import {
  ProfileData,
  ExperienceItem,
  ProjectItem,
  WritingItem,
  DemoItem,
  SkillCategoryItem,
  HealthResponse,
  AgentQueryItem,
  SiteVisitSummary,
} from '../types/admin.types';

const API_BASE = (import.meta as any).env?.VITE_API_URL || '/api';

// ---------------------------------------------------------------------------
// Demo / Evaluation Sandbox Mode Detection & State Management
// ---------------------------------------------------------------------------
export function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === 'true' || params.get('sandbox') === 'true') {
      sessionStorage.setItem('portfolio_admin_demo_mode', 'true');
      return true;
    }
    // If embedded in an iframe inside the portfolio shell, default to demo mode
    if (window.self !== window.top) {
      sessionStorage.setItem('portfolio_admin_demo_mode', 'true');
      return true;
    }
    return sessionStorage.getItem('portfolio_admin_demo_mode') === 'true';
  } catch {
    return false;
  }
}

const STORAGE_KEY = 'portfolio_admin_sandbox_state_v2';

interface DemoStore {
  profile: ProfileData | null;
  experience: ExperienceItem[] | null;
  projects: ProjectItem[] | null;
  writing: WritingItem[] | null;
  demos: DemoItem[] | null;
  skills: SkillCategoryItem[] | null;
}

let inMemoryStore: DemoStore = {
  profile: null,
  experience: null,
  projects: null,
  writing: null,
  demos: null,
  skills: null,
};

function loadStoredState(): DemoStore {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.warn('[Sandbox] Error reading session storage:', err);
  }
  return inMemoryStore;
}

function saveStoredState(store: DemoStore): void {
  inMemoryStore = store;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.warn('[Sandbox] Error saving session storage:', err);
  }
}

export function resetDemoData(): void {
  inMemoryStore = {
    profile: null,
    experience: null,
    projects: null,
    writing: null,
    demos: null,
    skills: null,
  };
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {}
}

const ADMIN_TOKEN_KEY = 'portfolio_admin_token';

function getAdminToken(): string {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || '' : '';
  } catch {
    return '';
  }
}

function setAdminToken(token: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token.trim());
    }
  } catch {
    // ignore storage errors
  }
}

function clearAdminToken(): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const adminToken = getAdminToken();
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(adminToken ? { 'x-admin-token': adminToken } : {}),
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`API Error ${res.status}: ${errorText || res.statusText}`);
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// Admin API Service with Sandbox Mutation Interceptors
// ---------------------------------------------------------------------------
export const AdminApi = {
  isDemoMode,
  resetDemoData,
  getAdminToken,
  setAdminToken,
  clearAdminToken,

  // Health
  getHealth: async (): Promise<HealthResponse> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      return {
        status: 'healthy (sandbox)',
        storageMode: 'local-store',
        supabaseConfigured: true,
        counts: {
          experience: state.experience ? state.experience.length : 3,
          projects: state.projects ? state.projects.length : 4,
          writing: state.writing ? state.writing.length : 0,
          demos: state.demos ? state.demos.length : 3,
          skillCategories: state.skills ? state.skills.length : 5,
        },
        timestamp: new Date().toISOString(),
      };
    }
    return fetchJson<HealthResponse>(`${API_BASE}/health`);
  },

  // Seed / Reset All
  seedAll: async () => {
    if (isDemoMode()) {
      resetDemoData();
      return {
        success: true,
        message: '🧪 Sandbox state reset to default live data (Live DB untouched)!',
      };
    }
    return fetchJson<{ success: boolean; message: string }>(`${API_BASE}/seed`, {
      method: 'POST',
    });
  },

  // Profile
  getProfile: async (): Promise<ProfileData> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      if (state.profile) return state.profile;
      try {
        const live = await fetchJson<ProfileData>(`${API_BASE}/profile`);
        state.profile = live;
        saveStoredState(state);
        return live;
      } catch {
        const fallback: ProfileData = {
          id: 'vishnu-thankappan',
          name: 'Vishnu Thankappan',
          alias: 'TechieWithBeard',
          title: 'Senior Frontend Engineer & AI Architect',
          tagline: 'Senior Frontend Architect & AI Systems Specialist',
          location: 'Bangalore, India',
          email: 'vishnunadaar111@gmail.com',
          phone: '+91 98765 43210',
          github: 'https://github.com/TechieWithBeard',
          linkedin: 'https://www.linkedin.com/in/vishnuthankappan/',
          summary: 'Passionate frontend engineer architecting enterprise Angular and React applications, microfrontends, and production LangGraph AI interfaces.',
          availability: {
            status: 'available',
            target: 'Senior / Staff Frontend Architect',
            note: 'Open for high-impact enterprise frontend and AI engineering roles.',
          },
          skills: {},
        };
        state.profile = fallback;
        saveStoredState(state);
        return fallback;
      }
    }
    return fetchJson<ProfileData>(`${API_BASE}/profile`);
  },

  updateProfile: async (data: Partial<ProfileData>): Promise<ProfileData> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.profile || (await AdminApi.getProfile());
      const updated = { ...current, ...data };
      state.profile = updated;
      saveStoredState(state);
      return updated;
    }
    return fetchJson<ProfileData>(`${API_BASE}/profile`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Experience
  getExperience: async (): Promise<ExperienceItem[]> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      if (state.experience) return state.experience;
      try {
        const live = await fetchJson<ExperienceItem[]>(`${API_BASE}/experience`);
        state.experience = live;
        saveStoredState(state);
        return live;
      } catch {
        return [];
      }
    }
    return fetchJson<ExperienceItem[]>(`${API_BASE}/experience`);
  },

  createExperience: async (
    item: Omit<ExperienceItem, 'id'> & { id?: string }
  ): Promise<ExperienceItem> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.experience || (await AdminApi.getExperience());
      const created: ExperienceItem = {
        ...item,
        id: item.id || `exp-${Date.now()}`,
      } as ExperienceItem;
      state.experience = [created, ...current];
      saveStoredState(state);
      return created;
    }
    return fetchJson<ExperienceItem>(`${API_BASE}/experience`, {
      method: 'POST',
      body: JSON.stringify(item),
    });
  },

  updateExperience: async (
    id: string,
    item: Partial<ExperienceItem>
  ): Promise<ExperienceItem> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.experience || (await AdminApi.getExperience());
      let updatedItem: ExperienceItem | null = null;
      state.experience = current.map((e) => {
        if (e.id === id) {
          updatedItem = { ...e, ...item };
          return updatedItem;
        }
        return e;
      });
      saveStoredState(state);
      return updatedItem || (item as ExperienceItem);
    }
    return fetchJson<ExperienceItem>(`${API_BASE}/experience/${id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    });
  },

  deleteExperience: async (id: string): Promise<{ success: boolean }> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.experience || (await AdminApi.getExperience());
      state.experience = current.filter((e) => e.id !== id);
      saveStoredState(state);
      return { success: true };
    }
    return fetchJson<{ success: boolean }>(`${API_BASE}/experience/${id}`, {
      method: 'DELETE',
    });
  },

  // Projects
  getProjects: async (
    featuredOnly = false,
    category?: string
  ): Promise<ProjectItem[]> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      let list = state.projects;
      if (!list) {
        try {
          list = await fetchJson<ProjectItem[]>(`${API_BASE}/projects`);
        } catch {
          list = [];
        }
        state.projects = list;
        saveStoredState(state);
      }
      let filtered = [...list];
      if (featuredOnly) filtered = filtered.filter((p) => p.featured);
      if (category)
        filtered = filtered.filter(
          (p) => p.category.toLowerCase() === category.toLowerCase()
        );
      return filtered;
    }

    const params = new URLSearchParams();
    if (featuredOnly) params.append('featured', 'true');
    if (category) params.append('category', category);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return fetchJson<ProjectItem[]>(`${API_BASE}/projects${qs}`);
  },

  createProject: async (
    item: Omit<ProjectItem, 'id'> & { id?: string }
  ): Promise<ProjectItem> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.projects || (await AdminApi.getProjects());
      const created: ProjectItem = {
        ...item,
        id: item.id || `proj-${Date.now()}`,
      } as ProjectItem;
      state.projects = [created, ...current];
      saveStoredState(state);
      return created;
    }
    return fetchJson<ProjectItem>(`${API_BASE}/projects`, {
      method: 'POST',
      body: JSON.stringify(item),
    });
  },

  updateProject: async (
    id: string,
    item: Partial<ProjectItem>
  ): Promise<ProjectItem> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.projects || (await AdminApi.getProjects());
      let updatedItem: ProjectItem | null = null;
      state.projects = current.map((p) => {
        if (p.id === id) {
          updatedItem = { ...p, ...item };
          return updatedItem;
        }
        return p;
      });
      saveStoredState(state);
      return updatedItem || (item as ProjectItem);
    }
    return fetchJson<ProjectItem>(`${API_BASE}/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    });
  },

  deleteProject: async (id: string): Promise<{ success: boolean }> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.projects || (await AdminApi.getProjects());
      state.projects = current.filter((p) => p.id !== id);
      saveStoredState(state);
      return { success: true };
    }
    return fetchJson<{ success: boolean }>(`${API_BASE}/projects/${id}`, {
      method: 'DELETE',
    });
  },

  // Writing
  getWriting: async (platform?: string): Promise<WritingItem[]> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      let list = state.writing;
      if (!list) {
        try {
          list = await fetchJson<WritingItem[]>(`${API_BASE}/writing`);
        } catch {
          list = [];
        }
        state.writing = list;
        saveStoredState(state);
      }
      let filtered = [...list];
      if (platform)
        filtered = filtered.filter(
          (w) => w.platform.toLowerCase() === platform.toLowerCase()
        );
      return filtered;
    }

    const qs = platform ? `?platform=${encodeURIComponent(platform)}` : '';
    return fetchJson<WritingItem[]>(`${API_BASE}/writing${qs}`);
  },

  createWriting: async (
    item: Omit<WritingItem, 'id'> & { id?: string }
  ): Promise<WritingItem> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.writing || (await AdminApi.getWriting());
      const created: WritingItem = {
        ...item,
        id: item.id || `art-${Date.now()}`,
      } as WritingItem;
      state.writing = [created, ...current];
      saveStoredState(state);
      return created;
    }
    return fetchJson<WritingItem>(`${API_BASE}/writing`, {
      method: 'POST',
      body: JSON.stringify(item),
    });
  },

  updateWriting: async (
    id: string,
    item: Partial<WritingItem>
  ): Promise<WritingItem> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.writing || (await AdminApi.getWriting());
      let updatedItem: WritingItem | null = null;
      state.writing = current.map((w) => {
        if (w.id === id) {
          updatedItem = { ...w, ...item };
          return updatedItem;
        }
        return w;
      });
      saveStoredState(state);
      return updatedItem || (item as WritingItem);
    }
    return fetchJson<WritingItem>(`${API_BASE}/writing/${id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    });
  },

  deleteWriting: async (id: string): Promise<{ success: boolean }> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.writing || (await AdminApi.getWriting());
      state.writing = current.filter((w) => w.id !== id);
      saveStoredState(state);
      return { success: true };
    }
    return fetchJson<{ success: boolean }>(`${API_BASE}/writing/${id}`, {
      method: 'DELETE',
    });
  },

  // Demos
  getDemos: async (): Promise<DemoItem[]> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      if (state.demos) return state.demos;
      try {
        const live = await fetchJson<DemoItem[]>(`${API_BASE}/demos`);
        state.demos = live;
        saveStoredState(state);
        return live;
      } catch {
        return [];
      }
    }
    return fetchJson<DemoItem[]>(`${API_BASE}/demos`);
  },

  createDemo: async (
    item: Omit<DemoItem, 'id'> & { id?: string }
  ): Promise<DemoItem> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.demos || (await AdminApi.getDemos());
      const created: DemoItem = {
        ...item,
        id: item.id || `demo-${Date.now()}`,
      } as DemoItem;
      state.demos = [created, ...current];
      saveStoredState(state);
      return created;
    }
    return fetchJson<DemoItem>(`${API_BASE}/demos`, {
      method: 'POST',
      body: JSON.stringify(item),
    });
  },

  updateDemo: async (
    id: string,
    item: Partial<DemoItem>
  ): Promise<DemoItem> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.demos || (await AdminApi.getDemos());
      let updatedItem: DemoItem | null = null;
      state.demos = current.map((d) => {
        if (d.id === id) {
          updatedItem = { ...d, ...item };
          return updatedItem;
        }
        return d;
      });
      saveStoredState(state);
      return updatedItem || (item as DemoItem);
    }
    return fetchJson<DemoItem>(`${API_BASE}/demos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    });
  },

  deleteDemo: async (id: string): Promise<{ success: boolean }> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      const current = state.demos || (await AdminApi.getDemos());
      state.demos = current.filter((d) => d.id !== id);
      saveStoredState(state);
      return { success: true };
    }
    return fetchJson<{ success: boolean }>(`${API_BASE}/demos/${id}`, {
      method: 'DELETE',
    });
  },

  // Skills
  getSkills: async (): Promise<SkillCategoryItem[]> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      if (state.skills) return state.skills;
      try {
        const live = await fetchJson<SkillCategoryItem[]>(`${API_BASE}/skills`);
        state.skills = live;
        saveStoredState(state);
        return live;
      } catch {
        return [];
      }
    }
    return fetchJson<SkillCategoryItem[]>(`${API_BASE}/skills`);
  },

  updateSkills: async (
    skills: SkillCategoryItem[]
  ): Promise<SkillCategoryItem[]> => {
    if (isDemoMode()) {
      const state = loadStoredState();
      state.skills = skills;
      saveStoredState(state);
      return skills;
    }
    return fetchJson<SkillCategoryItem[]>(`${API_BASE}/skills`, {
      method: 'PUT',
      body: JSON.stringify(skills),
    });
  },

  // Agent Query Telemetry
  getRecentQueries: async (limit = 10): Promise<AgentQueryItem[]> => {
    if (isDemoMode()) {
      return [
        {
          id: 'q-sample-1',
          sessionId: 'v_8f2a1b9',
          query: 'What is your experience with Angular monorepos and design systems?',
          answerPreview: 'At AVEVA, Vishnu unified 5+ enterprise Angular applications into an Nx monorepo...',
          selectedTool: 'get_work_history',
          provider: 'openai',
          isFreeTier: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
        },
        {
          id: 'q-sample-2',
          sessionId: 'v_c4e9102',
          query: 'Tell me about the LangGraph multi-agent demo.',
          answerPreview: 'Vishnu built a visual monitoring and human-in-the-loop cockpit for LangGraph systems...',
          selectedTool: 'get_live_demos',
          provider: 'hugging face',
          isFreeTier: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        },
      ];
    }
    try {
      const res = await fetchJson<{ count: number; queries: AgentQueryItem[] }>(
        `${API_BASE}/agent/queries?limit=${limit}`
      );
      return res.queries || [];
    } catch {
      return [];
    }
  },

  // Site Visit Analytics Summary
  getVisitSummary: async (days = 30): Promise<SiteVisitSummary | null> => {
    if (isDemoMode()) {
      return {
        days,
        totalVisits: 148,
        uniqueVisitors: 92,
        visitsToday: 14,
        uniqueToday: 11,
        visitsLast7Days: 63,
        topPages: [
          { path: '/', count: 84 },
          { path: '/demos', count: 31 },
          { path: '/experience', count: 21 },
          { path: '/contact', count: 12 },
        ],
        topReferrers: [
          { referrerHost: 'linkedin.com', count: 68 },
          { referrerHost: 'direct', count: 49 },
          { referrerHost: 'github.com', count: 19 },
          { referrerHost: 'dev.to', count: 12 },
        ],
        deviceBreakdown: { desktop: 112, mobile: 36 },
        viewModeBreakdown: { ai: 116, classic: 32 },
        recentVisits: [
          { path: '/', referrerHost: 'linkedin.com', viewMode: 'ai', deviceType: 'desktop', createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString() },
          { path: '/demos', referrerHost: 'github.com', viewMode: 'classic', deviceType: 'desktop', createdAt: new Date(Date.now() - 1000 * 60 * 24).toISOString() },
        ],
      };
    }
    try {
      return await fetchJson<SiteVisitSummary>(`${API_BASE}/analytics/summary?days=${days}`);
    } catch {
      return null;
    }
  },

  // AI Writing & Autocomplete Assistants
  aiAutocompleteSkills: async (params: {
    categoryLabel: string;
    existingSkills: string[];
    query?: string;
  }): Promise<{ suggestions: string[]; provider: string }> => {
    if (isDemoMode()) {
      const catalog = [
        'Angular 22', 'React 19', 'Next.js', 'TypeScript', 'Nx Monorepos',
        'Native Federation', 'Design Systems', 'Signals & RxJS', 'Tailwind CSS',
        'LangGraph', 'LangChain', 'RAG Pipelines', 'WebMCP', 'Vercel AI SDK',
        'Playwright', 'Cypress', 'Jest', 'Vitest', 'WCAG 2.2 AA',
        'NestJS', 'Supabase PostgreSQL', 'Docker', 'GitHub Actions', 'Azure Artifacts',
      ];
      const existing = new Set(params.existingSkills.map((s) => s.toLowerCase()));
      const q = (params.query || '').trim().toLowerCase();
      const suggestions = catalog
        .filter((s) => !existing.has(s.toLowerCase()) && (!q || s.toLowerCase().includes(q)))
        .slice(0, 6);
      return { suggestions, provider: 'Sandbox Autocomplete' };
    }
    return fetchJson<{ suggestions: string[]; provider: string }>(
      `${API_BASE}/admin/ai-assist`,
      {
        method: 'POST',
        body: JSON.stringify({
          action: 'autocomplete_skills',
          ...params,
        }),
      },
    );
  },

  aiPolishSummary: async (params: {
    text: string;
    title?: string;
    name?: string;
  }): Promise<{ polishedText: string; provider: string }> => {
    if (isDemoMode()) {
      const cleaned = params.text
        .replace(/\s+/g, ' ')
        .replace(/\bi am\b/gi, 'Seasoned')
        .replace(/\bpassionate about\b/gi, 'focused on')
        .trim();
      const cap = cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : '';
      return {
        polishedText: cap && !/[.!?]$/.test(cap) ? `${cap}.` : cap,
        provider: 'Sandbox Editor',
      };
    }
    return fetchJson<{ polishedText: string; provider: string }>(
      `${API_BASE}/admin/ai-assist`,
      {
        method: 'POST',
        body: JSON.stringify({
          action: 'polish_summary',
          ...params,
        }),
      },
    );
  },

  aiPolishExperience: async (params: {
    highlights: string[];
    role?: string;
    company?: string;
    tech?: string[];
  }): Promise<{
    polishedHighlights: string[];
    suggestedTech?: string[];
    provider: string;
  }> => {
    if (isDemoMode()) {
      const polishedHighlights = params.highlights.map((h) => {
        let c = h.replace(/^[-*•]+\s*/, '').replace(/\s+/g, ' ').trim();
        c = c
          .replace(/^worked on\b/i, 'Engineered')
          .replace(/^helped (?:to |with )?/i, 'Collaborated to deliver ')
          .replace(/^responsible for\b/i, 'Owned');
        if (!c) return h;
        c = c.charAt(0).toUpperCase() + c.slice(1);
        return /[.!?]$/.test(c) ? c : `${c}.`;
      });
      return {
        polishedHighlights,
        suggestedTech: [],
        provider: 'Sandbox Editor',
      };
    }
    return fetchJson<{
      polishedHighlights: string[];
      suggestedTech?: string[];
      provider: string;
    }>(`${API_BASE}/admin/ai-assist`, {
      method: 'POST',
      body: JSON.stringify({
        action: 'polish_experience',
        ...params,
      }),
    });
  },
};

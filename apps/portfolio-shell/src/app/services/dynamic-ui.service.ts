import { Injectable, inject, signal } from '@angular/core';
import { APP_CONFIG } from '../core/config/app-config.token';
import { PortfolioApiService } from './portfolio-api.service';

export type VisitorPersona =
  | 'hiring_lead'
  | 'technical_peer'
  | 'product_founder'
  | 'ai_explorer'
  | 'general_explorer';

export type MatchStatus = 'exact' | 'strong' | 'transferable' | 'gap';

export interface CompatibilityDimension {
  id: string;
  label: string;
  score: number;
  matchedTerms: string[];
  summary: string;
}

export interface RequirementEvidence {
  requirement: string;
  status: MatchStatus;
  confidence: number;
  evidence: string;
  source?: string;
}

export interface CompatibilityChartData {
  overallScore: number;
  verdict: string;
  summary: string;
  detectedKeywords: string[];
  dimensions: CompatibilityDimension[];
  requirements: RequirementEvidence[];
}

export interface DynamicMetricItem {
  value: string;
  label: string;
  context?: string;
}

export interface DynamicExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  highlights: string[];
  tech: string[];
  matchedTech: string[];
  relevanceScore: number;
}

export interface DynamicProjectItem {
  id: string;
  title: string;
  description: string;
  role: string;
  tech: string[];
  matchedTech: string[];
  highlights: string[];
  github: string | null;
  liveDemo: string | null;
  category: string;
}

export interface DynamicDemoItem {
  id: string;
  title: string;
  description: string;
  type: string;
  url?: string;
  deeplink: string;
  tech: string[];
  matchedTech: string[];
  tags: string[];
}

export interface DynamicSkillGroup {
  category: string;
  categoryLabel: string;
  items: string[];
  matchedItems: string[];
}

export interface ArchitectureNodeItem {
  step: string;
  title: string;
  layer: string;
  detail: string;
  tags: string[];
}

export type DynamicSectionBlock =
  | {
      id: string;
      type: 'summary_hero';
      eyebrow: string;
      headline: string;
      narrative: string;
      personaLabel: string;
      keyHighlights: string[];
      quickActions: Array<{ label: string; href: string; external?: boolean; variant?: 'primary' | 'secondary' }>;
    }
  | {
      id: string;
      type: 'compatibility_chart';
      title: string;
      subtitle: string;
      data: CompatibilityChartData;
    }
  | {
      id: string;
      type: 'metrics_strip';
      title: string;
      items: DynamicMetricItem[];
    }
  | {
      id: string;
      type: 'experience_timeline';
      title: string;
      subtitle: string;
      items: DynamicExperienceItem[];
    }
  | {
      id: string;
      type: 'skills_matrix';
      title: string;
      subtitle: string;
      groups: DynamicSkillGroup[];
    }
  | {
      id: string;
      type: 'projects_showcase';
      title: string;
      subtitle: string;
      items: DynamicProjectItem[];
    }
  | {
      id: string;
      type: 'live_demos';
      title: string;
      subtitle: string;
      items: DynamicDemoItem[];
    }
  | {
      id: string;
      type: 'architecture_blueprint';
      title: string;
      subtitle: string;
      nodes: ArchitectureNodeItem[];
    }
  | {
      id: string;
      type: 'contact_cta';
      title: string;
      description: string;
      email: string;
      linkedin: string;
      github: string;
    };

export type CompositionTier =
  | 'predefined-curated'
  | 'cache-hit'
  | 'ai-live'
  | 'predefined-complete-view'
  | 'domain-mismatch'
  | 'security-guard';

export interface GovernanceMetadata {
  tier: CompositionTier;
  cacheKey: string;
  cacheHit: boolean;
  aiUsedThisRequest: boolean;
  aiBudgetUsed: number;
  aiBudgetLimit: number;
  aiBudgetRemaining: number;
  extractedSkills: string[];
  guardNote?: string;
}

export interface DynamicUiResponse {
  query: string;
  normalizedQuery?: string;
  visitorOrg?: string | null;
  persona: VisitorPersona;
  personaLabel: string;
  intent: 'role_evaluation' | 'architecture_deep_dive' | 'ai_systems' | 'delivery_impact' | 'off_domain' | 'overview';
  generationMode: 'ai-enhanced' | 'semantic-engine' | 'client-resilient';
  aiProvider?: string;
  governance?: GovernanceMetadata;
  generatedAt: string;
  suggestedFollowUps: string[];
  sections: DynamicSectionBlock[];
}

interface LocalSkillRule {
  id: string;
  label: string;
  dimension: 'architecture' | 'monorepo' | 'ai' | 'quality' | 'fullstack';
  status: MatchStatus;
  confidence: number;
  patterns: RegExp[];
  evidence: string;
  source: string;
}

const LOCAL_SKILL_RULES: LocalSkillRule[] = [
  {
    id: 'angular',
    label: 'Angular & Signals',
    dimension: 'architecture',
    status: 'exact',
    confidence: 98,
    patterns: [/\bangular\b/i, /\bsignals?\b/i, /\bzoneless\b/i, /\bngrx\b/i, /\brxjs\b/i, /\bangularjs\b/i],
    evidence: '7+ years building enterprise Angular platforms (v14 to Angular 22 Zoneless Signals), NgRx state, and zero-downtime AngularJS modernization.',
    source: 'AVEVA & ACI Logistix',
  },
  {
    id: 'nx',
    label: 'Nx Monorepos & Scale',
    dimension: 'monorepo',
    status: 'exact',
    confidence: 97,
    patterns: [/\bnx\b/i, /\bmonorepo/i, /\bturborepo/i, /\bmodule boundar/i, /\baffected\b/i],
    evidence: 'Unified 5+ enterprise Angular apps into an Nx monorepo with affected dependency caching and strict boundary enforcement, cutting CI/CD time by 25–35%.',
    source: 'AVEVA (via Parnasoft)',
  },
  {
    id: 'microfrontends',
    label: 'Microfrontends & Federation',
    dimension: 'monorepo',
    status: 'exact',
    confidence: 95,
    patterns: [/\bmicro[-\s]?frontend/i, /\bmfe\b/i, /\bnative federation/i, /\bmodule federation/i, /\bfederated\b/i],
    evidence: 'Architected cross-framework Native Federation microfrontends mounting a React 19 AI cockpit inside an Angular 22 host shell.',
    source: 'Portfolio Architecture & AVEVA',
  },
  {
    id: 'react',
    label: 'React 19 & Next.js',
    dimension: 'architecture',
    status: 'exact',
    confidence: 92,
    patterns: [/\breact\b/i, /\bnext\.?js\b/i, /\bvite\b/i],
    evidence: 'Shipped production React 19 + Vite microfrontends (AI Chat Cockpit & Admin Studio) and Next.js interfaces with Vercel AI SDK.',
    source: 'React 19 MFE & AI Demos',
  },
  {
    id: 'typescript',
    label: 'TypeScript & Modular Architecture',
    dimension: 'architecture',
    status: 'exact',
    confidence: 98,
    patterns: [/\btypescript\b/i, /\bjavascript\b/i, /\bfrontend\b/i, /\bui architect/i, /\bweb platform/i],
    evidence: '7+ years crafting strictly typed TypeScript libraries, shared contracts across monorepos, and modular UI architectures.',
    source: 'All Enterprise Roles',
  },
  {
    id: 'design_systems',
    label: 'Design Systems & UI Libraries',
    dimension: 'quality',
    status: 'exact',
    confidence: 95,
    patterns: [/\bdesign system/i, /\bdesign token/i, /\bcomponent librar/i, /\bui librar/i, /\bfigma\b/i, /\btailwind/i, /\bcss\b/i],
    evidence: 'Built shared UI libraries and standardized design tokens cutting duplicate frontend code by 30–40%; authored internal NPM packages via Azure Artifacts.',
    source: 'AVEVA & ACI Logistix',
  },
  {
    id: 'ai_agents',
    label: 'LangGraph, RAG & Streaming AI UIs',
    dimension: 'ai',
    status: 'exact',
    confidence: 96,
    patterns: [/\bai\b/i, /\bllm/i, /\blanggraph\b/i, /\blangchain\b/i, /\brag\b/i, /\bmcp\b/i, /\bwebmcp\b/i, /\bagent/i, /\bstreaming\b/i, /\bopenai\b/i],
    evidence: 'Engineered LangGraph multi-agent routing, token-streaming RAG interfaces with citations, and dual-channel WebMCP (document.modelContext + MCP SSE).',
    source: 'AI Interfaces & WebMCP',
  },
  {
    id: 'testing',
    label: 'Playwright, Cypress & Test Strategy',
    dimension: 'quality',
    status: 'exact',
    confidence: 94,
    patterns: [/\bplaywright\b/i, /\bcypress\b/i, /\bjasmine\b/i, /\bkarma\b/i, /\bjest\b/i, /\be2e\b/i, /\btesting\b/i, /\btest strategy/i],
    evidence: 'Established multi-tier unit, integration, and E2E testing frameworks using Playwright, Cypress, and Jasmine across enterprise squads.',
    source: 'AVEVA (via Parnasoft)',
  },
  {
    id: 'performance_a11y',
    label: 'Core Web Vitals & WCAG Accessibility',
    dimension: 'quality',
    status: 'exact',
    confidence: 93,
    patterns: [/\baccessib/i, /\ba11y\b/i, /\bwcag\b/i, /\bperformance\b/i, /\bcwv\b/i, /\bcore web vitals/i, /\bbundle/i, /\boptimi[zs]/i],
    evidence: 'Reduced enterprise bundle load sizes by 42% via lazy-loaded boundaries while enforcing WCAG 2.2 AA accessibility and CWV budgets.',
    source: 'ACI Logistix & AVEVA',
  },
  {
    id: 'cicd_cloud',
    label: 'CI/CD, Docker & Cloud Delivery',
    dimension: 'fullstack',
    status: 'strong',
    confidence: 88,
    patterns: [/\bci\/cd\b/i, /\bpipeline/i, /\bgithub actions/i, /\bdocker\b/i, /\bazure\b/i, /\bvercel\b/i, /\brender\b/i],
    evidence: 'Optimized affected CI/CD build/test pipelines (-30% duration), containerized services with Docker, and automated Azure Artifacts & cloud releases.',
    source: 'AVEVA & Platform Stack',
  },
  {
    id: 'backend_api',
    label: 'NestJS, Node.js & PostgreSQL',
    dimension: 'fullstack',
    status: 'strong',
    confidence: 86,
    patterns: [/\bnestjs\b/i, /\bnode\.?js\b/i, /\bfull[-\s]?stack\b/i, /\bbackend\b/i, /\brest\b/i, /\bgraphql\b/i, /\bsupabase\b/i, /\bpostgres/i, /\bsql\b/i],
    evidence: 'Built NestJS 11 REST & MCP SSE backend services backed by Supabase PostgreSQL with Row-Level Security and telemetry.',
    source: 'Production Portfolio Platform',
  },
  {
    id: 'leadership',
    label: 'Technical Leadership & Modernization',
    dimension: 'monorepo',
    status: 'exact',
    confidence: 95,
    patterns: [/\blead\b/i, /\barchitect/i, /\bsenior\b/i, /\bstaff\b/i, /\bprincipal\b/i, /\bmentor/i, /\bmigrat/i, /\benterprise/i, /\bgovernance\b/i],
    evidence: '7+ years leading cross-squad architecture, enforcing boundary standards at AVEVA, and driving zero-downtime enterprise migrations.',
    source: 'AVEVA, ACI Logistix, Maistering',
  },
  {
    id: 'python',
    label: 'Python & FastAPI (AI Services)',
    dimension: 'ai',
    status: 'strong',
    confidence: 82,
    patterns: [/\bpython\b/i, /\bfastapi\b/i],
    evidence: 'Implemented FastAPI + LangGraph ML microservice and Streamlit AI prototypes, focused primarily on AI orchestration.',
    source: 'LangGraph ML Service',
  },
  {
    id: 'vue_svelte',
    label: 'Vue / Svelte (Reactive UI)',
    dimension: 'architecture',
    status: 'transferable',
    confidence: 76,
    patterns: [/\bvue\b/i, /\bsvelte\b/i],
    evidence: 'Primary depth is Angular 22 Signals & React 19; reactive fine-grained state and component composition principles transfer immediately.',
    source: 'Transferable Frontend Core',
  },
  {
    id: 'aws_gcp',
    label: 'AWS / GCP Cloud Infrastructure',
    dimension: 'fullstack',
    status: 'transferable',
    confidence: 74,
    patterns: [/\baws\b/i, /\bgcp\b/i, /\bgoogle cloud\b/i],
    evidence: 'Production cloud experience centers on Azure, Vercel, Render, and Docker; core CI/CD and containerized deployment workflows transfer cleanly.',
    source: 'Transferable Cloud Delivery',
  },
  {
    id: 'systems_non_primary',
    label: 'Systems Backend (Go / Rust / Java / K8s)',
    dimension: 'fullstack',
    status: 'gap',
    confidence: 35,
    patterns: [/\bgolang\b/i, /\bgo\b/i, /\brust\b/i, /\bjava\b/i, /\bspring boot\b/i, /\bkubernetes\b/i, /\bk8s\b/i, /\bc\+\+\b/i],
    evidence: 'Primary specialization is Frontend Architecture (Angular/React/Nx), UI/AI systems, and TypeScript/NestJS APIs rather than Go/Rust/K8s infrastructure.',
    source: 'Honest Scope Calibration',
  },
];

@Injectable({
  providedIn: 'root',
})
export class DynamicUiService {
  private readonly config = inject(APP_CONFIG);
  private readonly apiService = inject(PortfolioApiService);

  readonly currentQuery = signal<string>('');
  readonly isGenerating = signal<boolean>(false);
  readonly layout = signal<DynamicUiResponse | null>(null);
  readonly recentQueries = signal<string[]>([]);
  readonly errorNote = signal<string | null>(null);

  private getVisitorId(): string {
    if (typeof window === 'undefined') return 'anonymous';
    try {
      const existing = localStorage.getItem('portfolio_visitor_id');
      if (existing) return existing;
      const generated = `vis_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('portfolio_visitor_id', generated);
      return generated;
    } catch {
      return 'anonymous';
    }
  }

  reset(): void {
    this.currentQuery.set('');
    this.layout.set(null);
    this.errorNote.set(null);
    this.isGenerating.set(false);
  }

  async generate(rawQuery: string, onRendered?: () => void): Promise<void> {
    const query = (rawQuery || '').trim();
    if (!query) return;

    this.currentQuery.set(query);
    this.isGenerating.set(true);
    this.errorNote.set(null);

    // Ensure classic stores are primed in case local resilient fallback is needed
    this.apiService.fetchAllData(false);

    let result: DynamicUiResponse | null = null;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
      const endpoint = `${this.config.apiUrl.replace(/\/$/, '')}/agent/compose-ui`;
      const vid = this.getVisitorId();
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-visitor-id': vid,
          'x-session-id': vid,
        },
        signal: controller.signal,
        body: JSON.stringify({ query }),
      });

      if (response.ok) {
        const data = (await response.json()) as DynamicUiResponse;
        if (data && Array.isArray(data.sections) && data.sections.length > 0) {
          result = data;
        }
      }
    } catch {
      // Cold-start timeout or offline: fall back seamlessly to instant client semantic composer
    } finally {
      clearTimeout(timeoutId);
    }

    if (!result) {
      result = this.composeLocalDynamicUi(query);
    }

    this.recentQueries.update((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== query.toLowerCase());
      return [query, ...filtered].slice(0, 4);
    });

    const commit = () => {
      this.layout.set(result);
      this.isGenerating.set(false);
    };

    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      const doc = document as Document & {
        startViewTransition: (cb: () => void) => { finished: Promise<void> };
      };
      const transition = doc.startViewTransition(() => commit());
      if (onRendered) {
        transition.finished.finally(() => onRendered());
      }
      return;
    }

    commit();
    if (onRendered) {
      queueMicrotask(onRendered);
    }
  }

  private normalizeQuery(query: string): string {
    return query
      .replace(/\brecu?iter\b/gi, 'hiring lead')
      .replace(/\bloking\b/gi, 'looking')
      .replace(/\bsu\s*chef\b/gi, 'sous chef')
      .replace(/\bfron[et]*n[ed]*d?\b/gi, 'frontend')
      .replace(/\brec?at\b/gi, 'react')
      .replace(/\bsern[oae]*r\b|\bse[ni]*or\b/gi, 'senior')
      .replace(/\bcom[a-z]*t[ia]b[a-z]*\b/gi, 'compatibility')
      .replace(/\bache?ie?v[em]*n[et]*s?\b/gi, 'achievements impact')
      .replace(/\bmon[eo]*r[eo]*po\b/gi, 'monorepo')
      .replace(/\bang[ul]*ar\b/gi, 'angular')
      .replace(/\btypesc[ir]*pt\b/gi, 'typescript')
      .replace(/\byur\b/gi, 'your')
      .replace(/\bem\b/gi, 'me');
  }

  private extractVisitorOrg(query: string): string | null {
    const match = query.match(
      /\b(?:from|at|with|representing)\s+([a-zA-Z][a-zA-Z0-9.&-]*(?:\s+(?!looking|loking|seeking|hiring|want|need|for|and|who\b)[a-zA-Z0-9.&-]{2,20})?)/i,
    );
    if (!match) return null;
    const raw = match[1].trim().replace(/[,.!?]+$/, '');
    if (/^(India|Bangalore|Senior|Lead|Frontend|Developer|Engineer|Architect|Team|Company|Tech|Here|Me|You|A|An|The)$/i.test(raw)) {
      return null;
    }
    return raw
      .split(/\s+/)
      .map((w) => (w.length <= 3 && /^[a-z]+$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(' ');
  }

  private composeLocalDynamicUi(query: string): DynamicUiResponse {
    const profile = this.apiService.profile();
    const experience = this.apiService.experience();
    const projects = this.apiService.projects();
    const demos = this.apiService.demos();
    const skills = this.apiService.skills();

    const normalized = this.normalizeQuery(query);
    const visitorOrg = this.extractVisitorOrg(query);
    const q = normalized.toLowerCase();
    const looksLikeJd =
      query.length > 160 ||
      /(looking for|hiring|candidate|role|position|want a|need a|expert in|compatib|requirements?|responsibilities|qualifications|job description|jd\b|team fit|years of experience|must have|nice to have|we are seeking|evaluating)/i.test(
        q,
      );

    let persona: VisitorPersona = 'general_explorer';
    let personaLabel = 'Tailored Portfolio Overview';
    let intent: DynamicUiResponse['intent'] = 'overview';

    if (looksLikeJd) {
      persona = 'hiring_lead';
      personaLabel = visitorOrg ? `Role & Compatibility • ${visitorOrg}` : 'Role & Compatibility View';
      intent = 'role_evaluation';
    } else if (/(nx|monorepo|microfrontend|native federation|architecture|design system|boundary|migration|pattern)/i.test(q)) {
      persona = 'technical_peer';
      personaLabel = 'Architecture Deep Dive';
      intent = 'architecture_deep_dive';
    } else if (/(ai|langgraph|langchain|rag|llm|webmcp|mcp|agent|chatbot|demo|prototype|ml)/i.test(q)) {
      persona = 'ai_explorer';
      personaLabel = 'AI & Agentic Systems';
      intent = 'ai_systems';
    } else if (/(founder|product|startup|mvp|build|ship|impact|metrics|aveva|maistering|aci)/i.test(q)) {
      persona = 'product_founder';
      personaLabel = 'Delivery & Product Impact';
      intent = 'delivery_impact';
    }

    const matchedRules = LOCAL_SKILL_RULES.filter((rule) =>
      rule.patterns.some((rx) => rx.test(normalized)),
    );

    const offDomainMatch =
      matchedRules.length === 0
        ? normalized.match(
            /\b(sous\s*chef|su\s*chef|chef|cook|culinary|baker|waiter|bartender|hospitality|housekeeping|driver|plumber|electrician|carpenter|mechanic|nurse|doctor|surgeon|dentist|pharmacist|teacher|accountant|lawyer|attorney)\b/i,
          )
        : null;

    if (offDomainMatch) {
      intent = 'off_domain';
      personaLabel = visitorOrg ? `Domain Alignment • ${visitorOrg}` : 'Domain Alignment Check';
    }

    const baseDims: Record<
      CompatibilityDimension['id'],
      { label: string; base: number; terms: string[]; notes: string[] }
    > = {
      architecture: {
        label: 'Frontend Architecture & Frameworks',
        base: 92,
        terms: [],
        notes: ['Angular 22 Signals, React 19 & TypeScript 5.8+'],
      },
      monorepo: {
        label: 'Enterprise Monorepos & Microfrontends',
        base: 94,
        terms: [],
        notes: ['5+ app Nx workspace & Native Federation'],
      },
      ai: {
        label: 'AI Interfaces & Agentic Systems',
        base: 90,
        terms: [],
        notes: ['LangGraph routing, RAG streaming & WebMCP'],
      },
      quality: {
        label: 'Design Systems, Testing & Performance',
        base: 91,
        terms: [],
        notes: ['40% UI deduplication, Playwright & CWV'],
      },
      fullstack: {
        label: 'API, Cloud & Delivery Tooling',
        base: 84,
        terms: [],
        notes: ['NestJS 11, Supabase PostgreSQL, Docker & CI/CD'],
      },
    };

    for (const rule of matchedRules) {
      const dim = baseDims[rule.dimension];
      dim.terms.push(rule.label);
      if (rule.status === 'gap') {
        dim.base = Math.min(dim.base, 62);
        dim.notes.unshift(`Gap noted: ${rule.label}`);
      } else if (rule.status === 'transferable') {
        dim.base = Math.round((dim.base + rule.confidence) / 2);
      } else {
        dim.base = Math.max(dim.base, rule.confidence);
      }
    }

    const dimensions: CompatibilityDimension[] = Object.entries(baseDims).map(([id, d]) => ({
      id,
      label: d.label,
      score: d.base,
      matchedTerms: d.terms,
      summary: d.notes[0],
    }));

    const requirements: RequirementEvidence[] =
      matchedRules.length > 0
        ? matchedRules.slice(0, 8).map((r) => ({
            requirement: r.label,
            status: r.status,
            confidence: r.confidence,
            evidence: r.evidence,
            source: r.source,
          }))
        : LOCAL_SKILL_RULES.slice(0, 5).map((r) => ({
            requirement: r.label,
            status: r.status,
            confidence: r.confidence,
            evidence: r.evidence,
            source: r.source,
          }));

    const overallScore =
      matchedRules.length > 0
        ? Math.max(
            48,
            Math.min(
              97,
              Math.round(matchedRules.reduce((acc, r) => acc + r.confidence, 0) / matchedRules.length),
            ),
          )
        : 92;

    const gapCount = matchedRules.filter((r) => r.status === 'gap').length;
    const verdict =
      overallScore >= 90 && gapCount === 0
        ? 'High Alignment • Direct Enterprise Proof'
        : overallScore >= 78
          ? 'Strong Match • Verified Production Delivery'
          : 'Partial Overlap • Strong Frontend & AI Core';

    const compatibility: CompatibilityChartData = {
      overallScore,
      verdict,
      summary:
        matchedRules.length > 0
          ? `Analyzed ${matchedRules.length} technical requirement signal${matchedRules.length > 1 ? 's' : ''} against Vishnu's verified production experience and live architecture.`
          : 'Baseline capability profile computed across verified enterprise delivery at AVEVA, ACI Logistix, and Maistering B.V.',
      detectedKeywords: matchedRules.map((r) => r.label),
      dimensions,
      requirements,
    };

    const tokens = Array.from(
      new Set([
        ...q.replace(/[^a-z0-9+#./\s-]/g, ' ').split(/\s+/).filter((w) => w.length >= 2),
        ...matchedRules.flatMap((r) =>
          r.label.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 2),
        ),
      ]),
    );

    const rankedExperience: DynamicExperienceItem[] = experience
      .map((item, idx) => {
        const tech = item.tech || [];
        const blob = `${item.role} ${item.company} ${item.highlights.join(' ')} ${tech.join(' ')}`.toLowerCase();
        const matchedTech = tech.filter((t) =>
          tokens.some((tok) => t.toLowerCase().includes(tok) || tok.includes(t.toLowerCase())),
        );
        const hits = tokens.reduce((sum, tok) => (blob.includes(tok) ? sum + 1 : sum), 0);
        return {
          ...item,
          matchedTech,
          relevanceScore: matchedTech.length * 10 + hits + (3 - idx),
        };
      })
      .sort((a, b) => b.relevanceScore - a.relevanceScore);

    const rankedProjects: DynamicProjectItem[] = projects
      .map((p) => {
        const blob = `${p.title} ${p.description} ${p.category} ${p.tech.join(' ')}`.toLowerCase();
        const matchedTech = p.tech.filter((t) =>
          tokens.some((tok) => t.toLowerCase().includes(tok) || tok.includes(t.toLowerCase())),
        );
        const hits = tokens.reduce((sum, tok) => (blob.includes(tok) ? sum + 1 : sum), 0);
        return { project: p, matchedTech, score: matchedTech.length * 10 + hits };
      })
      .sort((a, b) => b.score - a.score)
      .map(({ project, matchedTech }) => ({
        id: project.id,
        title: project.title,
        description: project.description,
        role: project.role,
        tech: project.tech,
        matchedTech,
        highlights: project.highlights,
        github: project.github,
        liveDemo: project.liveDemo,
        category: project.category,
      }));

    const rankedDemos: DynamicDemoItem[] = demos
      .map((d) => {
        const blob = `${d.title} ${d.description} ${d.tech.join(' ')} ${d.tags.join(' ')}`.toLowerCase();
        const matchedTech = d.tech.filter((t) =>
          tokens.some((tok) => t.toLowerCase().includes(tok) || tok.includes(t.toLowerCase())),
        );
        const hits = tokens.reduce((sum, tok) => (blob.includes(tok) ? sum + 1 : sum), 0);
        return { demo: d, matchedTech, score: matchedTech.length * 10 + hits };
      })
      .sort((a, b) => b.score - a.score)
      .map(({ demo, matchedTech }) => ({
        id: demo.id,
        title: demo.title,
        description: demo.description,
        type: demo.type,
        url: demo.url,
        deeplink: `/demos?demo=${encodeURIComponent(demo.id)}`,
        tech: demo.tech,
        matchedTech,
        tags: demo.tags,
      }));

    const matchedSkills: DynamicSkillGroup[] = skills.map((cat) => ({
      category: cat.category,
      categoryLabel: cat.categoryLabel,
      items: cat.items,
      matchedItems: cat.items.filter((item) =>
        tokens.some((tok) => item.toLowerCase().includes(tok) || tok.includes(item.toLowerCase())),
      ),
    }));

    const offDomainTerm = offDomainMatch ? offDomainMatch[1] : null;
    const headline =
      intent === 'off_domain'
        ? visitorOrg
          ? `${visitorOrg}: The Only Stacks I Serve Are Angular, React & Nx 🍳`
          : 'Wrong Toolbelt, Same Builder Energy 🛠️'
        : intent === 'role_evaluation'
          ? `${overallScore}% Alignment — ${verdict}`
          : intent === 'architecture_deep_dive'
            ? 'Enterprise Frontend & Monorepo Architecture Blueprint'
            : intent === 'ai_systems'
              ? 'Production AI Interfaces, LangGraph Routing & WebMCP'
              : intent === 'delivery_impact'
                ? 'Quantified Enterprise Delivery & Modernization Impact'
                : 'Senior Frontend Engineer • UI & AI Architect';

    const wittyBio =
      'Quick intro while you’re here: Vishnu Thankappan (@techiewithbeard) is a Bangalore-based Senior Frontend Engineer & UI/AI Architect with 7+ years turning espresso into enterprise Angular 22, React 19 microfrontends, Nx monorepos (-30% CI/CD at AVEVA, -42% bundle size at ACI Logistix), and LangGraph AI interfaces.';
    const narrative =
      intent === 'off_domain'
        ? `Plot twist: Vishnu can orchestrate 5+ enterprise apps in an Nx monorepo, but his superpowers stay strictly inside browsers and TypeScript compilers—not ${offDomainTerm || 'non-software roles'}! ${wittyBio}`
        : intent === 'role_evaluation'
          ? `Evaluated your requirements (${compatibility.detectedKeywords.slice(0, 4).join(', ') || 'Frontend Architecture & AI'}) against Vishnu's verified 7+ year production history.`
          : profile.summary;

    const summarySection: DynamicSectionBlock = {
      id: 'summary-hero',
      type: 'summary_hero',
      eyebrow: personaLabel,
      headline,
      narrative,
      personaLabel,
      keyHighlights:
        compatibility.detectedKeywords.length > 0
          ? compatibility.detectedKeywords.slice(0, 5)
          : ['7+ Years Experience', 'Angular 22 & React 19', 'Nx Monorepos', 'LangGraph & WebMCP'],
      quickActions: [
        { label: 'Explore Live Demos', href: '/demos', variant: 'primary' },
        { label: 'LinkedIn', href: profile.linkedin, external: true, variant: 'secondary' },
        { label: 'GitHub', href: profile.github, external: true, variant: 'secondary' },
      ],
    };

    const compatibilitySection: DynamicSectionBlock = {
      id: 'compatibility-chart',
      type: 'compatibility_chart',
      title: 'Requirement Compatibility & Evidence Matrix',
      subtitle: 'Calibrated capability alignment mapped directly to verified enterprise delivery and live systems.',
      data: compatibility,
    };

    const metricsSection: DynamicSectionBlock = {
      id: 'metrics-strip',
      type: 'metrics_strip',
      title: 'Verified Delivery Metrics',
      items: [
        { value: '7+ yrs', label: 'Enterprise Engineering', context: 'AVEVA, ACI Logistix, Maistering B.V' },
        { value: '25–35%', label: 'Faster CI/CD Pipelines', context: 'Nx affected graph caching across 5+ apps' },
        { value: '30–40%', label: 'UI Code Deduplicated', context: 'Shared design system & token libraries' },
        { value: '42%', label: 'Bundle Size Reduction', context: 'Legacy AngularJS → Angular migration' },
      ],
    };

    const experienceSection: DynamicSectionBlock = {
      id: 'experience-timeline',
      type: 'experience_timeline',
      title: 'Most Relevant Career Proof',
      subtitle: 'Ranked by alignment with your query; matched technologies are highlighted.',
      items: rankedExperience,
    };

    const skillsSection: DynamicSectionBlock = {
      id: 'skills-matrix',
      type: 'skills_matrix',
      title: 'Technical Capability Matrix',
      subtitle: 'Verified competencies grouped by architectural domain.',
      groups: matchedSkills,
    };

    const projectsSection: DynamicSectionBlock = {
      id: 'projects-showcase',
      type: 'projects_showcase',
      title: 'Relevant Architectural Case Studies',
      subtitle: 'Production platforms, monorepo transformations, and AI applications.',
      items: rankedProjects.slice(0, 3),
    };

    const demosSection: DynamicSectionBlock = {
      id: 'live-demos',
      type: 'live_demos',
      title: 'Interactive Live Demos',
      subtitle: 'Explore running microfrontends and LangGraph agent workflows.',
      items: rankedDemos.slice(0, 3),
    };

    const contactSection: DynamicSectionBlock = {
      id: 'contact-cta',
      type: 'contact_cta',
      title: 'Continue the Conversation',
      description: 'Connect directly for architectural discussions, technical walkthroughs, or engineering collaboration.',
      email: profile.email,
      linkedin: profile.linkedin,
      github: profile.github,
    };

    const sections: DynamicSectionBlock[] =
      intent === 'off_domain'
        ? [summarySection, metricsSection, demosSection, contactSection]
        : intent === 'role_evaluation'
          ? [summarySection, compatibilitySection, metricsSection, experienceSection, projectsSection, skillsSection, demosSection, contactSection]
          : intent === 'ai_systems'
            ? [summarySection, demosSection, compatibilitySection, projectsSection, skillsSection, contactSection]
            : [summarySection, metricsSection, compatibilitySection, experienceSection, demosSection, skillsSection, contactSection];

    return {
      query,
      persona,
      personaLabel,
      intent,
      generationMode: 'client-resilient',
      generatedAt: new Date().toISOString(),
      suggestedFollowUps: [
        'Evaluating for Lead Frontend Architect: Angular, Nx Monorepo, Design Systems, CI/CD, Playwright',
        'Show me React 19 microfrontend and LangGraph AI systems',
        'Compare enterprise impact across AVEVA, ACI Logistix, and Maistering B.V',
      ],
      sections,
    };
  }
}

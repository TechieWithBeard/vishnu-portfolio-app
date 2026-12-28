import {
  BadRequestException,
  Body,
  Controller,
  Logger,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminAuthGuard } from '../guards/admin-auth.guard';

export type AdminAiAction =
  | 'autocomplete_skills'
  | 'polish_summary'
  | 'polish_experience';

export interface AdminAiAssistRequest {
  action: AdminAiAction;
  // autocomplete_skills
  categoryLabel?: string;
  existingSkills?: string[];
  query?: string;
  // polish_summary
  text?: string;
  title?: string;
  name?: string;
  // polish_experience
  highlights?: string[];
  role?: string;
  company?: string;
  tech?: string[];
}

const SKILL_CATALOG: Array<{ keywords: RegExp; skills: string[] }> = [
  {
    keywords: /frontend|ui|framework|web|architecture/i,
    skills: [
      'Angular 22',
      'React 19',
      'Next.js',
      'TypeScript',
      'Nx Monorepos',
      'Native Federation',
      'Microfrontends',
      'Design Systems',
      'Signals & RxJS',
      'Tailwind CSS',
      'Web Components',
      'Core Web Vitals',
      'WCAG 2.2 AA',
      'CSS Architecture',
      'Vite',
    ],
  },
  {
    keywords: /ai|llm|agent|ml|intelligent|rag/i,
    skills: [
      'LangGraph',
      'LangChain',
      'RAG Pipelines',
      'WebMCP',
      'Model Context Protocol (MCP)',
      'Vercel AI SDK',
      'Streaming UIs',
      'Prompt Engineering',
      'Structured Outputs (JSON Schema)',
      'Vector Databases (ChromaDB / pgvector)',
      'LLM Evaluation',
      'OpenAI API',
      'Ollama Local Inference',
    ],
  },
  {
    keywords: /test|quality|qa|a11y|accessibility/i,
    skills: [
      'Playwright',
      'Cypress',
      'Jest',
      'Vitest',
      'Testing Library',
      'Jasmine & Karma',
      'WCAG 2.2 AA Accessibility',
      'Lighthouse & CWV Auditing',
      'Visual Regression Testing',
      'Storybook Interaction Tests',
      'Contract Testing',
    ],
  },
  {
    keywords: /tool|cloud|devops|platform|backend|api/i,
    skills: [
      'NestJS',
      'Node.js',
      'FastAPI',
      'Supabase PostgreSQL',
      'Docker',
      'GitHub Actions CI/CD',
      'Azure Artifacts',
      'Azure DevOps',
      'Vercel',
      'Render',
      'REST & GraphQL APIs',
      'Content Security Policy (CSP)',
      'Webpack & Vite',
    ],
  },
  {
    keywords: /state|mobile|cross|pwa/i,
    skills: [
      'NgRx & Signals Store',
      'TanStack Query',
      'Zustand',
      'Zoneless Angular',
      'Ionic Framework',
      'PWA & Offline First',
      'Service Workers',
      'WebSockets & SSE',
      'RxJS State Patterns',
    ],
  },
];

@Controller('admin')
export class AdminAiController {
  private readonly logger = new Logger(AdminAiController.name);

  @Post('ai-assist')
  @UseGuards(AdminAuthGuard)
  async aiAssist(@Body() body: AdminAiAssistRequest) {
    if (!body || !body.action) {
      throw new BadRequestException('action is required.');
    }

    switch (body.action) {
      case 'autocomplete_skills':
        return this.handleAutocompleteSkills(body);
      case 'polish_summary':
        return this.handlePolishSummary(body);
      case 'polish_experience':
        return this.handlePolishExperience(body);
      default:
        throw new BadRequestException(`Unsupported action: ${String((body as any).action)}`);
    }
  }

  private async handleAutocompleteSkills(body: AdminAiAssistRequest) {
    const categoryLabel = (body.categoryLabel || 'Engineering').trim().slice(0, 120);
    const query = (body.query || '').trim().slice(0, 100);
    const existing = Array.isArray(body.existingSkills)
      ? body.existingSkills.map((s) => String(s || '').trim()).filter(Boolean)
      : [];
    const existingLower = new Set(existing.map((s) => s.toLowerCase()));

    const llmResult = await this.callJsonLlm<{ suggestions?: string[] }>(
      'You are an engineering taxonomy assistant. Return strictly valid JSON: {"suggestions": ["Skill 1", ...]}. Suggest 6 concise, real-world technical skills relevant to the category and partial query. Never repeat existing skills.',
      JSON.stringify({ categoryLabel, query, existingSkills: existing }),
    );

    if (llmResult?.data?.suggestions && Array.isArray(llmResult.data.suggestions)) {
      const filtered = llmResult.data.suggestions
        .map((s) => String(s || '').trim())
        .filter((s) => s.length > 0 && s.length <= 60 && !existingLower.has(s.toLowerCase()))
        .slice(0, 8);
      if (filtered.length > 0) {
        return {
          action: 'autocomplete_skills',
          suggestions: filtered,
          provider: llmResult.provider,
        };
      }
    }

    return {
      action: 'autocomplete_skills',
      suggestions: this.fallbackSkillSuggestions(categoryLabel, query, existingLower),
      provider: 'Curated Taxonomy Engine',
    };
  }

  private async handlePolishSummary(body: AdminAiAssistRequest) {
    const raw = (body.text || '').trim().slice(0, 3000);
    if (!raw) {
      throw new BadRequestException('text is required for polish_summary.');
    }

    const llmResult = await this.callJsonLlm<{ polishedText?: string }>(
      'You are a concise executive technical editor. Rewrite the portfolio bio/summary into 2–3 crisp, high-impact sentences highlighting architecture ownership, scale, and measurable outcomes. Preserve all real facts and numbers; never invent metrics or use the words "recruiter" or "open to opportunities". Return strictly valid JSON: {"polishedText": "..."}.',
      JSON.stringify({
        name: body.name || '',
        title: body.title || '',
        summary: raw,
      }),
    );

    if (llmResult?.data?.polishedText?.trim()) {
      return {
        action: 'polish_summary',
        polishedText: llmResult.data.polishedText.trim(),
        provider: llmResult.provider,
      };
    }

    return {
      action: 'polish_summary',
      polishedText: this.fallbackPolishSummary(raw),
      provider: 'Deterministic Editor',
    };
  }

  private async handlePolishExperience(body: AdminAiAssistRequest) {
    const rawHighlights = Array.isArray(body.highlights)
      ? body.highlights.map((h) => String(h || '').trim()).filter(Boolean).slice(0, 12)
      : [];

    if (rawHighlights.length === 0) {
      throw new BadRequestException('At least one highlight bullet is required.');
    }

    const llmResult = await this.callJsonLlm<{
      polishedHighlights?: string[];
      suggestedTech?: string[];
    }>(
      'You are a Staff Engineering resume editor. Polish each bullet point for a portfolio experience entry so it starts with a strong engineering action verb, reads crisply, and emphasizes architectural impact and any existing metrics. Do NOT invent numbers or employers. Also suggest up to 4 missing relevant technologies mentioned or implied. Return strictly valid JSON: {"polishedHighlights": ["..."], "suggestedTech": ["..."]}.',
      JSON.stringify({
        role: body.role || '',
        company: body.company || '',
        tech: Array.isArray(body.tech) ? body.tech : [],
        highlights: rawHighlights,
      }),
    );

    if (
      llmResult?.data?.polishedHighlights &&
      Array.isArray(llmResult.data.polishedHighlights) &&
      llmResult.data.polishedHighlights.length > 0
    ) {
      return {
        action: 'polish_experience',
        polishedHighlights: llmResult.data.polishedHighlights
          .map((h) => String(h || '').trim())
          .filter(Boolean),
        suggestedTech: Array.isArray(llmResult.data.suggestedTech)
          ? llmResult.data.suggestedTech.map((t) => String(t || '').trim()).filter(Boolean).slice(0, 6)
          : [],
        provider: llmResult.provider,
      };
    }

    return {
      action: 'polish_experience',
      polishedHighlights: rawHighlights.map((h) => this.fallbackPolishBullet(h)),
      suggestedTech: [],
      provider: 'Deterministic Editor',
    };
  }

  private fallbackSkillSuggestions(
    categoryLabel: string,
    query: string,
    existingLower: Set<string>,
  ): string[] {
    const q = query.toLowerCase();
    const matchedBuckets = SKILL_CATALOG.filter((b) => b.keywords.test(categoryLabel));
    const pool =
      matchedBuckets.length > 0
        ? [
            ...matchedBuckets.flatMap((b) => b.skills),
            ...SKILL_CATALOG.flatMap((b) => b.skills),
          ]
        : SKILL_CATALOG.flatMap((b) => b.skills);

    const unique: string[] = [];
    const seen = new Set<string>(existingLower);

    for (const skill of pool) {
      const lower = skill.toLowerCase();
      if (seen.has(lower)) continue;
      if (q && !lower.includes(q)) continue;
      seen.add(lower);
      unique.push(skill);
      if (unique.length >= 8) break;
    }

    if (unique.length === 0 && q) {
      const titled = query
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      if (!seen.has(titled.toLowerCase())) {
        unique.push(titled);
      }
    }

    return unique;
  }

  private fallbackPolishSummary(raw: string): string {
    const cleaned = raw
      .replace(/\s+/g, ' ')
      .replace(/\bi am\b/gi, 'Seasoned')
      .replace(/\bpassionate about\b/gi, 'focused on')
      .trim();
    const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
  }

  private fallbackPolishBullet(bullet: string): string {
    let cleaned = bullet
      .replace(/^[-*•\u2022]+\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();
    cleaned = cleaned
      .replace(/^worked on\b/i, 'Engineered')
      .replace(/^helped (?:to |with )?/i, 'Collaborated to deliver ')
      .replace(/^responsible for\b/i, 'Owned')
      .replace(/^did\b/i, 'Executed')
      .replace(/^made\b/i, 'Built');
    if (!cleaned) return bullet;
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
  }

  private async callJsonLlm<T>(
    systemPrompt: string,
    userPrompt: string,
  ): Promise<{ data: T; provider: string } | null> {
    const openAiKey = (process.env['OPENAI_API_KEY'] || '').trim();
    const isProd = Boolean(process.env['RENDER']) || process.env['NODE_ENV'] === 'production';

    if (openAiKey) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: process.env['OPENAI_MODEL'] || 'gpt-4o-mini',
            temperature: 0.25,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (res.ok) {
          const json = (await res.json()) as any;
          const content = json?.choices?.[0]?.message?.content;
          if (typeof content === 'string') {
            return {
              data: JSON.parse(content) as T,
              provider: `OpenAI ${process.env['OPENAI_MODEL'] || 'gpt-4o-mini'}`,
            };
          }
        }
      } catch (err: any) {
        this.logger.warn(`Admin AI OpenAI assist fallback: ${err.message}`);
      }
    }

    if (!isProd && process.env['JEST_WORKER_ID'] === undefined) {
      const ollamaUrl = (process.env['OLLAMA_URL'] || 'http://localhost:11434').replace(/\/$/, '');
      const ollamaModel = process.env['OLLAMA_MODEL'] || 'llama3.1:8b';
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 10000);
        const res = await fetch(`${ollamaUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: ollamaModel,
            stream: false,
            format: 'json',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (res.ok) {
          const json = (await res.json()) as any;
          const content = json?.message?.content;
          if (typeof content === 'string') {
            return {
              data: JSON.parse(content) as T,
              provider: `Ollama ${ollamaModel}`,
            };
          }
        }
      } catch {
        // Local Ollama not running; fall through cleanly
      }
    }

    return null;
  }
}

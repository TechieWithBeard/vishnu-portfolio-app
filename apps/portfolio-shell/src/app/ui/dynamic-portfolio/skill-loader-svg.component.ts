import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type SkillTheme = 'ai' | 'architecture' | 'frontend' | 'testing' | 'general';

interface SkillLoaderMeta {
  theme: SkillTheme;
  badge: string;
  headline: string;
  subline: string;
}

@Component({
  selector: 'app-skill-loader-svg',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="skill-loader" role="status" aria-live="polite">
      <div class="svg-stage" aria-hidden="true">
        @switch (meta().theme) {
          @case ('ai') {
            <!-- Funky Neural Agent & Token Synapse Graph -->
            <svg viewBox="0 0 260 120" width="260" height="120" class="funky-svg">
              <defs>
                <linearGradient id="sl-ai-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#38bdf8" />
                  <stop offset="100%" stop-color="#a78bfa" />
                </linearGradient>
              </defs>
              <!-- Pulsing Orbit Ring -->
              <ellipse cx="130" cy="60" rx="84" ry="34" fill="none" stroke="url(#sl-ai-grad)" stroke-opacity="0.32" stroke-width="1.5" stroke-dasharray="6 6" class="spin-dash" />
              <!-- Synapse Paths -->
              <path d="M52,38 Q92,50 130,60 M52,84 Q92,70 130,60 M208,38 Q168,50 130,60 M208,84 Q168,70 130,60"
                    fill="none" stroke="url(#sl-ai-grad)" stroke-width="2" stroke-dasharray="10 6" class="flow-dash" />
              <!-- Outer Agent Nodes -->
              <circle cx="52" cy="38" r="10" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" class="bob-a" />
              <circle cx="52" cy="84" r="9" fill="#0f172a" stroke="#a78bfa" stroke-width="2.2" class="bob-b" />
              <circle cx="208" cy="38" r="9" fill="#0f172a" stroke="#34d399" stroke-width="2.2" class="bob-b" />
              <circle cx="208" cy="84" r="10" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" class="bob-a" />
              <!-- Central Pulsing Hex Core -->
              <g class="pulse-core">
                <polygon points="130,34 152,47 152,73 130,86 108,73 108,47" fill="url(#sl-ai-grad)" fill-opacity="0.2" stroke="url(#sl-ai-grad)" stroke-width="2.4" />
                <text x="130" y="65" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="800" font-family="monospace">AI</text>
              </g>
              <!-- Floating Token Sparks -->
              <circle cx="92" cy="26" r="3" fill="#38bdf8" class="twinkle-1" />
              <circle cx="172" cy="95" r="3.5" fill="#a78bfa" class="twinkle-2" />
              <circle cx="174" cy="24" r="2.5" fill="#34d399" class="twinkle-3" />
            </svg>
          }

          @case ('architecture') {
            <!-- Funky Nx Monorepo & Microfrontend Dependency Graph -->
            <svg viewBox="0 0 260 120" width="260" height="120" class="funky-svg">
              <defs>
                <linearGradient id="sl-nx-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#06b6d4" />
                  <stop offset="100%" stop-color="#6366f1" />
                </linearGradient>
              </defs>
              <!-- Dependency Graph Edges -->
              <path d="M58,60 L118,32 M58,60 L118,88 M142,32 L202,60 M142,88 L202,60 M130,44 L130,76"
                    fill="none" stroke="url(#sl-nx-grad)" stroke-width="2.2" stroke-dasharray="8 6" class="flow-dash" />
              <!-- Root Shell Block -->
              <g class="bob-a">
                <rect x="34" y="42" width="44" height="36" rx="9" fill="#0f172a" stroke="#06b6d4" stroke-width="2.2" />
                <text x="56" y="64" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="800" font-family="monospace">APP</text>
              </g>
              <!-- Shared Lib Nodes -->
              <g class="bob-b">
                <rect x="108" y="14" width="44" height="32" rx="8" fill="#0f172a" stroke="#818cf8" stroke-width="2.2" />
                <text x="130" y="34" text-anchor="middle" fill="#c7d2fe" font-size="10.5" font-weight="800" font-family="monospace">UI</text>
              </g>
              <g class="bob-a">
                <rect x="108" y="74" width="44" height="32" rx="8" fill="#0f172a" stroke="#34d399" stroke-width="2.2" />
                <text x="130" y="94" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="800" font-family="monospace">LIB</text>
              </g>
              <!-- Federated Remote Node -->
              <g class="pulse-core">
                <rect x="184" y="42" width="46" height="36" rx="9" fill="url(#sl-nx-grad)" fill-opacity="0.22" stroke="#38bdf8" stroke-width="2.2" />
                <text x="207" y="64" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800" font-family="monospace">MFE</text>
              </g>
            </svg>
          }

          @case ('frontend') {
            <!-- Funky Live UI Blueprint & Component Snap Builder -->
            <svg viewBox="0 0 260 120" width="260" height="120" class="funky-svg">
              <!-- Mini Browser Frame -->
              <rect x="44" y="14" width="172" height="92" rx="12" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="2" />
              <line x1="44" y1="32" x2="216" y2="32" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.5" />
              <circle cx="58" cy="23" r="3" fill="#f43f5e" />
              <circle cx="69" cy="23" r="3" fill="#f59e0b" />
              <circle cx="80" cy="23" r="3" fill="#10b981" />
              <!-- Snapping UI Cards -->
              <rect x="56" y="42" width="68" height="24" rx="6" fill="#38bdf8" fill-opacity="0.22" stroke="#38bdf8" stroke-width="1.8" class="snap-a" />
              <rect x="132" y="42" width="72" height="52" rx="6" fill="#818cf8" fill-opacity="0.2" stroke="#818cf8" stroke-width="1.8" class="snap-b" />
              <rect x="56" y="72" width="68" height="22" rx="6" fill="#34d399" fill-opacity="0.2" stroke="#34d399" stroke-width="1.8" class="snap-c" />
              <!-- Bouncing Vector Cursor -->
              <g class="cursor-hop">
                <polygon points="154,66 154,84 160,79 166,87 169,85 163,77 170,76" fill="#38bdf8" stroke="#0f172a" stroke-width="1.4" />
              </g>
            </svg>
          }

          @case ('testing') {
            <!-- Funky CI/CD Radar & Green Check Pipeline -->
            <svg viewBox="0 0 260 120" width="260" height="120" class="funky-svg">
              <!-- Pipeline Rail -->
              <line x1="36" y1="60" x2="224" y2="60" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="2.5" stroke-dasharray="6 5" class="flow-dash" />
              <!-- Stage 1 -->
              <g class="bob-a">
                <circle cx="58" cy="60" r="18" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />
                <path d="M51,60 L56,65 L66,54" fill="none" stroke="#34d399" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
              </g>
              <!-- Center Radar Sweep -->
              <g>
                <circle cx="130" cy="60" r="28" fill="#38bdf8" fill-opacity="0.08" stroke="#38bdf8" stroke-opacity="0.4" stroke-width="1.8" />
                <circle cx="130" cy="60" r="15" fill="none" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="1.4" stroke-dasharray="3 3" />
                <line x1="130" y1="60" x2="130" y2="33" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" class="radar-hand" />
                <circle cx="130" cy="60" r="4" fill="#34d399" />
              </g>
              <!-- Stage 3 -->
              <g class="bob-b">
                <circle cx="202" cy="60" r="18" fill="#0f172a" stroke="#34d399" stroke-width="2.2" />
                <path d="M195,60 L200,65 L210,54" fill="none" stroke="#34d399" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
              </g>
            </svg>
          }

          @default {
            <!-- Funky Multi-Skill Creative Orbit (UI · Nx · AI) -->
            <svg viewBox="0 0 260 120" width="260" height="120" class="funky-svg">
              <defs>
                <linearGradient id="sl-gen-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#38bdf8" />
                  <stop offset="50%" stop-color="#818cf8" />
                  <stop offset="100%" stop-color="#34d399" />
                </linearGradient>
              </defs>
              <circle cx="130" cy="60" r="42" fill="none" stroke="url(#sl-gen-grad)" stroke-opacity="0.3" stroke-width="1.8" stroke-dasharray="7 6" class="spin-dash" />
              <!-- Orbiting Skill Badges -->
              <g class="bob-a">
                <rect x="44" y="44" width="40" height="28" rx="9" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />
                <text x="64" y="62" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="800" font-family="monospace">UI</text>
              </g>
              <g class="pulse-core">
                <circle cx="130" cy="60" r="22" fill="url(#sl-gen-grad)" fill-opacity="0.2" stroke="url(#sl-gen-grad)" stroke-width="2.4" />
                <text x="130" y="65" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="800" font-family="monospace">Nx</text>
              </g>
              <g class="bob-b">
                <rect x="176" y="44" width="40" height="28" rx="9" fill="#0f172a" stroke="#a78bfa" stroke-width="2" />
                <text x="196" y="62" text-anchor="middle" fill="#c4b5fd" font-size="11" font-weight="800" font-family="monospace">AI</text>
              </g>
              <circle cx="102" cy="24" r="3" fill="#34d399" class="twinkle-1" />
              <circle cx="162" cy="94" r="3.5" fill="#38bdf8" class="twinkle-2" />
            </svg>
          }
        }
      </div>

      <div class="loader-copy">
        <span class="loader-badge">{{ meta().badge }}</span>
        <strong class="loader-headline">{{ meta().headline }}</strong>
        <span class="loader-subline">{{ meta().subline }}</span>
      </div>
    </div>
  `,
  styles: [
    `
      .skill-loader {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 0.75rem;
        padding: 1.5rem 1rem;
      }

      .svg-stage {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .funky-svg {
        max-inline-size: 100%;
        height: auto;
        overflow: visible;
      }

      .loader-copy {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.3rem;
      }

      .loader-badge {
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--color-accent);
        background: var(--color-accent-subtle);
        padding: 0.2rem 0.65rem;
        border-radius: 999px;
      }

      .loader-headline {
        font-size: 0.98rem;
        color: var(--color-text-primary);
      }

      .loader-subline {
        font-size: 0.8rem;
        color: var(--color-text-muted);
      }

      .flow-dash {
        animation: dashFlow 1.4s linear infinite;
      }

      .spin-dash {
        animation: dashFlow 3.2s linear infinite;
      }

      .bob-a {
        animation: funkyBob 1.9s ease-in-out infinite;
      }

      .bob-b {
        animation: funkyBob 2.2s ease-in-out infinite reverse;
      }

      .pulse-core {
        transform-box: fill-box;
        transform-origin: center;
        animation: corePulse 1.6s ease-in-out infinite;
      }

      .snap-a {
        animation: cardSnap 1.8s ease-in-out infinite;
      }

      .snap-b {
        animation: cardSnap 1.8s ease-in-out 0.25s infinite;
      }

      .snap-c {
        animation: cardSnap 1.8s ease-in-out 0.5s infinite;
      }

      .cursor-hop {
        animation: cursorMove 2s ease-in-out infinite;
      }

      .radar-hand {
        transform-origin: 130px 60px;
        animation: radarSweep 1.6s linear infinite;
      }

      .twinkle-1 {
        animation: twinkle 1.2s ease-in-out infinite;
      }

      .twinkle-2 {
        animation: twinkle 1.5s ease-in-out 0.35s infinite;
      }

      .twinkle-3 {
        animation: twinkle 1.35s ease-in-out 0.6s infinite;
      }

      @keyframes dashFlow {
        to {
          stroke-dashoffset: -32;
        }
      }

      @keyframes funkyBob {
        0%,
        100% {
          transform: translateY(0px);
        }
        50% {
          transform: translateY(-6px);
        }
      }

      @keyframes corePulse {
        0%,
        100% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.07);
        }
      }

      @keyframes cardSnap {
        0%,
        100% {
          transform: translateY(0px);
          opacity: 0.85;
        }
        50% {
          transform: translateY(-4px);
          opacity: 1;
        }
      }

      @keyframes cursorMove {
        0%,
        100% {
          transform: translate(0px, 0px);
        }
        50% {
          transform: translate(-26px, -16px);
        }
      }

      @keyframes radarSweep {
        to {
          transform: rotate(360deg);
        }
      }

      @keyframes twinkle {
        0%,
        100% {
          opacity: 0.25;
          transform: scale(0.8);
        }
        50% {
          opacity: 1;
          transform: scale(1.25);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .flow-dash,
        .spin-dash,
        .bob-a,
        .bob-b,
        .pulse-core,
        .snap-a,
        .snap-b,
        .snap-c,
        .cursor-hop,
        .radar-hand,
        .twinkle-1,
        .twinkle-2,
        .twinkle-3 {
          animation: none;
        }
      }
    `,
  ],
})
export class SkillLoaderSvgComponent {
  readonly query = input<string>('');

  protected readonly meta = computed<SkillLoaderMeta>(() => {
    const q = (this.query() || '').toLowerCase();

    if (/\b(ai|llm|langgraph|langchain|rag|mcp|webmcp|agent|gpt|openai|ml|chroma|vector)\b/.test(q)) {
      return {
        theme: 'ai',
        badge: 'AI & Agentic Systems',
        headline: 'Wiring neural agent graphs & WebMCP tools…',
        subline: 'Matching LangGraph routing, RAG demos, and streaming UI proof',
      };
    }

    if (/\b(nx|monorepo|microfrontend|federation|architect|scale|migration|enterprise|system)\b/.test(q)) {
      return {
        theme: 'architecture',
        badge: 'Architecture & Monorepos',
        headline: 'Tracing Nx workspace graphs & federated modules…',
        subline: 'Pulling AVEVA, ACI Logistix & Maistering architecture metrics',
      };
    }

    if (/\b(playwright|cypress|test|testing|qa|ci|cd|devops|docker|cloud|azure|security|csp|performance|cwv)\b/.test(q)) {
      return {
        theme: 'testing',
        badge: 'Quality, Security & Delivery',
        headline: 'Sweeping CI/CD pipelines & reliability telemetry…',
        subline: 'Verifying Playwright E2E, CSP security, and Core Web Vitals proof',
      };
    }

    if (/\b(angular|react|frontend|front-end|ui|ux|css|design|typescript|component|signal|accessibility|a11y|next)\b/.test(q)) {
      return {
        theme: 'frontend',
        badge: 'Frontend & Design Systems',
        headline: 'Snapping Angular & React design-system blocks…',
        subline: 'Scoring framework depth and shared UI library impact',
      };
    }

    return {
      theme: 'general',
      badge: 'Generative UI Composer',
      headline: 'Composing your tailored portfolio view…',
      subline: 'Selecting verified experience, skills, and live demos for your query',
    };
  });
}

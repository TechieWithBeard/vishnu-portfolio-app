import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DynamicSectionBlock } from '../../services/dynamic-ui.service';

@Component({
  selector: 'app-dynamic-sections-block',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let block = section();
    @switch (block.type) {
      @case ('summary_hero') {
        <section class="card summary-hero-card">
          <div class="summary-top">
            <span class="eyebrow">{{ block.eyebrow }}</span>
            <h1 id="dynamic-results-heading" tabindex="-1" class="summary-headline">{{ block.headline }}</h1>
            <p class="summary-narrative">{{ block.narrative }}</p>
          </div>
          @if (block.keyHighlights.length > 0) {
            <div class="tag-row">
              @for (item of block.keyHighlights; track item) {
                <span class="tag tag-ai">{{ item }}</span>
              }
            </div>
          }
          <div class="summary-actions">
            @for (action of block.quickActions; track action.label) {
              @if (action.external) {
                <a
                  class="btn btn-sm"
                  [class.btn-primary]="action.variant === 'primary'"
                  [class.btn-secondary]="action.variant !== 'primary'"
                  [href]="action.href"
                  target="_blank"
                  rel="noreferrer"
                >
                  {{ action.label }} ↗
                </a>
              } @else {
                <a
                  class="btn btn-sm"
                  [class.btn-primary]="action.variant === 'primary'"
                  [class.btn-secondary]="action.variant !== 'primary'"
                  [routerLink]="action.href"
                >
                  {{ action.label }} →
                </a>
              }
            }
          </div>
        </section>
      }

      @case ('metrics_strip') {
        <section aria-label="Verified engineering metrics">
          <h2 class="block-heading">{{ block.title }}</h2>
          <div class="metrics-strip dyn-metrics">
            @for (metric of block.items; track metric.label) {
              <div class="metric-item">
                <span class="metric-number">{{ metric.value }}</span>
                <span class="metric-label">{{ metric.label }}</span>
                @if (metric.context) {
                  <span class="metric-context">{{ metric.context }}</span>
                }
              </div>
            }
          </div>
        </section>
      }

      @case ('experience_timeline') {
        <section>
          <div class="block-head">
            <h2 class="block-heading">{{ block.title }}</h2>
            <p class="block-sub">{{ block.subtitle }}</p>
          </div>
          <div class="exp-stack">
            @for (exp of block.items; track exp.id) {
              <article class="card exp-card">
                <div class="exp-head">
                  <div>
                    <h3 class="exp-role">{{ exp.role }}</h3>
                    <p class="timeline-company">{{ exp.company }}</p>
                  </div>
                  <div class="exp-meta">
                    <span class="tag">{{ exp.period }}</span>
                    @if (exp.location) {
                      <span class="exp-loc">{{ exp.location }}</span>
                    }
                  </div>
                </div>
                <ul class="exp-highlights">
                  @for (h of exp.highlights; track h) {
                    <li>{{ h }}</li>
                  }
                </ul>
                <div class="tag-row">
                  @for (t of exp.tech; track t) {
                    <span class="tag" [class.tag-accent]="exp.matchedTech.includes(t)">
                      {{ t }}
                    </span>
                  }
                </div>
              </article>
            }
          </div>
        </section>
      }

      @case ('skills_matrix') {
        <section>
          <div class="block-head">
            <h2 class="block-heading">{{ block.title }}</h2>
            <p class="block-sub">{{ block.subtitle }}</p>
          </div>
          <div class="grid two">
            @for (group of block.groups; track group.category) {
              <div class="card skill-card">
                <h3 class="skill-cat-title">{{ group.categoryLabel }}</h3>
                <div class="skill-cloud">
                  @for (skill of group.items; track skill) {
                    <span class="tag" [class.tag-accent]="group.matchedItems.includes(skill)">
                      {{ skill }}
                    </span>
                  }
                </div>
              </div>
            }
          </div>
        </section>
      }

      @case ('projects_showcase') {
        <section>
          <div class="block-head">
            <h2 class="block-heading">{{ block.title }}</h2>
            <p class="block-sub">{{ block.subtitle }}</p>
          </div>
          <div class="grid three">
            @for (proj of block.items; track proj.id) {
              <article class="card proj-card">
                <span class="eyebrow">{{ proj.category }}</span>
                <h3 class="proj-title">{{ proj.title }}</h3>
                <p class="proj-desc">{{ proj.description }}</p>
                @if (proj.highlights.length > 0) {
                  <ul class="proj-list">
                    @for (h of proj.highlights.slice(0, 2); track h) {
                      <li>{{ h }}</li>
                    }
                  </ul>
                }
                <div class="tag-row" style="margin-top: auto; padding-top: var(--space-3);">
                  @for (t of proj.tech.slice(0, 5); track t) {
                    <span class="tag" [class.tag-ai]="proj.matchedTech.includes(t)">{{ t }}</span>
                  }
                </div>
                <div class="proj-links">
                  @if (proj.liveDemo) {
                    <a class="btn btn-secondary btn-sm" [routerLink]="proj.liveDemo">Inspect →</a>
                  }
                  @if (proj.github) {
                    <a class="btn btn-ghost btn-sm" [href]="proj.github" target="_blank" rel="noreferrer">GitHub ↗</a>
                  }
                </div>
              </article>
            }
          </div>
        </section>
      }

      @case ('live_demos') {
        <section>
          <div class="block-head">
            <h2 class="block-heading">{{ block.title }}</h2>
            <p class="block-sub">{{ block.subtitle }}</p>
          </div>
          <div class="grid three">
            @for (demo of block.items; track demo.id) {
              <article class="card proj-card">
                <span class="eyebrow">{{ demo.type }}</span>
                <h3 class="proj-title">{{ demo.title }}</h3>
                <p class="proj-desc">{{ demo.description }}</p>
                <div class="tag-row" style="margin-top: auto;">
                  @for (t of demo.tech.slice(0, 4); track t) {
                    <span class="tag" [class.tag-accent]="demo.matchedTech.includes(t)">{{ t }}</span>
                  }
                </div>
                <div class="proj-links">
                  <a class="btn btn-primary btn-sm" [routerLink]="['/demos']" [queryParams]="{ demo: demo.id }">
                    Launch Demo →
                  </a>
                </div>
              </article>
            }
          </div>
        </section>
      }

      @case ('architecture_blueprint') {
        <section class="card">
          <div class="block-head">
            <span class="eyebrow">System Architecture Flow</span>
            <h2 class="block-heading">{{ block.title }}</h2>
            <p class="block-sub">{{ block.subtitle }}</p>
          </div>
          <ol class="arch-flow">
            @for (node of block.nodes; track node.step) {
              <li class="arch-node">
                <span class="arch-step">{{ node.step }}</span>
                <div class="arch-body">
                  <span class="arch-layer">{{ node.layer }}</span>
                  <h3 class="arch-title">{{ node.title }}</h3>
                  <p class="arch-detail">{{ node.detail }}</p>
                  <div class="tag-row">
                    @for (t of node.tags; track t) {
                      <span class="tag tag-accent">{{ t }}</span>
                    }
                  </div>
                </div>
              </li>
            }
          </ol>
        </section>
      }

      @case ('contact_cta') {
        <section class="card cta-card">
          <div class="cta-content">
            <div>
              <h2 class="block-heading" style="margin-bottom: 0.35rem;">{{ block.title }}</h2>
              <p class="block-sub" style="margin-bottom: 0;">{{ block.description }}</p>
            </div>
            <div class="cta-actions">
              <a class="btn btn-primary" routerLink="/contact">Get in Touch →</a>
              <a class="btn btn-secondary" [href]="block.linkedin" target="_blank" rel="noreferrer">LinkedIn ↗</a>
              <button type="button" class="btn btn-ghost" (click)="switchToClassic.emit()">
                View Classic Portfolio
              </button>
            </div>
          </div>
        </section>
      }
    }
  `,
  styles: [`
    .summary-hero-card {
      gap: var(--space-4);
      padding: var(--space-8);
      background: linear-gradient(145deg, color-mix(in srgb, var(--color-accent) 6%, var(--color-bg-elevated)), color-mix(in srgb, var(--color-ai) 4%, var(--color-bg-elevated)));
    }
    .summary-headline { font-size: clamp(1.5rem, 2.8vw, 2.15rem); margin-bottom: var(--space-3); line-height: 1.2; }
    .summary-headline:focus { outline: none; }
    .summary-narrative { margin-bottom: 0; font-size: var(--text-base); max-inline-size: 72ch; }
    .summary-actions { display: flex; flex-wrap: wrap; gap: var(--space-3); padding-top: var(--space-2); }

    .block-head { margin-bottom: var(--space-4); }
    .block-heading { font-size: clamp(1.15rem, 2vw, 1.4rem); margin-bottom: var(--space-1); }
    .block-sub { font-size: var(--text-sm); color: var(--color-text-secondary); margin-bottom: 0; }

    .dyn-metrics { grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); }
    .metric-context { font-size: 0.72rem; color: var(--color-text-secondary); margin-top: 0.25rem; }

    .exp-stack { display: flex; flex-direction: column; gap: var(--space-4); }
    .exp-card { gap: var(--space-3); }
    .exp-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: var(--space-3); }
    .exp-role { font-size: var(--text-lg); margin-bottom: 0.15rem; }
    .exp-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 0.25rem; }
    .exp-loc { font-size: var(--text-xs); color: var(--color-text-muted); }
    .exp-highlights { font-size: var(--text-sm); margin-bottom: var(--space-2); }

    .skill-card { gap: var(--space-3); }
    .skill-cat-title { font-size: var(--text-base); margin-bottom: 0; color: var(--color-accent); }

    .proj-card { gap: var(--space-3); }
    .proj-title { font-size: var(--text-lg); margin-bottom: 0; }
    .proj-desc { font-size: var(--text-sm); margin-bottom: 0; }
    .proj-list { font-size: var(--text-xs); padding-left: 1.1rem; }
    .proj-links { display: flex; flex-wrap: wrap; gap: var(--space-2); padding-top: var(--space-2); }

    .arch-flow {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: var(--space-4);
    }
    .arch-node {
      margin: 0;
      padding: var(--space-4);
      border-radius: var(--radius-lg);
      background: var(--color-bg-subtle);
      border: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .arch-step { font-family: var(--font-mono); font-size: var(--text-xs); font-weight: 800; color: var(--color-accent); }
    .arch-layer { font-size: 0.72rem; font-weight: 600; color: var(--color-ai); text-transform: uppercase; letter-spacing: 0.04em; }
    .arch-title { font-size: var(--text-base); margin: 0.15rem 0 0.25rem; }
    .arch-detail { font-size: var(--text-xs); margin-bottom: var(--space-2); line-height: 1.5; }

    .cta-card {
      background: linear-gradient(135deg, color-mix(in srgb, var(--color-accent) 7%, var(--color-bg-elevated)), var(--color-bg-elevated));
      border-color: color-mix(in srgb, var(--color-accent) 28%, var(--color-border));
    }
    .cta-content { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-5); }
    .cta-actions { display: flex; flex-wrap: wrap; gap: var(--space-3); }

    @media (max-width: 640px) {
      .exp-meta { align-items: flex-start; }
    }
  `],
})
export class DynamicSectionsBlockComponent {
  readonly section = input.required<DynamicSectionBlock>();
  readonly switchToClassic = output<void>();
}

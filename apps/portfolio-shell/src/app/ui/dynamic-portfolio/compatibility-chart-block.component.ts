import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CompatibilityChartData, MatchStatus } from '../../services/dynamic-ui.service';

@Component({
  selector: 'app-compatibility-chart-block',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="compat-card card" aria-labelledby="compat-heading">
      <div class="compat-header">
        <div>
          <span class="eyebrow">Dynamic Fit &amp; Capability Breakdown</span>
          <h2 id="compat-heading" class="compat-title">{{ title() }}</h2>
          <p class="compat-subtitle">{{ subtitle() }}</p>
        </div>
        <span class="verdict-pill" [attr.data-tier]="scoreTier()">
          {{ data().verdict }}
        </span>
      </div>

      <div class="compat-grid">
        <!-- SVG Radial Alignment Gauge -->
        <div class="gauge-panel">
          <div class="gauge-wrap">
            <svg
              class="gauge-svg"
              viewBox="0 0 140 140"
              role="img"
              [attr.aria-label]="'Overall compatibility score: ' + data().overallScore + ' percent'"
            >
              <title>Overall Compatibility: {{ data().overallScore }}%</title>
              <defs>
                <linearGradient id="compatGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#3b82f6" />
                  <stop offset="100%" stop-color="#a78bfa" />
                </linearGradient>
              </defs>
              <circle class="gauge-track" cx="70" cy="70" r="56" />
              <circle
                class="gauge-fill"
                cx="70"
                cy="70"
                r="56"
                [style.stroke-dasharray]="circumference"
                [style.stroke-dashoffset]="dashOffset()"
              />
            </svg>
            <div class="gauge-center">
              <span class="gauge-value">{{ data().overallScore }}%</span>
              <span class="gauge-caption">Alignment</span>
            </div>
          </div>

          <p class="gauge-summary">{{ data().summary }}</p>

          @if (data().detectedKeywords.length > 0) {
            <div class="tag-row" aria-label="Detected requirement signals">
              @for (kw of data().detectedKeywords; track kw) {
                <span class="tag tag-accent">{{ kw }}</span>
              }
            </div>
          }
        </div>

        <!-- Dimensional Bar Chart -->
        <div class="bars-panel">
          <h3 class="panel-heading">Capability Dimensions</h3>
          <ul class="dimension-list">
            @for (dim of data().dimensions; track dim.id) {
              <li class="dimension-item">
                <div class="dim-meta">
                  <span class="dim-label">{{ dim.label }}</span>
                  <span class="dim-score">{{ dim.score }}%</span>
                </div>
                <div
                  class="dim-bar-track"
                  role="progressbar"
                  [attr.aria-valuenow]="dim.score"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  [attr.aria-label]="dim.label"
                >
                  <div class="dim-bar-fill" [style.inline-size.%]="dim.score"></div>
                </div>
                <p class="dim-note">{{ dim.summary }}</p>
              </li>
            }
          </ul>
        </div>
      </div>

      <!-- Requirement-by-Requirement Evidence Table -->
      @if (data().requirements.length > 0) {
        <div class="matrix-wrap">
          <h3 class="panel-heading">Requirement-to-Proof Matrix</h3>
          <div class="table-scroll">
            <table class="evidence-table">
              <caption class="visually-hidden">
                Detected requirements mapped to verified engineering evidence
              </caption>
              <thead>
                <tr>
                  <th scope="col">Requirement Area</th>
                  <th scope="col">Match</th>
                  <th scope="col">Verified Evidence</th>
                  <th scope="col">Source</th>
                </tr>
              </thead>
              <tbody>
                @for (req of data().requirements; track req.requirement) {
                  <tr>
                    <td class="col-req"><strong>{{ req.requirement }}</strong></td>
                    <td class="col-status">
                      <span class="status-badge" [attr.data-status]="req.status">
                        {{ statusLabel(req.status) }}
                      </span>
                    </td>
                    <td class="col-evidence">{{ req.evidence }}</td>
                    <td class="col-source">
                      <span class="source-chip">{{ req.source || 'Verified' }}</span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </section>
  `,
  styles: [`
    .compat-card {
      gap: var(--space-6);
      background: linear-gradient(
        165deg,
        color-mix(in srgb, var(--color-accent) 4%, var(--color-bg-elevated)),
        var(--color-bg-elevated) 55%
      );
    }

    .compat-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: var(--space-4);
    }

    .compat-title {
      margin-bottom: var(--space-1);
      font-size: clamp(1.25rem, 2.2vw, 1.6rem);
    }

    .compat-subtitle {
      margin-bottom: 0;
      font-size: var(--text-sm);
    }

    .verdict-pill {
      padding: 0.4rem 0.9rem;
      border-radius: var(--radius-full);
      font-size: var(--text-xs);
      font-weight: 700;
      border: 1px solid color-mix(in srgb, var(--color-success) 40%, transparent);
      background: var(--color-success-subtle);
      color: var(--color-success);
      white-space: nowrap;
    }

    .verdict-pill[data-tier='mid'] {
      border-color: color-mix(in srgb, var(--color-accent) 40%, transparent);
      background: var(--color-accent-subtle);
      color: var(--color-accent);
    }

    .verdict-pill[data-tier='low'] {
      border-color: color-mix(in srgb, #f59e0b 45%, transparent);
      background: color-mix(in srgb, #f59e0b 14%, transparent);
      color: #f59e0b;
    }

    .compat-grid {
      display: grid;
      grid-template-columns: minmax(240px, 320px) minmax(0, 1fr);
      gap: var(--space-8);
      align-items: center;
    }

    .gauge-panel {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--space-4);
      padding: var(--space-5);
      background: var(--color-bg-subtle);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
    }

    .gauge-wrap {
      position: relative;
      inline-size: 148px;
      block-size: 148px;
      display: grid;
      place-items: center;
    }

    .gauge-svg {
      inline-size: 100%;
      block-size: 100%;
      transform: rotate(-90deg);
    }

    .gauge-track {
      fill: none;
      stroke: var(--color-border);
      stroke-width: 11;
    }

    .gauge-fill {
      fill: none;
      stroke: url(#compatGaugeGrad);
      stroke-width: 11;
      stroke-linecap: round;
      transition: stroke-dashoffset 550ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .gauge-center {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .gauge-value {
      font-family: var(--font-mono);
      font-size: 1.85rem;
      font-weight: 800;
      line-height: 1;
      color: var(--color-text-primary);
    }

    .gauge-caption {
      font-size: 0.7rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-text-muted);
      margin-top: 0.2rem;
    }

    .gauge-summary {
      font-size: var(--text-xs);
      line-height: 1.55;
      margin-bottom: 0;
    }

    .panel-heading {
      font-size: var(--text-sm);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--color-text-muted);
      margin-bottom: var(--space-4);
    }

    .dimension-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .dimension-item {
      margin: 0;
    }

    .dim-meta {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--space-2);
      margin-bottom: 0.3rem;
    }

    .dim-label {
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--color-text-primary);
    }

    .dim-score {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      font-weight: 700;
      color: var(--color-accent);
    }

    .dim-bar-track {
      block-size: 8px;
      inline-size: 100%;
      background: var(--color-bg-subtle);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-full);
      overflow: hidden;
    }

    .dim-bar-fill {
      block-size: 100%;
      background: linear-gradient(90deg, var(--color-accent), var(--color-ai));
      border-radius: var(--radius-full);
      transition: inline-size 500ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .dim-note {
      font-size: var(--text-xs);
      color: var(--color-text-muted);
      margin: 0.25rem 0 0;
    }

    .matrix-wrap {
      padding-top: var(--space-4);
      border-top: 1px solid var(--color-border);
    }

    .table-scroll {
      overflow-x: auto;
    }

    .evidence-table {
      inline-size: 100%;
      border-collapse: collapse;
      font-size: var(--text-sm);
    }

    .evidence-table th {
      text-align: left;
      font-size: var(--text-xs);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-muted);
      padding: 0.65rem 0.75rem;
      border-bottom: 1px solid var(--color-border);
    }

    .evidence-table td {
      padding: 0.75rem;
      border-bottom: 1px solid var(--color-border);
      vertical-align: top;
      color: var(--color-text-secondary);
      line-height: 1.5;
    }

    .evidence-table tr:last-child td {
      border-bottom: none;
    }

    .source-chip {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      color: var(--color-text-muted);
      white-space: nowrap;
    }

    @media (max-width: 820px) {
      .compat-grid {
        grid-template-columns: 1fr;
      }
      .col-source {
        display: none;
      }
    }
  `],
})
export class CompatibilityChartBlockComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly data = input.required<CompatibilityChartData>();

  readonly circumference = 2 * Math.PI * 56;

  readonly dashOffset = computed(() => {
    const score = Math.max(0, Math.min(100, this.data().overallScore));
    return this.circumference - (score / 100) * this.circumference;
  });

  readonly scoreTier = computed(() => {
    const s = this.data().overallScore;
    if (s >= 85) return 'high';
    if (s >= 55) return 'mid';
    return 'low';
  });

  statusLabel(status: MatchStatus): string {
    switch (status) {
      case 'exact':
        return 'Exact Match';
      case 'strong':
        return 'Strong Match';
      case 'transferable':
        return 'Transferable';
      default:
        return 'Outside Primary';
    }
  }
}

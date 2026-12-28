import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { PortfolioApiService } from '../../services/portfolio-api.service';
import { DynamicUiService } from '../../services/dynamic-ui.service';
import { PortfolioViewModeService } from '../../services/portfolio-view-mode.service';
import { CompatibilityChartBlockComponent } from './compatibility-chart-block.component';
import { DynamicSectionsBlockComponent } from './dynamic-sections-block.component';
import { SkillLoaderSvgComponent } from './skill-loader-svg.component';

interface QuickPreset {
  icon: string;
  label: string;
  query: string;
  mode: 'submit' | 'prefill';
}

@Component({
  selector: 'app-dynamic-portfolio-canvas',
  standalone: true,
  imports: [CompatibilityChartBlockComponent, DynamicSectionsBlockComponent, SkillLoaderSvgComponent],
  templateUrl: './dynamic-portfolio-canvas.component.html',
  styleUrls: ['./dynamic-portfolio-canvas.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DynamicPortfolioCanvasComponent {
  private readonly apiService = inject(PortfolioApiService);
  private readonly dynamicUi = inject(DynamicUiService);
  private readonly viewMode = inject(PortfolioViewModeService);

  @ViewChild('intentTextarea') private intentTextarea?: ElementRef<HTMLTextAreaElement>;
  @ViewChild('editTextarea') private editTextarea?: ElementRef<HTMLTextAreaElement>;

  protected readonly profile = this.apiService.profile;
  protected readonly displayRole = computed(() => {
    const raw = (this.profile().title || '').trim();
    if (!raw || /^(senior\s+)?frontend\s+engineer$/i.test(raw)) {
      return 'Frontend Architect • Enterprise UI & AI Systems';
    }
    return raw;
  });
  protected readonly layout = this.dynamicUi.layout;
  protected readonly isGenerating = this.dynamicUi.isGenerating;
  protected readonly recentQueries = this.dynamicUi.recentQueries;

  protected readonly draftQuery = signal<string>(this.dynamicUi.currentQuery());
  protected readonly activeQueryText = this.dynamicUi.currentQuery;
  protected readonly isEditingQuery = signal<boolean>(false);
  protected readonly hasResults = computed(() => this.isGenerating() || this.layout() !== null);

  protected readonly engineBadge = computed(() => {
    const active = this.layout();
    if (!active) return '';
    const gov = active.governance;
    if (gov) {
      if (gov.tier === 'cache-hit') return '⚡ Instant Cache • 0 Tokens';
      if (gov.tier === 'predefined-curated') return '⚡ Curated Blueprint • 0 Tokens';
      if (gov.tier === 'domain-mismatch') return '🧭 Domain Scope Check • 0 Tokens';
      if (gov.tier === 'security-guard') return '🛡️ Guarded View • 0 Tokens';
      if (gov.tier === 'predefined-complete-view') return '📋 Complete Portfolio View';
      if (gov.tier === 'ai-live') {
        const provider = active.aiProvider || 'AI';
        return `${provider} • ${gov.aiBudgetRemaining}/${gov.aiBudgetLimit} free AI left`;
      }
    }
    if (active.generationMode === 'ai-enhanced') {
      return active.aiProvider ? `AI Composed • ${active.aiProvider}` : 'AI Composed';
    }
    return active.generationMode === 'semantic-engine'
      ? 'Semantic Composer'
      : 'Instant Local Composer';
  });

  protected readonly presets: QuickPreset[] = [
    {
      icon: '',
      label: 'Role Fit & Compatibility',
      query:
        "I'm an Engineering Lead looking for a Senior Frontend Architect with Angular, Nx monorepos, TypeScript, Design Systems, Playwright testing, and AI streaming experience.",
      mode: 'submit',
    },
    {
      icon: '',
      label: 'Paste Role Requirements',
      query:
        "I'm evaluating for a Lead / Staff Frontend role. Requirements:\n- Angular / React & TypeScript\n- Nx Monorepo & Microfrontends\n- Design Systems & Accessibility\n- AI / LLM Interfaces",
      mode: 'prefill',
    },
    {
      icon: '',
      label: 'Nx Monorepo Architecture',
      query: 'Walk me through your Nx monorepo, Native Federation microfrontends, and CI/CD architecture.',
      mode: 'submit',
    },
    {
      icon: '',
      label: 'LangGraph & WebMCP',
      query: 'Show me your AI systems, LangGraph routing, RAG interfaces, and WebMCP architecture.',
      mode: 'submit',
    },
  ];

  protected onQueryInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.draftQuery.set(target.value);
  }

  protected onTextareaKeydown(event: KeyboardEvent, cancelOnEscape = false): void {
    if (cancelOnEscape && event.key === 'Escape') {
      event.preventDefault();
      this.cancelInlineEdit();
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      // IME safety: ignore Enter while composing CJK/IME characters or WebKit 229 keyCode
      if (event.isComposing || event.keyCode === 229) {
        return;
      }
      const form = (event.target as HTMLTextAreaElement).form;
      form?.requestSubmit();
    }
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const query = this.draftQuery().trim();
    if (!query || this.isGenerating()) return;
    this.isEditingQuery.set(false);
    void this.runDirectQuery(query);
  }

  protected async runDirectQuery(query: string): Promise<void> {
    this.draftQuery.set(query);
    this.isEditingQuery.set(false);
    await this.dynamicUi.generate(query, () => {
      if (typeof document !== 'undefined') {
        document.getElementById('dynamic-results-heading')?.focus({ preventScroll: true });
      }
    });
  }

  protected startInlineEdit(): void {
    if (this.isGenerating()) return;
    this.draftQuery.set(this.activeQueryText() || this.draftQuery());
    this.isEditingQuery.set(true);
    queueMicrotask(() => {
      const el = this.editTextarea?.nativeElement;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }

  protected cancelInlineEdit(): void {
    this.draftQuery.set(this.activeQueryText());
    this.isEditingQuery.set(false);
  }

  protected applyPreset(preset: QuickPreset): void {
    this.draftQuery.set(preset.query);
    if (preset.mode === 'submit') {
      void this.runDirectQuery(preset.query);
      return;
    }
    queueMicrotask(() => {
      const el = this.intentTextarea?.nativeElement;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }

  protected clearDraft(): void {
    this.draftQuery.set('');
    this.intentTextarea?.nativeElement.focus();
  }

  protected onResetToLanding(): void {
    const applyReset = () => {
      this.draftQuery.set('');
      this.isEditingQuery.set(false);
      this.dynamicUi.reset();
    };

    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      const doc = document as Document & {
        startViewTransition: (cb: () => void) => { finished: Promise<void> };
      };
      const transition = doc.startViewTransition(() => applyReset());
      transition.finished.finally(() => {
        this.intentTextarea?.nativeElement.focus();
      });
      return;
    }

    applyReset();
    queueMicrotask(() => this.intentTextarea?.nativeElement.focus());
  }

  protected onSwitchToClassic(): void {
    this.viewMode.setMode('classic');
  }
}

import { Injectable, signal } from '@angular/core';

export type PortfolioViewMode = 'ai' | 'classic';

const STORAGE_KEY = 'portfolio-view-mode';

@Injectable({
  providedIn: 'root',
})
export class PortfolioViewModeService {
  readonly mode = signal<PortfolioViewMode>(this.resolveInitialMode());

  private resolveInitialMode(): PortfolioViewMode {
    if (typeof window === 'undefined') return 'ai';

    try {
      const params = new URLSearchParams(window.location.search);
      const queryView = params.get('view');
      if (queryView === 'classic' || queryView === 'ai') {
        localStorage.setItem(STORAGE_KEY, queryView);
        return queryView;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'classic' || saved === 'ai') {
        return saved;
      }
    } catch {}

    // New AI-generated dynamic portfolio experience is enabled by default
    return 'ai';
  }

  setMode(nextMode: PortfolioViewMode, afterDomUpdate?: () => void): void {
    const commitUpdate = () => {
      this.mode.set(nextMode);
      try {
        localStorage.setItem(STORAGE_KEY, nextMode);
      } catch {}
    };

    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      const doc = document as Document & {
        startViewTransition: (cb: () => void) => { finished: Promise<void> };
      };
      const transition = doc.startViewTransition(() => {
        commitUpdate();
      });
      if (afterDomUpdate) {
        transition.finished.finally(() => afterDomUpdate());
      }
      return;
    }

    commitUpdate();
    if (afterDomUpdate) {
      queueMicrotask(afterDomUpdate);
    }
  }

  toggleMode(afterDomUpdate?: () => void): void {
    this.setMode(this.mode() === 'ai' ? 'classic' : 'ai', afterDomUpdate);
  }
}

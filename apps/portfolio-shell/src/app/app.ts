import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';

import { FooterComponent } from './layout/footer.component';
import { HeaderComponent } from './layout/header.component';
import { PortfolioChatWrapperComponent } from './ui/portfolio-chat-wrapper.component';
import { CloudBootHudComponent } from './ui/cloud-boot-hud/cloud-boot-hud.component';
import { PortfolioApiService } from './services/portfolio-api.service';
import { PortfolioViewModeService } from './services/portfolio-view-mode.service';

@Component({
  imports: [
    FooterComponent,
    HeaderComponent,
    RouterModule,
    PortfolioChatWrapperComponent,
    CloudBootHudComponent,
  ],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly apiService = inject(PortfolioApiService);
  private readonly viewModeService = inject(PortfolioViewModeService);

  readonly isChatOpen = signal(false);
  readonly currentYear = new Date().getFullYear();
  private readonly currentUrl = signal<string>(this.router.url || '/');

  readonly isMinimalAiView = computed(() => {
    const clean = this.currentUrl().split('?')[0].split('#')[0];
    const isHome = clean === '' || clean === '/';
    return isHome && this.viewModeService.mode() === 'ai';
  });

  private navSub?: Subscription;
  private rafId: number | null = null;

  private readonly onScrollOrResize = () => {
    if (this.rafId !== null) return;
    this.rafId = window.requestAnimationFrame(() => {
      this.rafId = null;
      this.updateLift();
    });
  };

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', this.onScrollOrResize, { passive: true });
      window.addEventListener('resize', this.onScrollOrResize, { passive: true });

      this.navSub = this.router.events
        .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
        .subscribe((event) => {
          const url = event.urlAfterRedirects || event.url;
          this.currentUrl.set(url);
          if (this.isMinimalAiView()) {
            this.isChatOpen.set(false);
          }
          this.apiService.fetchForRoute(url);
          setTimeout(() => this.updateLift(), 100);
        });

      this.updateLift();
    }
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.onScrollOrResize);
      window.removeEventListener('resize', this.onScrollOrResize);
      if (this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
      }
      document.documentElement.style.setProperty('--footer-lift', '0px');
    }
    this.navSub?.unsubscribe();
  }

  toggleChat(): void {
    this.isChatOpen.update((open) => !open);
  }

  closeChat(): void {
    this.isChatOpen.set(false);
  }

  private updateLift(): void {
    if (typeof document === 'undefined') return;
    const footer = document.querySelector('.site-footer');
    if (!footer) {
      document.documentElement.style.setProperty('--footer-lift', '0px');
      return;
    }
    const rect = footer.getBoundingClientRect();
    const maxLift = Math.max(0, window.innerHeight - 80);
    const overlap = Math.min(Math.max(0, window.innerHeight - rect.top), maxLift);
    document.documentElement.style.setProperty('--footer-lift', `${Math.round(overlap)}px`);
  }
}

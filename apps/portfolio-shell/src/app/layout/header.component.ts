import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';
import { PortfolioApiService } from '../services/portfolio-api.service';
import { PortfolioViewModeService } from '../services/portfolio-view-mode.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header" [class.minimal-ai-header]="isMinimalAiHeader()">
      <a href="#main-content" class="skip-link visually-hidden">Skip to main content</a>
      <!-- Global Top Loading Progress Bar -->
      @if (loading()) {
        <div class="top-loader-bar" aria-label="Loading portfolio data"></div>
      }

      <div class="header-inner">
        <a
          class="brand"
          routerLink="/"
          (mouseenter)="onNavigate('/')"
          (click)="onNavigate('/'); closeMobileMenu()"
          aria-label="Vishnu Thankappan Home"
        >
          <span class="brand-mark">VT</span>
          <span class="brand-copy">
            <strong>{{ profile().name }}</strong>
            @if (!isMinimalAiHeader()) {
              <small>{{ profile().alias }} • Senior UI & AI Architect</small>
            }
          </span>
        </a>

        <!-- Desktop Navigation (shown in Classic mode or on sub-routes) -->
        @if (!isMinimalAiHeader()) {
          <nav class="nav-links desktop-nav" aria-label="Primary">
            @for (link of links; track link.path) {
              <a
                [routerLink]="link.path"
                routerLinkActive="active"
                [routerLinkActiveOptions]="{ exact: link.path === '/' }"
                (mouseenter)="onNavigate(link.path)"
                (click)="onNavigate(link.path)"
              >
                {{ link.label }}
                @if (link.badge) {
                  <span class="nav-framework-pill">{{ link.badge }}</span>
                }
              </a>
            }
          </nav>
        }

        <div class="header-actions">
          <!-- Mode Switcher: AI Dynamic Canvas <-> Classic Portfolio -->
          <button
            type="button"
            class="view-mode-btn"
            [class.is-ai]="viewMode() === 'classic' || !isHomeRoute()"
            (click)="onSwitchViewMode()"
            [attr.aria-label]="
              viewMode() === 'ai' && isHomeRoute()
                ? 'Switch to Classic Portfolio view'
                : 'Switch to AI Dynamic Portfolio view'
            "
          >
            @if (viewMode() === 'ai' && isHomeRoute()) {
              <span>Classic Portfolio</span>
            } @else {
              <span>✦ AI Canvas</span>
            }
          </button>

          <!-- Theme Toggle with LocalStorage Persistence -->
          <button
            class="theme-toggle"
            type="button"
            (click)="toggleTheme()"
            [attr.aria-label]="darkMode() ? 'Switch to Light Theme' : 'Switch to Dark Theme'"
          >
            {{ darkMode() ? '☀️' : '🌙' }}
          </button>

          <!-- Mobile Hamburger Toggle -->
          @if (!isMinimalAiHeader()) {
            <button
              class="mobile-menu-toggle"
              type="button"
              (click)="toggleMobileMenu()"
              [attr.aria-expanded]="mobileMenuOpen()"
              aria-label="Toggle navigation menu"
            >
              {{ mobileMenuOpen() ? '✕' : '☰' }}
            </button>
          }
        </div>
      </div>

      <!-- Mobile Dropdown Navigation -->
      @if (mobileMenuOpen() && !isMinimalAiHeader()) {
        <nav class="mobile-nav" aria-label="Mobile">
          @for (link of links; track link.path) {
            <a
              [routerLink]="link.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: link.path === '/' }"
              (mouseenter)="onNavigate(link.path)"
              (click)="onNavigate(link.path); closeMobileMenu()"
            >
              {{ link.label }}
              @if (link.badge) {
                <span class="nav-framework-pill">{{ link.badge }}</span>
              }
            </a>
          }
        </nav>
      }
    </header>
  `,
})
export class HeaderComponent {
  private readonly apiService = inject(PortfolioApiService);
  private readonly viewModeService = inject(PortfolioViewModeService);
  private readonly router = inject(Router);

  protected readonly profile = this.apiService.profile;
  protected readonly loading = this.apiService.loading;
  protected readonly viewMode = this.viewModeService.mode;
  protected readonly currentUrl = signal<string>(this.router.url || '/');
  protected readonly isHomeRoute = computed(() => {
    const clean = this.currentUrl().split('?')[0].split('#')[0];
    return clean === '' || clean === '/';
  });
  protected readonly isMinimalAiHeader = computed(
    () => this.viewMode() === 'ai' && this.isHomeRoute()
  );

  protected readonly mobileMenuOpen = signal<boolean>(false);

  protected readonly links: Array<{ path: string; label: string; badge?: string }> = [
    { path: '/', label: 'Overview' },
    { path: '/experience', label: 'Experience' },
    // { path: '/projects', label: 'Projects' },
    { path: '/demos', label: 'Live Demos' },
    { path: '/admin-studio', label: 'Admin Studio', badge: 'React 19' },
    { path: '/writing', label: 'Articles' },
    { path: '/contact', label: 'Contact' },
  ];

  protected onNavigate(path: string): void {
    this.apiService.fetchForRoute(path);
  }

  protected onSwitchViewMode(): void {
    this.closeMobileMenu();
    if (!this.isHomeRoute()) {
      this.viewModeService.setMode('ai');
      void this.router.navigate(['/']);
      return;
    }
    this.viewModeService.toggleMode(() => {
      if (typeof document !== 'undefined') {
        document.getElementById('main-content')?.focus();
      }
    });
  }

  protected readonly darkMode = signal<boolean>(this.getInitialTheme());

  constructor() {
    this.applyTheme(this.darkMode());
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.currentUrl.set(e.urlAfterRedirects || e.url));
  }

  private getInitialTheme(): boolean {
    if (typeof window === 'undefined') return true;
    try {
      const saved = localStorage.getItem('portfolio-theme');
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return true;
    }
  }

  private applyTheme(isDark: boolean): void {
    if (typeof document === 'undefined') return;
    const theme = isDark ? 'dark' : 'light';
    document.documentElement.dataset['theme'] = theme;
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {}
  }

  protected toggleTheme(): void {
    const next = !this.darkMode();
    this.darkMode.set(next);
    this.applyTheme(next);
  }

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.set(!this.mobileMenuOpen());
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}

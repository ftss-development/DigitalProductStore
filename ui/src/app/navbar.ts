import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { StoreService } from './store.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="sticky top-0 z-50 w-full transition-all duration-300 border-b
                bg-white/80 dark:bg-slate-950/80 backdrop-blur-md
                border-slate-200/80 dark:border-slate-800/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <div class="flex items-center">
            <a routerLink="/" class="flex items-center gap-2 group">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 
                          flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 
                          group-hover:scale-105 transition-transform duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <span class="text-xl font-bold bg-gradient-to-r from-slate-900 to-indigo-950 
                           dark:from-white dark:to-indigo-200 bg-clip-text text-transparent font-sans tracking-tight">
                DigitalVault
              </span>
            </a>
          </div>

          <!-- Nav Links (Desktop) -->
          <div class="hidden md:flex items-center gap-1">
            <a routerLink="/store" routerLinkActive="active-nav"
               class="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-400
                      hover:bg-slate-50 dark:hover:bg-slate-900/50">
              Storefront
            </a>
            <a routerLink="/library" routerLinkActive="active-nav"
               class="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-400
                      hover:bg-slate-50 dark:hover:bg-slate-900/50">
              My Library
            </a>
            <a routerLink="/admin" routerLinkActive="active-nav"
               class="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-400
                      hover:bg-slate-50 dark:hover:bg-slate-900/50">
              Admin Portal
            </a>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-3">
            <!-- Theme Toggle -->
            <button (click)="storeService.toggleTheme()" 
                    class="p-2 rounded-lg border transition-all duration-300 cursor-pointer
                           border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 
                           hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:scale-105"
                    aria-label="Toggle Theme">
              @if (storeService.theme() === 'dark') {
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              } @else {
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              }
            </button>

            <!-- Cart Toggle -->
            <button (click)="storeService.cartOpen.set(!storeService.cartOpen())"
                    class="relative p-2 rounded-lg border transition-all duration-300 cursor-pointer
                           border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 
                           hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:scale-105"
                    aria-label="Toggle Shopping Cart">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              @if (storeService.cartCount() > 0) {
                <span class="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full 
                             bg-indigo-600 text-[10px] font-bold text-white shadow-md animate-pulse">
                  {{ storeService.cartCount() }}
                </span>
              }
            </button>
          </div>
        </div>

        <!-- Mobile Nav Links -->
        <div class="md:hidden flex justify-around py-3 border-t border-slate-100 dark:border-slate-800/50">
          <a routerLink="/store" routerLinkActive="active-nav-mobile"
             class="text-xs font-semibold text-slate-500 dark:text-slate-400 py-1 px-3 rounded-md">
            Store
          </a>
          <a routerLink="/library" routerLinkActive="active-nav-mobile"
             class="text-xs font-semibold text-slate-500 dark:text-slate-400 py-1 px-3 rounded-md">
            Library
          </a>
          <a routerLink="/admin" routerLinkActive="active-nav-mobile"
             class="text-xs font-semibold text-slate-500 dark:text-slate-400 py-1 px-3 rounded-md">
            Admin
          </a>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .active-nav {
      background-color: var(--color-slate-100, #f1f5f9);
      color: #4f46e5 !important;
    }
    :host-context(.dark) .active-nav {
      background-color: rgba(30, 41, 59, 0.6);
      color: #22d3ee !important;
    }
    .active-nav-mobile {
      background-color: rgba(79, 70, 229, 0.08);
      color: #4f46e5 !important;
    }
    :host-context(.dark) .active-nav-mobile {
      background-color: rgba(34, 211, 238, 0.08);
      color: #22d3ee !important;
    }
  `]
})
export class NavbarComponent {
  protected readonly storeService = inject(StoreService);
}

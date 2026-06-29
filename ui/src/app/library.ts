import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StoreService } from './store.service';
import { Order } from './store.models';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [RouterLink],
  host: {
    class: 'flex-1 flex flex-col'
  },
  template: `
    <div class="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors duration-300 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-4xl mx-auto">

        <!-- LOGGED OUT VIEW -->
        @if (!storeService.currentCustomerEmail()) {
          <div class="max-w-md mx-auto bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl">
            <div class="text-center mb-8">
              <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
              <h2 class="text-2xl font-extrabold text-slate-950 dark:text-white">Access Your Library</h2>
              <p class="text-xs text-slate-400 mt-2">Enter the email address used during checkout to retrieve your downloads and license keys.</p>
            </div>

            <form (submit)="$event.preventDefault(); handleLogin()">
              <div class="space-y-4">
                <div>
                  <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                  <input type="email" required
                         [value]="emailInput()"
                         (input)="emailInput.set($any($event.target).value)"
                         placeholder="you@example.com" 
                         class="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 
                                bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none
                                focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                </div>

                <button type="submit"
                        [disabled]="!emailInput().includes('@')"
                        class="w-full py-3 text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 
                               dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 disabled:opacity-40 
                               disabled:cursor-not-allowed hover:scale-[1.02] active:scale-95 transition-all shadow-lg cursor-pointer">
                  Access Downloads
                </button>
              </div>
            </form>

            <div class="text-center mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80">
              <span class="text-xs text-slate-400">Need to make a purchase?</span>
              <a routerLink="/store" class="text-xs font-bold text-indigo-600 dark:text-cyan-400 hover:underline ml-1">
                Go to Storefront
              </a>
            </div>
          </div>
        }

        <!-- LOGGED IN VIEW -->
        @else {
          <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <!-- Header bar -->
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-white dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800/85 rounded-3xl shadow-sm">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center text-white font-extrabold uppercase shadow-md">
                  {{ storeService.currentCustomerEmail()?.charAt(0) }}
                </div>
                <div>
                  <h2 class="text-lg font-bold text-slate-950 dark:text-white leading-tight">My Digital Assets</h2>
                  <p class="text-xs text-slate-400 mt-0.5">Logged in as: <span class="font-semibold text-slate-600 dark:text-slate-200">{{ storeService.currentCustomerEmail() }}</span></p>
                </div>
              </div>
              
              <button (click)="handleLogout()"
                      class="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 
                             text-slate-500 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/20 dark:hover:text-red-400 transition-all cursor-pointer">
                Log Out
              </button>
            </div>

            <!-- Library Items list -->
            @if (storeService.customerOrders().length === 0) {
              <div class="text-center py-20 bg-white dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-slate-300 stroke-current fill-none" stroke-width="1.5" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <h3 class="mt-4 text-base font-bold text-slate-950 dark:text-white">Your library is currently empty</h3>
                <p class="mt-2 text-xs text-slate-400 max-w-sm mx-auto">
                  Any digital product purchases matching your email address will show up here automatically.
                </p>
                <a routerLink="/store" class="mt-6 inline-flex px-5 py-2.5 text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-750 transition-all cursor-pointer shadow-md">
                  Browse Store
                </a>
              </div>
            } @else {
              <div class="grid grid-cols-1 gap-4">
                @for (order of storeService.customerOrders(); track order.id) {
                  <div class="p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-sm">
                    <div class="space-y-2.5 min-w-0 flex-1">
                      <div class="flex items-center gap-2">
                        <h4 class="text-base font-bold text-slate-950 dark:text-white truncate">
                          {{ order.productTitle }}
                        </h4>
                        <span class="px-2 py-0.5 text-[9px] font-extrabold rounded-md uppercase bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                          Active
                        </span>
                      </div>
                      
                      <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                        <span>Order ID: <code class="text-slate-600 dark:text-slate-300 font-mono">{{ order.id }}</code></span>
                        <span class="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 hidden sm:inline-block"></span>
                        <span>Purchased: <span class="font-semibold text-slate-500 dark:text-slate-300">{{ order.date }}</span></span>
                      </div>

                      @if (order.licenseKey) {
                        <div class="flex items-center gap-2 p-2.5 bg-indigo-50/50 dark:bg-slate-900/50 border border-indigo-100 dark:border-slate-800/80 rounded-xl max-w-md">
                          <div class="flex flex-col flex-1 min-w-0">
                            <span class="text-[9px] font-extrabold text-indigo-400 uppercase tracking-wider">License Activation Key</span>
                            <code class="text-xs font-bold text-indigo-600 dark:text-cyan-400 select-all truncate mt-0.5">
                              {{ order.licenseKey }}
                            </code>
                          </div>
                          
                          <!-- Copy button -->
                          <button (click)="copyToClipboard(order.licenseKey, order.id)"
                                  class="p-2 border border-indigo-200 dark:border-slate-850 bg-white dark:bg-slate-950 rounded-lg text-slate-500 hover:text-indigo-600 cursor-pointer">
                            @if (copiedOrderId() === order.id) {
                              <span class="text-[10px] text-emerald-500 font-bold px-1 animate-pulse">Copied!</span>
                            } @else {
                              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 stroke-current fill-none" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                              </svg>
                            }
                          </button>
                        </div>
                      }
                    </div>

                    <button (click)="triggerDownload(order.productTitle, order.licenseKey)"
                            class="px-5 py-3 rounded-xl font-bold text-xs text-white bg-slate-900 hover:bg-slate-800 
                                   dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download Asset (.zip)
                    </button>
                  </div>
                }
              </div>
            }
          </div>
        }

      </div>
    </div>
  `
})
export class LibraryComponent {
  protected readonly storeService = inject(StoreService);

  readonly emailInput = signal<string>('');
  readonly copiedOrderId = signal<string | null>(null);

  handleLogin() {
    const email = this.emailInput().trim();
    if (email.includes('@')) {
      this.storeService.loginCustomer(email);
    }
  }

  handleLogout() {
    this.storeService.logoutCustomer();
    this.emailInput.set('');
  }

  copyToClipboard(key: string, orderId: string) {
    navigator.clipboard.writeText(key).then(() => {
      this.copiedOrderId.set(orderId);
      setTimeout(() => {
        if (this.copiedOrderId() === orderId) {
          this.copiedOrderId.set(null);
        }
      }, 2000);
    });
  }

  triggerDownload(title: string, license?: string) {
    const keyString = license ? `LICENSE KEY: ${license}` : 'NO LICENSE KEY REQUIRED';
    const content = `======================================\n    DIGITALVAULT DELIVERY RECEIPT\n======================================\nProduct Name: ${title}\nDate Generated: ${new Date().toLocaleString()}\nTransaction: SUCCESS\n\n${keyString}\n\nThank you for using DigitalVault. This is a simulated download file.`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-download.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}

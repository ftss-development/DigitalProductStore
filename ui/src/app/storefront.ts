import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UpperCasePipe } from '@angular/common';
import { StoreService } from './store.service';
import { Product, Order } from './store.models';

@Component({
  selector: 'app-storefront',
  standalone: true,
  imports: [RouterLink, UpperCasePipe],
  host: {
    class: 'flex-1 flex flex-col'
  },
  template: `
    <div class="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      
      <!-- Hero Banner -->
      <header class="relative overflow-hidden bg-slate-900 text-white py-5 px-4">
        <!-- Background Gradients -->
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.15),transparent_45%)]"></div>
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(34,211,238,0.15),transparent_45%)]"></div>
        
        <div class="max-w-7xl mx-auto text-center relative z-10">
          <!-- <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-6">
            <span class="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping"></span>
            Now Available: UI Kit v2.1
          </span> -->
          <h1 class="text-4xl md:text-6xl font-black tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent font-sans leading-tight">
            Premium Digital Products
          </h1>
          <p class="mt-2 text-lg md:text-xl text-slate-300 max-w-2xl mx-auto font-medium">
            Boost your productivity with instantly downloadable templates, software keys, design assets, and resource books.
          </p>
        </div>
      </header>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        
        <!-- Controls Bar -->
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
          <!-- Search -->
          <div class="relative flex-1 max-w-md">
            <svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" 
                   [value]="searchQuery()"
                   (input)="searchQuery.set($any($event.target).value)"
                   placeholder="Search products..." 
                   class="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 
                          bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 
                          focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
          </div>

          <!-- Sort Selector -->
          <div class="flex items-center gap-2">
            <label class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Sort:</label>
            <select [value]="sortBy()"
                    (change)="sortBy.set($any($event.target).value)"
                    class="py-1 pl-3 pr-8 text-sm rounded-xl border border-slate-200 dark:border-slate-800 
                           bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 cursor-pointer
                           focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none">
              <option value="name">Alphabetical</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <!-- Filter Category Pills -->
        <div class="flex flex-wrap items-center gap-2 mb-4">
          @for (cat of ['all', 'software', 'design', 'ebook', 'audio']; track cat) {
            <button (click)="selectedCategory.set(cat)"
                    [class]="selectedCategory() === cat 
                      ? 'px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 scale-105 transition-all cursor-pointer' 
                      : 'px-4 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all cursor-pointer'">
              {{ cat | uppercase }}
            </button>
          }
        </div>

        <!-- Product Grid -->
        @if (filteredProducts().length === 0) {
          <div class="text-center py-20 bg-white dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
            <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-slate-400 stroke-current fill-none" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 class="mt-4 text-lg font-bold text-slate-950 dark:text-white">No products found</h3>
            <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Try broadening your search or selection filters.</p>
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            @for (product of filteredProducts(); track product.id) {
              <div class="group flex flex-col bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 hover:border-indigo-500/40 dark:hover:border-cyan-500/40 transition-all duration-300">
                <!-- Image Wrapper -->
                <div class="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                  <img [src]="product.imageUrl" 
                       [alt]="product.title"
                       class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span class="absolute top-3 left-3 px-2 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider
                               bg-slate-950/80 backdrop-blur-md text-white border border-white/10">
                    {{ product.category }}
                  </span>
                </div>
                
                <!-- Content -->
                <div class="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 class="text-base font-bold text-slate-950 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
                      {{ product.title }}
                    </h3>
                    <p class="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {{ product.description }}
                    </p>
                    
                    <!-- Feature Preview Tags -->
                    <div class="mt-4 flex flex-col gap-1.5">
                      @for (feat of product.features.slice(0, 2); track feat) {
                        <div class="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-emerald-500 shrink-0 fill-none stroke-current" stroke-width="2.5" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                          <span class="truncate">{{ feat }}</span>
                        </div>
                      }
                    </div>
                  </div>

                  <!-- Footer Price/Actions -->
                  <div class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                    <div class="flex flex-col">
                      <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Price</span>
                      <span class="text-lg font-black text-slate-950 dark:text-white font-sans">
                        {{ '$' }}{{ product.price }}
                      </span>
                    </div>

                    <div class="flex gap-2">
                      <button (click)="selectedProduct.set(product)"
                              class="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-900 rounded-xl transition-all cursor-pointer"
                              title="Quick View">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                      <button (click)="addToCartWithFeedback(product)"
                              [class]="'flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:bg-indigo-600 dark:hover:bg-cyan-400 hover:text-white dark:hover:text-slate-950 transition-all cursor-pointer hover:scale-105 shadow-md'">
                        <span>Buy</span>
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 fill-none stroke-current" stroke-width="2.5" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </main>

      <!-- QUICK VIEW MODAL -->
      @if (selectedProduct(); as product) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <!-- Backdrop -->
          <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" (click)="selectedProduct.set(null)"></div>
          
          <!-- Content Box -->
          <div class="relative w-full max-w-2xl bg-white dark:bg-slate-950 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl animate-in fade-in zoom-in duration-200">
            <button (click)="selectedProduct.set(null)" 
                    class="absolute top-4 right-4 z-10 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 cursor-pointer">
              <svg xmlns="http://www.w3.org/2005/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div class="grid grid-cols-1 md:grid-cols-2">
              <div class="aspect-square md:h-full bg-slate-100 dark:bg-slate-900">
                <img [src]="product.imageUrl" [alt]="product.title" class="w-full h-full object-cover" />
              </div>
              <div class="p-6 flex flex-col justify-between">
                <div>
                  <span class="px-2 py-0.5 text-[9px] font-extrabold rounded-md uppercase bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                    {{ product.category }}
                  </span>
                  <h2 class="text-xl font-extrabold text-slate-950 dark:text-white mt-2 leading-snug">
                    {{ product.title }}
                  </h2>
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
                    {{ product.description }}
                  </p>
                  
                  <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mt-6 mb-2">Key features</h4>
                  <ul class="space-y-1.5">
                    @for (feat of product.features; track feat) {
                      <li class="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-500 stroke-0 fill-none stroke-current mt-0.5" stroke-width="2.5" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{{ feat }}</span>
                      </li>
                    }
                  </ul>

                  @if (product.requiresKey) {
                    <div class="mt-4 p-2.5 rounded-xl bg-indigo-50/50 dark:bg-slate-900 border border-indigo-100 dark:border-slate-800/80 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5 text-indigo-500 shrink-0 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m0 0a2 2 0 01-2 2m2-2h3.586a1 1 0 01.707.293l2.414 2.414a1 1 0 01.293.707V14a1 1 0 01-1 1h-2v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-3h-1m-4-6a9 9 0 11-9-9 9 9 0 019 9z" />
                      </svg>
                      <span class="text-[10px] text-indigo-800 dark:text-indigo-300 font-semibold">
                        Generates secure license key instantly upon purchase.
                      </span>
                    </div>
                  }
                </div>

                <div class="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div class="flex flex-col">
                    <span class="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Price</span>
                    <span class="text-2xl font-black text-slate-950 dark:text-white font-sans">{{ '$' }}{{ product.price }}</span>
                  </div>
                  <button (click)="addToCartWithFeedback(product); selectedProduct.set(null)"
                          class="px-5 py-3 text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-cyan-505 dark:text-slate-950 dark:hover:bg-cyan-400 hover:scale-105 transition-all shadow-lg cursor-pointer">
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- SHOPPING CART SLIDE-OUT DRAWER -->
      @if (storeService.cartOpen()) {
        <div class="fixed inset-0 z-50 overflow-hidden">
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity" 
               (click)="storeService.cartOpen.set(false)"></div>
          
          <div class="fixed inset-y-0 right-0 max-w-full flex">
            <!-- Slide Box -->
            <div class="w-screen max-w-md bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col 
                        animate-in slide-in-from-right duration-300">
              
              <!-- Header -->
              <div class="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h2 class="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-indigo-500 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  Your Cart
                </h2>
                <button (click)="storeService.cartOpen.set(false)" 
                        class="p-2 text-slate-400 hover:text-slate-655 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <!-- Cart Item List -->
              <div class="flex-1 overflow-y-auto p-5 space-y-4">
                @if (storeService.cart().length === 0) {
                  <div class="text-center py-20">
                    <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-slate-300 stroke-current fill-none" stroke-width="1.5" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <p class="mt-4 text-sm font-semibold text-slate-505">Your cart is empty</p>
                    <p class="text-xs text-slate-400 mt-1">Browse the store to find some premium products.</p>
                  </div>
                } @else {
                  @for (item of storeService.cart(); track item.product.id) {
                    <div class="flex gap-4 bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-xl border border-slate-150 dark:border-slate-800/60 relative">
                      <div class="w-16 h-16 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                        <img [src]="item.product.imageUrl" [alt]="item.product.title" class="w-full h-full object-cover" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <h4 class="text-sm font-bold text-slate-955 dark:text-white truncate">
                          {{ item.product.title }}
                        </h4>
                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {{ '$' }}{{ item.product.price }} each
                        </p>
                        
                        <!-- Quantities -->
                        <div class="flex items-center gap-2 mt-3">
                          <button (click)="storeService.updateCartQuantity(item.product.id, item.quantity - 1)"
                                  class="w-6 h-6 rounded-md border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-505 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer">
                            -
                          </button>
                          <span class="text-xs font-bold text-slate-850 dark:text-slate-202 w-6 text-center">
                            {{ item.quantity }}
                          </span>
                          <button (click)="storeService.updateCartQuantity(item.product.id, item.quantity + 1)"
                                  class="w-6 h-6 rounded-md border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-505 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer">
                            +
                          </button>
                        </div>
                      </div>

                      <button (click)="storeService.removeFromCart(item.product.id)"
                              class="absolute top-3 right-3 text-slate-400 hover:text-red-500 transition-colors cursor-pointer">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  }
                }
              </div>

              <!-- Footer -->
              @if (storeService.cart().length > 0) {
                <div class="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950">
                  <div class="flex items-center justify-between text-base font-extrabold text-slate-950 dark:text-white mb-4">
                    <span>Subtotal</span>
                    <span>{{ '$' }}{{ storeService.cartSubtotal() }}</span>
                  </div>
                  
                  <div class="grid grid-cols-2 gap-3">
                    <button (click)="storeService.clearCart()"
                            class="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold 
                                   text-slate-600 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer text-center font-sans">
                      Clear Cart
                    </button>
                    <button (click)="openCheckout()"
                            class="py-3 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 
                                   dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 text-center cursor-pointer shadow-md">
                      Checkout
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- CHECKOUT SIMULATED MODAL -->
      @if (checkoutOpen()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <!-- Backdrop -->
          <div class="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"></div>
          
          <!-- Content Box -->
          <div class="relative w-full max-w-lg bg-white dark:bg-slate-955 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl animate-in fade-in zoom-in duration-200">
            <!-- Header -->
            <div class="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 class="text-base font-bold text-slate-950 dark:text-white">
                {{ checkoutStatus() === 'success' ? 'Order Successful!' : 'Complete Your Purchase' }}
              </h3>
              @if (checkoutStatus() !== 'processing') {
                <button (click)="checkoutOpen.set(false)" 
                        class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              }
            </div>

            <!-- Form Body -->
            <div class="p-6">
              @if (checkoutStatus() === 'idle') {
                <form (submit)="$event.preventDefault(); triggerPayment()">
                  <div class="space-y-4">
                    <!-- Email -->
                    <div>
                      <label class="block text-xs font-bold text-slate-505 dark:text-slate-400 uppercase tracking-wider mb-2">
                        Email Address (Required for Delivery)
                      </label>
                      <input type="email" required
                             [value]="checkoutEmail()"
                             (input)="checkoutEmail.set($any($event.target).value)"
                             placeholder="you@example.com" 
                             class="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 
                                    bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none
                                    focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                    </div>

                    <!-- Name -->
                    <div>
                      <label class="block text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-2">
                        Cardholder Name
                      </label>
                      <input type="text" required
                             [value]="checkoutName()"
                             (input)="checkoutName.set($any($event.target).value)"
                             placeholder="Jane Doe" 
                             class="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 
                                    bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none
                                    focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                    </div>

                    <!-- Card Info -->
                    <div>
                      <label class="block text-xs font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-2">
                        Card Number (Simulated)
                      </label>
                      <div class="relative">
                        <input type="text" required maxlength="19"
                               [value]="checkoutCard()"
                               (input)="checkoutCard.set($any($event.target).value)"
                               placeholder="4242 4242 4242 4242" 
                               class="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 
                                      bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none
                                      focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                        <svg xmlns="http://www.w3.org/2000/svg" class="absolute right-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div class="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span class="text-lg font-black text-slate-950 dark:text-white">
                      Total: {{ '$' }}{{ storeService.cartSubtotal() }}
                    </span>
                    <button type="submit"
                            [disabled]="!checkoutEmail().includes('@') || checkoutCard().length < 5"
                            class="px-5 py-3 text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 
                                   disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 transition-all shadow-lg cursor-pointer">
                      Pay & Download
                    </button>
                  </div>
                </form>
              }

              @if (checkoutStatus() === 'processing') {
                <div class="text-center py-12 space-y-4">
                  <div class="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <h4 class="text-base font-bold text-slate-950 dark:text-white">Simulating payment gateway transaction...</h4>
                  <p class="text-xs text-slate-400">Do not refresh this window or close the app.</p>
                </div>
              }

              @if (checkoutStatus() === 'success') {
                <div class="space-y-6">
                  <div class="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-slate-900 border border-emerald-100 dark:border-slate-800/80 rounded-2xl">
                    <div class="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold shrink-0">
                      ✓
                    </div>
                    <div>
                      <h4 class="text-sm font-bold text-slate-950 dark:text-white">Payment Completed successfully!</h4>
                      <p class="text-[11px] text-emerald-800 dark:text-emerald-450">
                        A dynamic download receipt has been created and files are ready.
                      </p>
                    </div>
                  </div>

                  <!-- Delivery list -->
                  <div class="space-y-3 max-h-60 overflow-y-auto pr-1">
                    @for (order of lastPurchasedOrders(); track order.id) {
                      <div class="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl flex items-center justify-between">
                        <div class="min-w-0 pr-2">
                          <h5 class="text-xs font-bold text-slate-950 dark:text-white truncate">
                            {{ order.productTitle }}
                          </h5>
                          @if (order.licenseKey) {
                            <div class="flex items-center gap-1.5 mt-1">
                              <span class="text-[9px] font-semibold text-slate-400">License Key:</span>
                              <code class="text-[10px] font-bold text-indigo-600 dark:text-cyan-400 bg-indigo-50 dark:bg-slate-950 px-1 rounded truncate select-all font-mono">
                                {{ order.licenseKey }}
                              </code>
                            </div>
                          }
                        </div>
                        
                        <button (click)="downloadReceipt(order.productTitle, order.licenseKey)"
                                class="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold rounded-lg border border-indigo-200 dark:border-slate-800
                                       text-indigo-600 dark:text-cyan-400 bg-white dark:bg-slate-950 hover:bg-indigo-50 dark:hover:bg-slate-900 cursor-pointer">
                          <svg xmlns="http://www.w3.org/2500/svg" class="h-3.5 w-3.5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Download
                        </button>
                      </div>
                    }
                  </div>

                  <div class="p-4 bg-indigo-50 dark:bg-slate-900 border border-indigo-100 dark:border-slate-800/80 rounded-2xl flex flex-col gap-2">
                    <span class="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      These downloads and keys have been cataloged in your customer profile under email <code class="font-bold text-slate-800 dark:text-white">{{ checkoutEmail() }}</code>.
                    </span>
                    <a routerLink="/library" (click)="checkoutOpen.set(false)"
                       class="text-xs font-bold text-indigo-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1">
                      Go to My Library
                      <span>→</span>
                    </a>
                  </div>

                  <button (click)="checkoutOpen.set(false)"
                          class="w-full py-2.5 text-xs font-bold rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-955 cursor-pointer">
                    Close Window
                  </button>
                </div>
              }
            </div>
          </div>
        </div>
      }

    </div>
  `,
  styles: [`
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class StorefrontComponent {
  protected readonly storeService = inject(StoreService);

  // Search & Filter Signals
  readonly searchQuery = signal<string>('');
  readonly selectedCategory = signal<string>('all');
  readonly sortBy = signal<'name' | 'price-asc' | 'price-desc'>('name');

  // Modal Signals
  readonly selectedProduct = signal<Product | null>(null);
  readonly checkoutOpen = signal<boolean>(false);
  readonly checkoutEmail = signal<string>('');
  readonly checkoutCard = signal<string>('');
  readonly checkoutName = signal<string>('');
  readonly checkoutStatus = signal<'idle' | 'processing' | 'success'>('idle');
  readonly lastPurchasedOrders = signal<Order[]>([]);

  // Computed Filtered Products
  readonly filteredProducts = computed(() => {
    let list = this.storeService.products();
    const query = this.searchQuery().toLowerCase().trim();
    const cat = this.selectedCategory();

    if (query) {
      list = list.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      );
    }
    if (cat !== 'all') {
      list = list.filter(p => p.category === cat);
    }

    const sort = this.sortBy();
    if (sort === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    } else {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
  });

  addToCartWithFeedback(product: Product) {
    this.storeService.addToCart(product);
  }

  openCheckout() {
    this.storeService.cartOpen.set(false);
    this.checkoutStatus.set('idle');
    this.checkoutEmail.set('');
    this.checkoutCard.set('');
    this.checkoutName.set('');
    this.checkoutOpen.set(true);
  }

  triggerPayment() {
    if (!this.checkoutEmail().trim() || !this.checkoutCard().trim()) return;

    this.checkoutStatus.set('processing');

    this.storeService.checkout(this.checkoutEmail().trim()).subscribe({
      next: (orders) => {
        this.lastPurchasedOrders.set(orders);
        this.checkoutStatus.set('success');
      },
      error: (err) => {
        console.error('Checkout failed:', err);
        this.checkoutStatus.set('idle');
      }
    });
  }

  downloadReceipt(title: string, license?: string) {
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

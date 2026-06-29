import { Component, inject, signal, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { StoreService } from './store.service';
import { Product, Order } from './store.models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [DecimalPipe],
  host: {
    class: 'flex-1 flex flex-col'
  },
  template: `
    <div class="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors duration-300 py-8 px-4 sm:px-6 lg:px-8">
      <div class="max-w-7xl mx-auto">
        
        <!-- Header -->
        <header class="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 class="text-3xl font-black text-slate-950 dark:text-white leading-tight">Admin Portal</h1>
            <p class="text-xs text-slate-400 mt-1">Manage product inventory, track completed transactions, and analyze storefront performance.</p>
          </div>

          <!-- Tab Selector -->
          <div class="flex items-center bg-white dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 self-start shadow-sm">
            <button (click)="activeTab.set('dashboard')"
                    [class]="activeTab() === 'dashboard' 
                      ? 'px-4 py-2 text-xs font-bold rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 transition-all cursor-pointer'
                      : 'px-4 py-2 text-xs font-semibold rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer'">
              Dashboard
            </button>
            <button (click)="activeTab.set('products')"
                    [class]="activeTab() === 'products' 
                      ? 'px-4 py-2 text-xs font-bold rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 transition-all cursor-pointer'
                      : 'px-4 py-2 text-xs font-semibold rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer'">
              Products
            </button>
            <button (click)="activeTab.set('sales')"
                    [class]="activeTab() === 'sales' 
                      ? 'px-4 py-2 text-xs font-bold rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 transition-all cursor-pointer'
                      : 'px-4 py-2 text-xs font-semibold rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer'">
              Sales Log
            </button>
          </div>
        </header>

        <!-- DASHBOARD TAB -->
        @if (activeTab() === 'dashboard') {
          <div class="space-y-8 animate-in fade-in duration-200">
            <!-- KPI Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <!-- Revenue -->
              <div class="p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
                <div class="flex items-center justify-between mb-4">
                  <span class="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Total Revenue</span>
                  <div class="p-2 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <h3 class="text-3xl font-black text-slate-950 dark:text-white">{{ '$' }}{{ storeService.totalRevenue() }}</h3>
                <span class="text-[10px] text-slate-400 font-semibold block mt-1">Dynamic Local Data</span>
              </div>

              <!-- Orders -->
              <div class="p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
                <div class="flex items-center justify-between mb-4">
                  <span class="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Completed Sales</span>
                  <div class="p-2 bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                </div>
                <h3 class="text-3xl font-black text-slate-950 dark:text-white">{{ storeService.orders().length }}</h3>
                <span class="text-[10px] text-slate-400 font-semibold block mt-1">Total digital deliveries</span>
              </div>

              <!-- Avg Value -->
              <div class="p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
                <div class="flex items-center justify-between mb-4">
                  <span class="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Avg Order Value</span>
                  <div class="p-2 bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                </div>
                <h3 class="text-3xl font-black text-slate-950 dark:text-white">
                  {{ '$' }}{{ avgOrderValue() | number:'1.2-2' }}
                </h3>
                <span class="text-[10px] text-slate-400 font-semibold block mt-1">Revenue divided by sales</span>
              </div>

              <!-- Products -->
              <div class="p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
                <div class="flex items-center justify-between mb-4">
                  <span class="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Active Inventory</span>
                  <div class="p-2 bg-violet-500/10 text-violet-500 dark:text-violet-400 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m-8-10l8 4m-8-4v10l8 4m0-10v10" />
                    </svg>
                  </div>
                </div>
                <h3 class="text-3xl font-black text-slate-950 dark:text-white">{{ storeService.products().length }}</h3>
                <span class="text-[10px] text-slate-400 font-semibold block mt-1">Available in catalog</span>
              </div>
            </div>

            <!-- Graphic Chart & Table Grid -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <!-- Visual Sales Chart Card -->
              <div class="lg:col-span-2 p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col justify-between">
                <div>
                  <h4 class="text-base font-bold text-slate-950 dark:text-white">Weekly Sales Curve</h4>
                  <p class="text-xs text-slate-400 mt-1">Visualizing aggregate earnings metrics over simulated days.</p>
                </div>
                
                <!-- Chart Area -->
                <div class="my-6 relative h-48 w-full">
                  <svg class="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                    <!-- Chart Gradients -->
                    <defs>
                      <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="rgb(99, 102, 241)" stop-opacity="0.3"/>
                        <stop offset="100%" stop-color="rgb(99, 102, 241)" stop-opacity="0"/>
                      </linearGradient>
                    </defs>
                    <!-- Grid Lines -->
                    <line x1="0" y1="50" x2="600" y2="50" stroke="rgba(148, 163, 184, 0.1)" stroke-width="1" />
                    <line x1="0" y1="100" x2="600" y2="100" stroke="rgba(148, 163, 184, 0.1)" stroke-width="1" />
                    <line x1="0" y1="150" x2="600" y2="150" stroke="rgba(148, 163, 184, 0.1)" stroke-width="1" />
                    
                    <!-- Graph Line Area -->
                    <path d="M 0 180 Q 100 130, 200 140 T 400 60 T 600 20 L 600 200 L 0 200 Z" fill="url(#chart-grad)" />
                    <!-- Graph Line -->
                    <path d="M 0 180 Q 100 130, 200 140 T 400 60 T 600 20" 
                          fill="none" 
                          stroke="rgb(99, 102, 241)" 
                          stroke-width="3" 
                          stroke-linecap="round" />
                    
                    <!-- Points -->
                    <circle cx="200" cy="140" r="5" fill="rgb(34, 211, 238)" />
                    <circle cx="400" cy="60" r="5" fill="rgb(34, 211, 238)" />
                    <circle cx="600" cy="20" r="5" fill="rgb(99, 102, 241)" />
                  </svg>
                </div>

                <div class="flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                  <span>Mon</span>
                  <span>Wed</span>
                  <span>Fri</span>
                  <span class="font-bold text-slate-600 dark:text-slate-300">Today</span>
                </div>
              </div>

              <!-- Recent Sales feed -->
              <div class="p-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col justify-between">
                <div>
                  <h4 class="text-base font-bold text-slate-950 dark:text-white">Recent Sales</h4>
                  <p class="text-xs text-slate-400 mt-1">Latest storefront transaction activities.</p>
                </div>

                <div class="mt-4 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-y-auto max-h-[240px] pr-1">
                  @if (storeService.orders().length === 0) {
                    <div class="text-center py-12">
                      <span class="text-xs text-slate-400 font-medium">No sales recorded yet.</span>
                    </div>
                  } @else {
                    @for (order of storeService.orders().slice(0, 5); track order.id) {
                      <div class="py-3 flex items-center justify-between text-xs">
                        <div class="min-w-0 pr-2">
                          <p class="font-bold text-slate-800 dark:text-white truncate">{{ order.productTitle }}</p>
                          <span class="text-[10px] text-slate-450 truncate block mt-0.5">{{ order.customerEmail }}</span>
                        </div>
                        <div class="text-right shrink-0">
                          <span class="font-black text-slate-950 dark:text-white">\${{ order.price }}</span>
                          <span class="text-[9px] text-slate-400 block mt-0.5">{{ order.date.split(',')[0] }}</span>
                        </div>
                      </div>
                    }
                  }
                </div>
              </div>
            </div>
          </div>
        }

        <!-- PRODUCTS TAB -->
        @if (activeTab() === 'products') {
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm animate-in fade-in duration-200">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h3 class="text-lg font-bold text-slate-950 dark:text-white">Digital Inventory</h3>
              <button (click)="openAddProductModal()"
                      class="px-4 py-2.5 text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 
                             dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 cursor-pointer shadow-md">
                + Add Product
              </button>
            </div>

            <!-- Products Table -->
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-slate-150 dark:border-slate-800/80 text-slate-450 uppercase font-extrabold tracking-wider">
                    <th class="pb-3 pt-1 pl-1">Product Details</th>
                    <th class="pb-3 pt-1">Category</th>
                    <th class="pb-3 pt-1">Price</th>
                    <th class="pb-3 pt-1">Key Delivery</th>
                    <th class="pb-3 pt-1 text-right pr-1">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60">
                  @for (product of storeService.products(); track product.id) {
                    <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                      <td class="py-4 pl-1 flex items-center gap-3 max-w-sm">
                        <div class="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50">
                          <img [src]="product.imageUrl" [alt]="product.title" class="w-full h-full object-cover" />
                        </div>
                        <div class="min-w-0">
                          <p class="font-bold text-slate-950 dark:text-white truncate">{{ product.title }}</p>
                          <span class="text-[10px] text-slate-400 truncate block mt-0.5">{{ product.description }}</span>
                        </div>
                      </td>
                      <td class="py-4">
                        <span class="px-2 py-0.5 font-bold rounded uppercase text-[9px] bg-slate-100 dark:bg-slate-900 text-slate-650 dark:text-slate-300 border border-slate-200/50 dark:border-slate-800/50">
                          {{ product.category }}
                        </span>
                      </td>
                      <td class="py-4 font-extrabold text-slate-950 dark:text-white">{{ '$' }}{{ product.price }}</td>
                      <td class="py-4">
                        @if (product.requiresKey) {
                          <span class="px-2 py-0.5 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400">
                            Key Required
                          </span>
                        } @else {
                          <span class="text-slate-400">Instant File</span>
                        }
                      </td>
                      <td class="py-4 text-right pr-1">
                        <div class="flex items-center justify-end gap-2">
                          <button (click)="openEditProductModal(product)"
                                  class="p-2 text-slate-500 hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors cursor-pointer">
                            Edit
                          </button>
                          <button (click)="deleteProduct(product.id)"
                                  class="p-2 text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- SALES TAB -->
        @if (activeTab() === 'sales') {
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm animate-in fade-in duration-200">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h3 class="text-lg font-bold text-slate-950 dark:text-white">Transaction Logs</h3>
                <p class="text-xs text-slate-400 mt-1">Full breakdown of all client storefront purchases.</p>
              </div>
              <button (click)="exportCSV()"
                      [disabled]="storeService.orders().length === 0"
                      class="px-4 py-2.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 
                             text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                Export CSV Report
              </button>
            </div>

            <!-- Orders Table -->
            @if (storeService.orders().length === 0) {
              <div class="text-center py-16">
                <p class="text-sm text-slate-400">No transactions recorded yet.</p>
              </div>
            } @else {
              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-slate-150 dark:border-slate-800/80 text-slate-450 uppercase font-extrabold tracking-wider">
                      <th class="pb-3 pt-1 pl-1">Order ID</th>
                      <th class="pb-3 pt-1">Buyer Email</th>
                      <th class="pb-3 pt-1">Product</th>
                      <th class="pb-3 pt-1">Date</th>
                      <th class="pb-3 pt-1">Price</th>
                      <th class="pb-3 pt-1 pr-1">License Key</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60">
                    @for (order of storeService.orders(); track order.id) {
                      <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                        <td class="py-4 pl-1 font-mono font-bold text-slate-700 dark:text-slate-350">{{ order.id }}</td>
                        <td class="py-4 text-slate-650 dark:text-slate-300">{{ order.customerEmail }}</td>
                        <td class="py-4 font-bold text-slate-950 dark:text-white">{{ order.productTitle }}</td>
                        <td class="py-4 text-slate-500 dark:text-slate-450">{{ order.date }}</td>
                        <td class="py-4 font-black text-slate-950 dark:text-white">{{ '$' }}{{ order.price }}</td>
                        <td class="py-4 pr-1 font-mono">
                          @if (order.licenseKey) {
                            <code class="text-[10px] font-bold text-indigo-600 dark:text-cyan-400 bg-indigo-50 dark:bg-slate-900 px-1.5 py-0.5 rounded">
                              {{ order.licenseKey }}
                            </code>
                          } @else {
                            <span class="text-slate-400">None</span>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        }

      </div>
    </div>

    <!-- ADD/EDIT PRODUCT MODAL -->
    @if (editorModalOpen()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" (click)="closeEditorModal()"></div>

        <!-- Dialog Box -->
        <div class="relative w-full max-w-xl bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div class="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 class="text-base font-bold text-slate-950 dark:text-white">
              {{ editingProduct() ? 'Edit Digital Product' : 'Add New Digital Product' }}
            </h3>
            <button (click)="closeEditorModal()"
                    class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 fill-none stroke-current" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form (submit)="$event.preventDefault(); saveProduct()" class="p-6 space-y-4 max-h-[500px] overflow-y-auto">
            <!-- Form Grid -->
            <div class="grid grid-cols-2 gap-4">
              <!-- Title -->
              <div class="col-span-2">
                <label class="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Product Title</label>
                <input type="text" required
                       [value]="formTitle()"
                       (input)="formTitle.set($any($event.target).value)"
                       placeholder="e.g. Photoshop Brush Asset Bundle" 
                       class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 
                              bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none
                              focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
              </div>

              <!-- Category -->
              <div>
                <label class="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Category</label>
                <select [value]="formCategory()"
                        (change)="formCategory.set($any($event.target).value)"
                        class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 
                               bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none cursor-pointer">
                  <option value="software">Software</option>
                  <option value="design">Design Assets</option>
                  <option value="ebook">E-books</option>
                  <option value="audio">Audio/Music</option>
                </select>
              </div>

              <!-- Price -->
              <div>
                <label class="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Price (USD)</label>
                <input type="number" required min="1"
                       [value]="formPrice()"
                       (input)="formPrice.set($any($event.target).valueAsNumber)"
                       placeholder="49" 
                       class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 
                              bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none
                              focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
              </div>

              <!-- Description -->
              <div class="col-span-2">
                <label class="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Product Description</label>
                <textarea required rows="3"
                          [value]="formDescription()"
                          (input)="formDescription.set($any($event.target).value)"
                          placeholder="Detail what is inside this asset, how it helps creators, and bundle specs..." 
                          class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 
                                 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none
                                 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-y"></textarea>
              </div>

              <!-- Image URL -->
              <div class="col-span-2">
                <label class="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Image URL (Optional)</label>
                <input type="text"
                       [value]="formImageUrl()"
                       (input)="formImageUrl.set($any($event.target).value)"
                       placeholder="Leave blank to auto-generate beautiful Unsplash visuals..." 
                       class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 
                              bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none
                              focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
              </div>

              <!-- Key Toggle -->
              <div class="col-span-2 flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl">
                <div>
                  <span class="text-xs font-bold text-slate-950 dark:text-white block">License Key Generation</span>
                  <span class="text-[10px] text-slate-405 mt-0.5">Toggle key generator requirement for client activation logs.</span>
                </div>
                <input type="checkbox"
                       [checked]="formRequiresKey()"
                       (change)="formRequiresKey.set($any($event.target).checked)"
                       class="w-4 h-4 cursor-pointer accent-indigo-600" />
              </div>

              <!-- Features Multi Input -->
              <div class="col-span-2 border-t border-slate-100 dark:border-slate-850 pt-4">
                <div class="flex items-center justify-between mb-3">
                  <label class="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Features highlights</label>
                  <button type="button" (click)="addFeatureInput()"
                          class="px-2 py-1 bg-slate-905 dark:bg-white text-[10px] font-bold rounded text-white dark:text-slate-950 cursor-pointer">
                    + Add Highlight
                  </button>
                </div>
                
                <div class="space-y-2">
                  @for (feat of formFeatures(); track $index) {
                    <div class="flex gap-2">
                      <input type="text" required
                             [value]="feat"
                             (input)="updateFeature($index, $any($event.target).value)"
                             placeholder="Highlight bullet, e.g. Instant PDF access" 
                             class="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 
                                    bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none" />
                      @if (formFeatures().length > 1) {
                        <button type="button" (click)="removeFeatureInput($index)"
                                class="px-2.5 rounded-xl border border-red-200 dark:border-red-950/20 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-bold cursor-pointer">
                          ✕
                        </button>
                      }
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Footer Save buttons -->
            <div class="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
              <button type="button" (click)="closeEditorModal()"
                      class="px-4 py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 text-xs font-bold text-slate-500 cursor-pointer">
                Cancel
              </button>
              <button type="submit"
                      [disabled]="!formTitle() || !formDescription() || formPrice() <= 0"
                      class="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 
                             dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md">
                Save Product
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class AdminComponent {
  protected readonly storeService = inject(StoreService);

  readonly activeTab = signal<'dashboard' | 'products' | 'sales'>('dashboard');

  // Modal editor fields
  readonly editorModalOpen = signal<boolean>(false);
  readonly editingProduct = signal<Product | null>(null);

  // Form value signals
  readonly formTitle = signal<string>('');
  readonly formDescription = signal<string>('');
  readonly formPrice = signal<number>(49);
  readonly formCategory = signal<'software' | 'design' | 'ebook' | 'audio'>('software');
  readonly formImageUrl = signal<string>('');
  readonly formFeatures = signal<string[]>(['']);
  readonly formRequiresKey = signal<boolean>(false);

  readonly avgOrderValue = computed(() => {
    const total = this.storeService.totalRevenue();
    const count = this.storeService.orders().length;
    return count > 0 ? total / count : 0;
  });

  // Editor functions
  openAddProductModal() {
    this.editingProduct.set(null);
    this.formTitle.set('');
    this.formDescription.set('');
    this.formPrice.set(49);
    this.formCategory.set('software');
    this.formImageUrl.set('');
    this.formFeatures.set(['Instant Delivery']);
    this.formRequiresKey.set(false);
    this.editorModalOpen.set(true);
  }

  openEditProductModal(product: Product) {
    this.editingProduct.set(product);
    this.formTitle.set(product.title);
    this.formDescription.set(product.description);
    this.formPrice.set(product.price);
    this.formCategory.set(product.category);
    this.formImageUrl.set(product.imageUrl);
    this.formFeatures.set([...product.features]);
    this.formRequiresKey.set(product.requiresKey);
    this.editorModalOpen.set(true);
  }

  closeEditorModal() {
    this.editorModalOpen.set(false);
    this.editingProduct.set(null);
  }

  addFeatureInput() {
    this.formFeatures.update(feats => [...feats, '']);
  }

  removeFeatureInput(index: number) {
    this.formFeatures.update(feats => feats.filter((_, i) => i !== index));
  }

  updateFeature(index: number, value: string) {
    this.formFeatures.update(feats => feats.map((f, i) => i === index ? value : f));
  }

  deleteProduct(id: string) {
    if (confirm('Are you sure you want to delete this product? It will be permanently removed from the storefront.')) {
      this.storeService.deleteProduct(id);
    }
  }

  saveProduct() {
    const title = this.formTitle().trim();
    const description = this.formDescription().trim();
    const price = this.formPrice();
    const category = this.formCategory();
    let imageUrl = this.formImageUrl().trim();
    const features = this.formFeatures().map(f => f.trim()).filter(f => f.length > 0);
    const requiresKey = this.formRequiresKey();

    if (!title || !description || price <= 0) return;

    // Auto-generate beautiful stock photo placeholders from Unsplash if user leaves it empty
    if (!imageUrl) {
      if (category === 'software') {
        imageUrl = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60';
      } else if (category === 'design') {
        imageUrl = 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=60';
      } else if (category === 'ebook') {
        imageUrl = 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&auto=format&fit=crop&q=60';
      } else {
        imageUrl = 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=60';
      }
    }

    const editTarget = this.editingProduct();
    if (editTarget) {
      this.storeService.updateProduct({
        ...editTarget,
        title,
        description,
        price,
        category,
        imageUrl,
        features,
        requiresKey
      });
    } else {
      this.storeService.addProduct({
        title,
        description,
        price,
        category,
        imageUrl,
        downloadUrl: `/downloads/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zip`,
        features,
        requiresKey
      });
    }

    this.closeEditorModal();
  }

  exportCSV() {
    const orders = this.storeService.orders();
    if (orders.length === 0) return;

    let csv = 'Order ID,Customer Email,Product Title,Price,Purchase Date,License Key\n';
    for (const o of orders) {
      csv += `"${o.id}","${o.customerEmail}","${o.productTitle}",${o.price},"${o.date}","${o.licenseKey || 'N/A'}"\n`;
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `digitalvault-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}

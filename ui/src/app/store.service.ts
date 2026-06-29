import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { Product, CartItem, Order } from './store.models';

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://digitalproductstoreapi.onrender.com/api';
  // Theme state
  readonly theme = signal<'dark' | 'light'>('dark');

  // Core product listings
  readonly products = signal<Product[]>([]);

  // Shopping cart state
  readonly cart = signal<CartItem[]>([]);
  readonly cartOpen = signal<boolean>(false);

  // Sales order history
  readonly orders = signal<Order[]>([]);

  // Logged-in customer library reference
  readonly currentCustomerEmail = signal<string | null>(null);

  // Computations
  readonly cartCount = computed(() => 
    this.cart().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly cartSubtotal = computed(() => 
    this.cart().reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
  );

  readonly totalRevenue = computed(() => 
    this.orders().reduce((sum, order) => sum + order.price, 0)
  );

  readonly customerOrders = computed(() => {
    const email = this.currentCustomerEmail();
    if (!email) return [];
    return this.orders().filter(o => o.customerEmail.toLowerCase() === email.toLowerCase());
  });

  constructor() {
    this.loadState();

    // Effect to apply theme class on document.documentElement
    effect(() => {
      const activeTheme = this.theme();
      const root = document.documentElement;
      if (activeTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      localStorage.setItem('dps_theme', activeTheme);
    });
  }

  // Load state
  private loadState() {
    try {
      this.loadProducts();
      this.loadOrders();

      const savedCart = localStorage.getItem('dps_cart');
      if (savedCart) {
        this.cart.set(JSON.parse(savedCart));
      }

      const savedCustomer = localStorage.getItem('dps_customer_email');
      if (savedCustomer) {
        this.currentCustomerEmail.set(savedCustomer);
      }

      const savedTheme = localStorage.getItem('dps_theme') as 'dark' | 'light';
      if (savedTheme) {
        this.theme.set(savedTheme);
      }
    } catch (e) {
      console.error('Error loading state from localStorage:', e);
    }
  }

  private loadProducts() {
    this.http.get<Product[]>(`${this.apiUrl}/products`).subscribe({
      next: (data) => this.products.set(data),
      error: (err) => console.error('Failed to load products:', err)
    });
  }

  private loadOrders() {
    this.http.get<Order[]>(`${this.apiUrl}/orders`).subscribe({
      next: (data) => this.orders.set(data),
      error: (err) => console.error('Failed to load orders:', err)
    });
  }

  private saveCart() {
    localStorage.setItem('dps_cart', JSON.stringify(this.cart()));
  }

  // Theme Toggler
  toggleTheme() {
    this.theme.update(t => t === 'dark' ? 'light' : 'dark');
  }

  // --- Product Management (Admin CRUD) ---
  addProduct(newProduct: Omit<Product, 'id'>) {
    this.http.post<Product>(`${this.apiUrl}/products`, newProduct).subscribe({
      next: (product) => {
        this.products.update(list => [...list, product]);
      },
      error: (err) => console.error('Failed to add product:', err)
    });
  }

  updateProduct(updatedProduct: Product) {
    this.http.put<Product>(`${this.apiUrl}/products/${updatedProduct.id}`, updatedProduct).subscribe({
      next: (product) => {
        this.products.update(list => 
          list.map(p => p.id === product.id ? product : p)
        );
        // Sync product updates to the cart items if present
        this.cart.update(items =>
          items.map(item => item.product.id === product.id ? { ...item, product } : item)
        );
        this.saveCart();
      },
      error: (err) => console.error('Failed to update product:', err)
    });
  }

  deleteProduct(id: string) {
    this.http.delete(`${this.apiUrl}/products/${id}`).subscribe({
      next: () => {
        this.products.update(list => list.filter(p => p.id !== id));
        this.removeFromCart(id);
      },
      error: (err) => console.error('Failed to delete product:', err)
    });
  }

  // --- Shopping Cart Operations ---
  addToCart(product: Product) {
    this.cart.update(items => {
      const existing = items.find(item => item.product.id === product.id);
      if (existing) {
        return items.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...items, { product, quantity: 1 }];
    });
    this.saveCart();
  }

  updateCartQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }
    this.cart.update(items =>
      items.map(item => 
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
    this.saveCart();
  }

  removeFromCart(productId: string) {
    this.cart.update(items => items.filter(item => item.product.id !== productId));
    this.saveCart();
  }

  clearCart() {
    this.cart.set([]);
    this.saveCart();
  }

  // --- Checkout Simulator ---
  checkout(email: string): Observable<Order[]> {
    const cartItems = this.cart();
    if (cartItems.length === 0) return of([]);

    return this.http.post<Order[]>(`${this.apiUrl}/checkout`, {
      email,
      items: cartItems
    }).pipe(
      tap((newOrders) => {
        this.orders.update(history => [...newOrders, ...history]);
        this.clearCart();
        this.loginCustomer(email);
      })
    );
  }

  // --- Customer Library Login ---
  loginCustomer(email: string) {
    const trimmed = email.trim();
    this.currentCustomerEmail.set(trimmed);
    localStorage.setItem('dps_customer_email', trimmed);
  }

  logoutCustomer() {
    this.currentCustomerEmail.set(null);
    localStorage.removeItem('dps_customer_email');
  }
}
